> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Unified notification platform: system design

Status: proposal for review. Planning only; no code written. Inputs: per-service designs in
`../architecture/03-target-design.md`, `https://github.com/SanctumLabs/ujumbe/blob/claude/cool-hopper-zote46/docs/architecture/03-target-design.md`, `https://github.com/SanctumLabs/barua-pepe/blob/claude/cool-hopper-zote46/docs/architecture/03-target-design.md`
and the niosys-v2 fold-in in `../architecture/09-v2-to-niosys-fold-in.md`. Where those three designs disagree, this
document picks one answer and says so; the disagreements are listed in section 12.

## 1. Requirements that drive the design

Functional
- F1. Callers submit a notification (API or broker) without choosing a channel; niosys applies the recipient's
  preferences, picks channels, and delivers.
- F2. SMS goes through `ujumbe`, email through `barua-pepe`, each of which hides its providers.
- F3. Gateways know nothing about niosys. Any other system can call a gateway with the same contract.
- F4. Transport is a deployment choice (REST, gRPC, or a broker) with identical semantics.
- F5. Callers can learn the outcome (query, event, or callback).

Non-functional (numbers are **assumptions** until Q-PLAT-06 is answered; they come from the v2 load test
peak and the per-service proposals)
- N1. Accepted means durable. Every accepted notification reaches exactly one terminal state, provably.
- N2. No duplicate sends on the happy path; duplicates only where a provider cannot be asked
  (documented residual risk). **A missed message is worse than a duplicate (D6): when in doubt, resend, bounded and counted.**
- N3. Peak 200 notifications/s accepted at niosys, ~5M/day, up to 2 deliveries per notification. Gateways:
  SMS 100/s sustained and 1k/s burst, email 300/s sustained and 2k/s burst.
- N4. Latency: OTP accepted-to-submitted p95 < 3 s per gateway hop; end-to-end OTP p95 < 10 s excluding carrier.
- N5. Security: service identity on every hop, tenant derived from credentials, no PII in logs or events,
  signed callbacks, no secrets in git.
- N6. Operability: one correlation id and W3C trace per notification across all three services.

## 2. Shape of the platform

Two contracts, not one. This is the main structural decision.

```
 callers ──► NORTH-BOUND contract (SubmitNotification) ──► niosys
                                                            │  owns: preferences, consent, templates,
                                                            │  routing/fallback, notification + delivery state
                                                            ▼
                              SOUTH-BOUND "Channel Gateway Contract v1"
                                 ┌──────────────────┴───────────────────┐
                                 ▼                                      ▼
                              ujumbe (sms)                        barua-pepe (email)
                          owns: provider routing, compliance,      owns: provider routing, MIME,
                          sender profiles, STOP, message state     bounces/complaints, suppression, state
                                 │                                      │
                                 ▼                                      ▼
                         SMS providers (Twilio, ...)           Email providers (SMTP, SendGrid, ...)
```

- The south-bound contract is owned by neither niosys nor a gateway. Its schemas live in a schemas-only
  repository (`notification-contracts`, ADR P-3). Gateways implement it; niosys is one client. No gateway imports
  anything from niosys, which keeps requirement F3.
- Each service is its own system of record (PostgreSQL) with a transactional outbox. No distributed
  transactions, no shared database.
- The relationship is a chain of at-least-once hops joined by idempotency keys. Each hop has exactly one
  retry owner (section 6).

## 3. Responsibilities (who owns what)

| Concern | niosys | ujumbe | barua-pepe |
|---|---|---|---|
| Recipient preferences, channel choice, quiet hours for the person | **owns** | no | no |
| Consent / opt-in basis for marketing | **owns** | stores caller assertion for audit | stores caller assertion for audit |
| Delivery-driven suppression (hard bounce, complaint, STOP) | consumes events into preferences | **owns SMS STOP + carrier opt-out** | **owns bounce/complaint suppression** |
| Pre-send suppression check | checks preferences | enforces (defence in depth) | enforces (defence in depth) |
| Template rendering | **owns** (Q-BAR-02 default) | no | no (unless Q-BAR-02 changes) |
| Provider selection, failover, credentials | no | **owns** | **owns** |
| Provider-level retries and ambiguity resolution | no | **owns** | **owns** |
| Channel-level retry (gateway unreachable) | **owns, same idempotency key** | n/a | n/a |
| Fallback to another channel | **owns, on terminal failure or `UNKNOWN` past its deadline (D6)** | n/a | n/a |
| Message-level state | derived projection | **authority** | **authority** |
| Notification / delivery state | **authority** | n/a | n/a |
| Compliance (10DLC, DLT, sender registration; SPF/DKIM/DMARC alignment) | no | **owns** | **owns** |
| Rate limits and quotas per tenant | at ingest and dispatch | per caller, per route, per provider | per caller, per provider |

## 4. North-bound contract (callers to niosys), summary

Defined in `../architecture/03-target-design.md` section 2; kept compatible with the v2 proto (field numbers and names
unchanged, invariant I-14). Reconciled points:
- Required envelope: `idempotency_key` (tenant-scoped), `correlation_id`, `traceparent`, `schema_version`.
- `tenant_id` is derived from the credential, never trusted from the body.
- Result is `202` plus `notification_id`; replay with the same key and body returns the original (`200`/`202`);
  same key, different body, `409 IDEMPOTENCY_KEY_REUSED`.
- Priority, `schedule`, and validity (`valid_for` or `expires_at`, optional; section 6) are honoured, not just stored (v2 stored priority and ignored it). The proto field is additive, so v2 wire compatibility (I-14) holds.

## 5. South-bound contract: Channel Gateway Contract v1

One envelope, one state vocabulary, one event, one error taxonomy; channel-specific bodies. This reconciles the
three proposals, which each invented a near-identical but incompatible dialect.

### 5.1 Envelope (all transports)

| Field | Rule |
|---|---|
| `schema_version` | `"1"`. Additive changes only inside a major version. Unknown fields ignored. |
| `idempotency_key` | Required. Scope `(tenant_id, key)`. **Retention at least 7 days** (barua-pepe proposed 7 d, ujumbe 24 h; niosys retry horizons can exceed 24 h). Same key plus same canonical body hash returns the original message; same key plus different body gives `409 IDEMPOTENCY_KEY_REUSED`. niosys sets it to its delivery id (`dlv_<ulid>`), so a niosys retry can never create a second send. |
| `message_id` | Gateway-issued, `msg_<ulid>`, returned on accept. Callers may supply one only if it is a valid ULID they generated. |
| `correlation_id` | Echoed on every event and response. Generated if absent. |
| `causation_id` | Optional. Id of the triggering event. |
| `traceparent` / `tracestate` | W3C Trace Context in HTTP headers, gRPC metadata, and message headers. |
| `tenant_id` | From the authenticated principal (REST/gRPC) or a verified header bound to the producer's ACL (broker). Never read from the body. |
| `channel` | `sms` or `email` (extensible: `push`, `whatsapp`). |
| `occurred_at` | RFC 3339 UTC. |

### 5.2 Command: `SendMessage` (one command per channel, same envelope)

Common body fields (both channels):
`traffic_class` (`OTP` | `TRANSACTIONAL` | `MARKETING`; replaces ujumbe `traffic_class` and barua-pepe `category`),
`not_before`, `expires_at` (replaces barua-pepe `send_after`), `priority` (`HIGH|MEDIUM|LOW`), `metadata`
(max 16 keys, never logged), `consent` (optional assertion `{basis, recorded_at}`), `callback` (optional
override of the default event destination, allow-listed per tenant).

`sms.send.v1` extras: `to` (E.164, one recipient), `from` (`sender_profile_id` | alphanumeric | number, optional;
absent means the tenant default for the destination, which is what ujumbe issue #67 needs), `text` (UTF-8),
`encoding_hint`, `max_segments`.

`email.send.v1` extras: `from`, `to[]`, `cc[]`, `bcc[]`, `reply_to`, `subject`, `content{text,html}`
(or `template`, only if Q-BAR-02 changes), `attachments[]` by reference (`ref`, `sha256`, `size`,
`content_type`; inline bodies only up to a small cap), `headers` (allow-list), `unsubscribe{url,mailto,one_click}`
(required for `MARKETING`).

Response: `202 Accepted` with `{message_id, state: "ACCEPTED", idempotency_key, correlation_id}` and `Location`.
Accepted means committed to the gateway's database together with its outbox row. Nothing is returned before commit.

### 5.3 Unified state vocabulary

```
ACCEPTED ─► QUEUED ─► SENDING ─► SUBMITTED ─► SENT ─► DELIVERED          (terminal, success)
   │          │          │  │         │         └──► UNDELIVERED          (terminal: carrier/mailbox failure; email bounce)
   │          │          │  └► UNKNOWN ─► (resolves to SUBMITTED | FAILED | UNKNOWN_FINAL)
   ▼          ▼          ▼
SUPPRESSED  EXPIRED   FAILED (provider reject or exhausted)  | CANCELED | REJECTED (policy)     (terminal)
```
- `SUBMITTED`: provider accepted (Twilio `queued`, SMTP `250`, SendGrid `202`). `SENT`: handed to carrier or
  relay, where the provider reports it; a gateway whose provider never reports delivery (typical for SMTP) closes `SENT` as `DELIVERED_UNCONFIRMED` (terminal, counted separately from `DELIVERED`) after its feedback window, so no accepted message stays non-terminal and none claims a delivery that was never confirmed.
- `UNKNOWN`: the provider call may or may not have taken effect. It is not terminal. A reconciler resolves it by provider
  lookup using the client reference; if the provider cannot confirm by the reconcile deadline the message is **resent (capped, counted)**
  so it is never silently lost (D6). `UNKNOWN_FINAL` is terminal and flagged, reached only when the attempt cap is exhausted.
- Post-delivery signals (`COMPLAINED`, `UNSUBSCRIBED`, `OPENED`, `CLICKED`, `READ`, inbound replies) are **not
  states**. They are `message.feedback` events on a message, so the state machine stays small and ordered.
  (ADR P-5; barua-pepe proposed complaint as a state, ujumbe as events. This picks events.)
- Persist states as text with a CHECK constraint (no database enum migrations). Protobuf enums carry
  `STATE_UNSPECIFIED = 0`. A transition is allowed only to a higher rank, or sideways inside the terminal family;
  late lower-rank events are stored in history and do not change state.

### 5.4 Event: `message.state_changed` and `message.feedback`

CloudEvents 1.0 envelope (`id`, `type`, `source`, `time`, `subject = message_id`), data:
```
message_id, channel, idempotency_key, correlation_id, causation_id, tenant_id,
sequence            monotonic per message; consumers drop out-of-order and duplicate events
state, previous_state, terminal (bool)
provider, provider_message_id, attempt
reason { code, category, retryable, detail }      closed taxonomy, section 5.5
recipient_ref       HMAC-SHA256(tenant_key, normalised address): never the raw number or address
segments, cost      sms only, optional
```
- Delivery is at-least-once. Consumers dedupe on `id` and order on `sequence`.
- PII rule: events never contain message bodies, and carry `recipient_ref`, not the address. niosys already holds
  the address keyed by `message_id`. (barua-pepe proposed the raw address in the event; this changes that, Q-PLAT-09.)

### 5.5 Error taxonomy (one set, both channels, REST problem+json, gRPC status, and events)

| Category | Examples | HTTP | gRPC | Retry by whom |
|---|---|---|---|---|
| VALIDATION | INVALID_RECIPIENT, BODY_TOO_LONG, INVALID_SENDER, ATTACHMENT_BLOCKED | 400/422 | INVALID_ARGUMENT | no |
| AUTH | UNAUTHENTICATED, FORBIDDEN_SENDER | 401/403 | UNAUTHENTICATED / PERMISSION_DENIED | no |
| CONFLICT | IDEMPOTENCY_KEY_REUSED | 409 | ALREADY_EXISTS | no |
| POLICY | RECIPIENT_SUPPRESSED, QUIET_HOURS, QUOTA_EXCEEDED, RATE_LIMITED | 403/429 | FAILED_PRECONDITION / RESOURCE_EXHAUSTED | caller backs off on 429 |
| PROVIDER_REJECT | CONTENT_REJECTED, SENDER_NOT_REGISTERED, HARD_BOUNCE, CARRIER_FILTERED | async | async | no |
| PROVIDER_TRANSIENT | PROVIDER_TIMEOUT, PROVIDER_UNAVAILABLE, SOFT_BOUNCE | async | async | gateway, budgeted |
| EXPIRED | VALIDITY_EXPIRED | async | async | no |
| OUTCOME_UNKNOWN | OUTCOME_UNKNOWN | async | async | gateway reconciles |
| INTERNAL | INTERNAL | 500/503 + `Retry-After` | INTERNAL/UNAVAILABLE | caller, same key |

REST errors use RFC 9457 `application/problem+json` (replaces barua-pepe's bespoke `{error:{}}` shape).
Adapters map provider codes in golden-file tests.

### 5.6 Query and administration (all gateways)

`GET /v1/messages/{id}`: state, attempts, history, error. `POST /v1/messages/{id}:cancel` (only before `SENDING`).
Gateway-specific: `/v1/suppressions`, `/v1/senders`. `GET /livez`, `GET /readyz` on a management port.

## 6. Retry ownership and the unknown-outcome rule

One retry owner per hop. Two layers retrying the same provider call is how duplicate sends and retry storms happen.

| Hop | Retry owner | Rule |
|---|---|---|
| caller to niosys | caller | Same `idempotency_key`. niosys dedupes. |
| niosys to gateway | niosys relay | Retries only on transport failure or `5xx/429`, **always with the same `idempotency_key`**. A repeat can never create a second send. Never re-posts with a new key. |
| gateway to provider | gateway | Claim with lease before the provider call; client reference `message_id:attempt` sent to the provider; ambiguous outcome moves to `UNKNOWN` and is reconciled by lookup. No provider failover before reconciliation. If the provider cannot confirm by the reconcile deadline, **resend (capped, counted)**. |
| niosys channel fallback | niosys | Triggered by a gateway **terminal** failure event, or by `UNKNOWN`/no receipt past its deadline (D6: a missed notification is worse than an extra one). At most one fallback per step; attempts capped. |

Unknown-outcome policy (**revised by decision D6: a missed message is worse than a duplicate**). It now applies to every traffic class:
1. Resolve by lookup (provider lookup in the gateway; same-key resubmission or `GET` in niosys).
2. If the lookup confirms the message exists, record it; do not resend.
3. If the lookup confirms nothing was created, resend.
4. If nothing can be confirmed by the reconcile deadline, **resend, accepting a possible duplicate.** Never hold, never drop.
5. Keep duplicates **bounded and visible**: capped attempts per message, a `resent_after_unknown` counter and alert, idempotency keys on every hop (so most resends create no duplicate), no provider failover before reconciliation.
The earlier proposal (OTP holds, marketing drops) is withdrawn. The gateway still never invents policy; niosys passes `expires_at` and the attempt cap.
6. **Optional validity bound (proposed by the maintainer, D12; defaults decided in D18; the feature stays optional).** A caller may state how long a notification stays valuable (`valid_for`, an optional duration, or an absolute `expires_at`; for example an OTP valid for 5 minutes). **No new send attempt starts after `expires_at`**, whether or not a receipt has arrived; an attempt already in flight is not cancelled; an undelivered message ends `EXPIRED` (terminal) and is not resent, because it has lost its value. Resending after an unknown outcome (step 4) happens only **within** validity. When the caller sends nothing, a configurable default applies per priority/traffic class and tenant (decided: 24 h generally, 5 min only for a declared OTP; D18), so the rule does not apply to every notification. Expiry does not weaken the cap-and-alert guard: `EXPIRED` has its own counter and alert, and expiry caused by our own backlog is a higher-severity alert than expiry caused by a provider, because it is a miss we caused. Priority (which differs per notification) orders claiming and may set the cap and default validity.

This also dissolves niosys-side workaround M-1 (gateways lack idempotency): once both gateways implement the
envelope above, niosys can retry submission safely. Until then niosys must not auto-retry after a timeout.

## 7. Transport bindings

The logical contract is identical across bindings. The binding is a per-deployment, per-channel configuration:
```
CHANNEL_SMS_ADAPTER=rest|queue|grpc|fake      CHANNEL_EMAIL_ADAPTER=rest|queue|grpc|fake
```
- **REST (baseline, build first).** `POST /v1/messages` with `Idempotency-Key`. Synchronous accept gives the
  caller a durable `message_id` immediately and trivially testable behaviour. Timeouts derive from the dispatch
  deadline. No redirects. Endpoints come from configuration only (SSRF).
- **gRPC.** Same `.proto`; `Send`, `Get`, `Cancel`, `WatchEvents(stream)`.
- **Broker.** `<gateway>.commands.v1` and `<gateway>.events.v1`, key `message_id`, publisher confirms, consumers ack
  after commit, poison messages to DLQ with origin headers. Events are the primary result route; `GET` stays
  available for reconciliation. **Decided (D5): Kafka is the production broker and the first binding in every service.** Each service reaches the broker only through a
  broker port (publish with key, headers and delivery result; consume with explicit ack, nack and dead-letter), so RabbitMQ or another broker plugs in
  by configuration with no change to application code. Every binding passes a shared broker conformance suite; an in-memory binding serves tests
  (ADR P-4; ujumbe #111, niosys #1386, barua-pepe #878). Today `ujumbe` uses Kafka, `barua-pepe` uses RabbitMQ (it moves to a Kafka-first port),
  and niosys has Kafka and RabbitMQ clients that do not work as they stand.
- **Results back to niosys**, in order of preference: (1) events on the broker, (2) signed webhook to `POST /v1/receipts`
  (HMAC-SHA256 over `timestamp.body`, key id, 5-minute replay window, per-source secrets with rotation),
  (3) reconciliation by `GET` for any delivery older than its result timeout.

## 8. Security model (platform level)

- **Service identity.** OAuth2 client-credentials JWT (audience per service) or mutual TLS; the choice follows the
  existing identity provider (Q-PLAT-04). No shared Basic credentials, no default credentials, services refuse to
  start in production with default secrets or a stub provider.
- **Tenant propagation.** niosys authenticates callers and derives `tenant_id`. niosys authenticates to gateways
  as a service and asserts the tenant as a signed claim bound to its identity. Gateways trust the claim only from principals
  whitelisted to assert tenants.
- **Authorisation.** Scopes per operation (`send`, `read`, `cancel`, `admin`). Sender and From-domain are bound to tenant
  and verified (SMS sender profiles, email verified domains).
- **Data protection.** TLS everywhere. Addresses and bodies encrypted at rest or hashed; bodies retained per
  traffic class (default OTP purge on terminal plus 1 h, others 30 d, metadata 13 months; Q-PLAT-08). Logs carry
  hashed recipient refs only; CI contains a canary-string log-scan test.
- **Callbacks.** Signed, allow-listed destinations, SSRF-safe client, bounded retry.
- **Supply chain.** Pinned CI actions, locked and audited dependencies, no mirrors with unpinned third-party actions
  holding tokens, committed credentials removed and rotated (the niosys Nx Cloud token, #1362).

## 9. Data and state

Per service PostgreSQL, one schema, versioned migrations, expand/contract only.
- Every state change is a compare-and-set `UPDATE ... WHERE id=$1 AND state=$from [AND lease_owner=$me]`; zero rows
  means the race was lost. A transition table in code mirrors a CHECK constraint or trigger in the database, so
  an invalid transition fails even if the code is wrong.
- Every state change writes a history row and an outbox row in the same transaction.
- Outbox relay claims with **lease queries** (`FOR UPDATE SKIP LOCKED` inside a transaction that sets the lease
  columns, then commits before the network call), wakes on `LISTEN/NOTIFY` with poll fallback, extends leases
  with a heartbeat and reclaims expired leases with a reaper. This replaces v2's non-transactional
  `SKIP LOCKED` + OFFSET paging and session-level advisory locks (hazards H-01, H-02). No transaction is ever held across a network call (invariant I-13).
- Idempotency table keyed `(tenant_id, key)` with request hash, in the same transaction as the accept.
- Retention jobs per traffic class; partitioning by time for message/attempt tables when volume warrants.

## 10. Scaling model and bottlenecks

At the assumed peak (N3), niosys accepts ~200/s, which is ~400 deliveries/s and a few thousand SQL statements/s. That
is comfortable for one well-indexed PostgreSQL primary **if** the accept path does one transaction with batched
inserts and cached reference data (v2's find-or-create per request and inline attachment `bytea` are why its pool
starved, which `DATABASE_TRANSACTION_MAX_WAIT` 5 s to 20 s merely hid).

| Bottleneck | Where | Mitigation |
|---|---|---|
| DB connection pool and long transactions | all | short transactions, explicit pool sizing per deployable (relay has its own small pool), PgBouncer in transaction mode (no session advisory locks, which the lease design avoids) |
| Outbox claim contention | niosys, gateways | lease batches by partition key, `SKIP LOCKED`, fair share per tenant, priority first |
| Provider throughput (carrier MPS, SMTP/API rate) | gateways | per-route partitioning and token buckets; provider limits are an input we do not have (Q-PLAT-06) |
| Noisy tenant | all | per-tenant quotas at ingest, round-robin by tenant within priority at claim time |
| Hot recipient (OTP storm, SMS pumping) | ujumbe | destination allow-lists, per-destination velocity limits, spend caps |
| Attachment size | barua-pepe, niosys | by reference to object storage, scan, cap; no inline `bytea` |
| Result ingestion bursts | niosys | receipts handler is idempotent and cheap; queue it, never hold a provider callback open |

Horizontal scale: `api` stateless; `relay` N replicas (safe because of leases, only after the concurrency/chaos suite passes);
gateways scale dispatchers by route partition. Autoscale on outbox lag and queue depth, not CPU.
Whether PostgreSQL alone is enough past ~2k deliveries/s is a decision to revisit with measured numbers, not now.

## 11. Observability and SLOs

OpenTelemetry for traces and metrics; W3C trace context propagated across all hops including broker headers; one
correlation id per notification. Golden signals per service plus the platform invariants as first-class metrics:
`outbox_lag_seconds`, `delivery_duplicate_dispatch_detected_total` (must be 0), `deliveries_stuck_total` (by state),
`unknown_outcomes_total`, `end_to_end_latency_seconds{traffic_class}`, `dlq_depth`, `gateway_contract_errors_total`.
Proposed SLOs (to be ratified): OTP end-to-end p95 under 10 s excluding carrier; 99.9% of accepted notifications
reach a terminal state within their `expires_at`; zero silent loss (accepted minus terminal equals in-flight, checked by a SQL reconciliation query on a schedule);
availability of accept path 99.9%.

## 12. Where the three service designs disagree, and the resolution

| # | Disagreement | Resolution here | Needs human decision |
|---|---|---|---|
| D-1 | Broker: ujumbe Kafka, barua-pepe RabbitMQ, niosys supports both; the niosys agent assumed "siblings ship RabbitMQ" (true only of barua-pepe; ujumbe's compose has Kafka, Zookeeper, schema registry, and its Celery code is dead, issue #85) | REST baseline; Kafka is the first broker binding everywhere, behind a broker port (D5) | Resolved (D5) |
| D-2 | Idempotency retention 24 h vs 7 d | 7 days | no |
| D-3 | Event shape: ujumbe one event type per state change group, barua-pepe CloudEvents `EmailStateChanged` | CloudEvents envelope, one `message.state_changed` plus `message.feedback` | confirm |
| D-4 | Complaint/unsubscribe as state (barua-pepe) vs events (ujumbe) | feedback events, not states | confirm (ADR P-5) |
| D-5 | Raw recipient address in events (barua-pepe) vs hash (ujumbe) | hash (`recipient_ref`) | confirm, Q-PLAT-09 |
| D-6 | Field names: `category` vs `traffic_class`; `send_after` vs `not_before`; `dispatchId` vs `message_id` vs `delivery_id` | as in section 5 | no |
| D-7 | REST errors: problem+json (ujumbe) vs bespoke envelope (barua-pepe) | problem+json | no |
| D-8 | Ownership of suppression/consent (all three agents proposed split ownership, consistently) | split per section 3 | ratify, Q-PLAT-05 |
| D-9 | niosys paths: niosys expects `/api/v1/ujumbe/sendsms` over `http:`; ujumbe serves `/api/v1/sms/`; barua-pepe `/api/v1/baruapepe/sendmail` | all gateways expose `POST /v1/messages`; old routes stay as deprecated shims for one release | no |
| D-10 | Python version: ujumbe proposes 3.12; barua-pepe lock does not resolve and 3.10 reached EOL on 2026-10-01 | 3.12 on both gateways, 3.13 in CI matrix | no |

## 13. Migration and cut-over

Principle: **characterise v2, build the new core behind interfaces, prove it with fakes, then integrate, then shadow, then switch per tenant.**
niosys-v2 stays the production path until niosys passes its gates.
1. Baselines (all three, parallel): green CI, build, tests; rotate committed secret; hotfix the P0s that can hurt today.
2. Contracts v0 published and frozen enough for consumers to code against (section 5), with contract tests.
3. niosys Phases 2 and 3 (durable accept, relay, state machine) against **fake gateways** built from the contract.
4. Gateways implement contract v1 in their own phases (ujumbe #100, #93; barua-pepe #874 to #878).
5. niosys adapters (REST first, #1383, #1384) once a gateway passes the conformance kit.
6. Full compose end-to-end; soak and chaos; v2 characterisation parity.
7. Shadow traffic to niosys (load-balancer mirror of v2 requests, recipients swapped for test accounts at egress, fail-closed, D23), compare accept/reject, rendered output and outcomes with v2 for 2 weeks; repeat after the gateway adapters exist, because the first round uses the baseline's direct senders.
8. Per-tenant, per-channel cut-over with rollback = route back to v2.
Expand/contract for every schema and queue change; consumers before producers; old routes and topics deprecated
with dated notices.

## 14. What this design deliberately does not do
- No distributed transaction, no two-phase commit, no exactly-once claims. The guarantee is: at-least-once
  publication, effectively-once provider submission under unambiguous outcomes, ambiguity resolved by reconciliation,
  and a stated residual duplicate rate where a provider cannot look up by client reference.
- No shared database and no shared runtime library between services; the only shared artifact is the schema repo.
- No channel-specific logic in niosys's core (push and WhatsApp are more channels in the same tables; v2's WhatsApp branch contains no code).
- No templating in the gateways unless Q-BAR-02 is answered otherwise.

## 15. Deployability: each gateway and channel adapter is a self-contained unit (decisions D1 and D19)

Requirement: a system that needs SMS (or email) can deploy that gateway alone, supply configuration, and use it, with no dependency on
niosys or any other platform service. This follows from F3 (gateways know nothing about niosys) and is now an explicit design constraint (ADR P-16).
- **One image, several roles** (`api`, `workers`, `relay`, `migrate`, `check-config`), with an optional single-process mode for small deployments.
- **Configuration only**: environment or a mounted file, validated against one schema at start-up; providers, credentials and the broker are all configuration.
- **Minimal dependencies**: PostgreSQL plus one broker of choice (Kafka by default), or REST-only operation with the in-process relay when a broker is not wanted. Observability stacks are optional profiles.
- **Safe by default**: production start-up refuses stub providers, default credentials, or missing authentication. A standalone auth mode (static API keys) and OIDC/JWT for platform use.
- **Reference deployments** shipped with the repository: a `minimal` compose profile and a Kubernetes manifest or Helm chart, exercised in CI by sending a test message through a fake provider.
- **Zero coupling**: no import or configuration reference to another platform service; the contract is the only interface.
Tracked in ujumbe #112, barua-pepe #897 and niosys #1402 (the adapters are separately packaged libraries: own package and version, own configuration schema, no import of niosys internals; D22).
