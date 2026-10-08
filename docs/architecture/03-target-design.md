> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.
>
> **Superseded points (maintainer decisions, 2026-10-07; see `../platform/18-decision-log.md`).**
> 1. **Unknown outcome (sections 5.2, 5.5, Q-NIO-17):** the per-class policy (OTP hold, marketing drop) is withdrawn. A missed message is worse than a duplicate: reconcile, then resend after the deadline, capped and counted; fallback may trigger on `UNKNOWN`.
> 2. **Broker (sections 2.3, 6.1, 13, Q-NIO-03):** Kafka is the production broker and the first binding, behind a broker port; RabbitMQ and others plug in by configuration. "REST first, AMQP second" becomes "REST first, Kafka second". The premise that the siblings ship RabbitMQ was only true of barua-pepe.
> 3. **NIO-014 / Nx token:** the repository was never public; severity P2 (hygiene).
> 4. **Dates and baseline (D8 to D10):** niosys becomes the v2 baseline by 2026-10-31 (epic #1396) and the 2026-12-31 milestone means shadow traffic can be handled (D14, 2026-10-08; one engineer, D17). v2 in production uses no broker, so broker ingest is off the critical path. Optional validity bound with decided defaults (D12, D18). See `../platform/16-roadmap.md` section 0.

# niosys: target design

Status: proposal for review. Scope: `niosys` as the notification orchestrator of the three-service platform (niosys, `ujumbe` SMS gateway, `barua-pepe` email gateway), absorbing the proven behaviour of niosys-v2 (`09-v2-to-niosys-fold-in.md`). The sibling contracts below are **contracts niosys consumes**; where today's siblings differ it is listed as a mismatch (section 6.4), not analysed in depth.

## 1. Role, boundaries, components

niosys owns: request acceptance, idempotency, tenancy, recipient preferences and consent, templates and rendering, channel selection and fallback, scheduling, delivery state, retries/DLQ, per-tenant limits, delivery-status API and events. niosys does **not** talk to SMS vendors or SMTP servers (that is ujumbe/barua-pepe) and holds no vendor credentials.

```
        callers (services, back-office)                         ujumbe          barua-pepe
   REST/gRPC  |            broker (AMQP|Kafka)                    ^                ^
              v                  v                                | REST|queue     | REST|queue
        +-----------+      +-----------+      +--------------+   +------------------------+
        |  api      |      |  ingest   |      |   relay      |-->|  Channel Adapter Port  |
        | (stateless|      | consumer  |      | (lease claim,|   |  sms | email | push    |
        |  Nest app)|      | (inbox)   |      |  retry, DLQ) |<--|  results/receipts in   |
        +-----+-----+      +-----+-----+      +------+-------+   +------------------------+
              \                  |                    |                     ^ webhook / result queue
               \                 v                    v                     |
                +----------> application core: Accept -> Resolve -> Plan -> Persist (1 tx) <---- receipts handler
                                     |
                                 PostgreSQL (system of record: notifications, deliveries, attempts,
                                             outbox, inbox, templates, preferences, tenants, limits)
                                 Redis (optional): rate-limit counters, short caches
```

Deployables (one image each, same codebase): `api` (REST+gRPC+management), `relay` (outbox claim and dispatch, retries, reconciliation, scheduled-release), `ingest` (broker consumers; can be folded into `api` for small deployments), `receipts` (result/webhook handler; usually in `api`). No cron inside `api` pods.

Layering (hexagonal, dependency rule enforced by lint/`nx` boundaries): `domain` (entities, state machine, policies; no framework) -> `application` (use cases, ports) -> `adapters` (Postgres, HTTP/gRPC/AMQP/Kafka, template engine, clock, ID generator) -> `apps` (Nest wiring). Domain code must not import logger or container.

## 2. Inbound contract (API and broker)

One logical command, `SubmitNotification`, with the same schema as REST body, gRPC message and broker message payload.

### 2.1 Envelope and rules
- `tenant_id`: derived from credentials on REST/gRPC; carried as a signed claim or header on broker messages; **never trusted from the body** except for platform-admin callers.
- `idempotency_key` (required for broker, required unless the caller opts out for REST/gRPC; max 128 chars; scoped per tenant). Replay with identical canonical body hash returns the original result; same key with different hash is rejected (`409 IDEMPOTENCY_KEY_REUSED`).
- `correlation_id` (caller supplied or generated; echoed everywhere), W3C `traceparent` accepted in headers/metadata/message headers.
- `schema_version` (`1`), compatibility rules: additive only within a major; unknown fields ignored on read; enums have an `*_UNSPECIFIED` zero; removal requires a new `v2` topic/path.
- Acceptance is durable: success means notification, deliveries and outbox rows are committed.

### 2.2 `SubmitNotification` (JSON; the proto mirrors it and keeps v2 field numbers/names where they exist: `notificationType`, `priority`, `schedule`, `idempotencyKey`, `templateId`, `templateName`, `templateParams`, `recipients`, `ccList`, `bccList`, `attachments`)

```json
{
  "schema_version": 1,
  "idempotency_key": "order-8841-shipped",
  "correlation_id": "c1d7...",
  "category": "transactional.order_update",          // closed set per tenant, see section 4
  "priority": "HIGH|MEDIUM|LOW",
  "deliver_after": "2026-10-08T09:00:00Z",           // optional, default now
  "expires_at": "2026-10-08T09:30:00Z",              // optional: do not send after
  "recipient": {                                      // one of recipient.id | contact points
    "id": "usr_123",                                  // registry lookup, preferences applied
    "contacts": [{"channel":"sms","address":"+254700000000"},
                 {"channel":"email","address":"a@example.com","name":"A"}]  // ad-hoc, preferences by address
  },
  "cc": [{"address":"b@example.com"}], "bcc": [],     // email only
  "routing": {                                        // optional override of tenant policy
    "channels": ["sms","email"], "strategy": "fallback|fanout", "fallback_after_seconds": 120
  },
  "content": {
    "template": {"name": "order_shipped", "version": null, "locale": "en"},   // or inline:
    "inline": {"subject": "...", "body": "...", "html": false},
    "params": {"order_id": "8841"}
  },
  "attachments": [{"filename":"inv.pdf","media_type":"application/pdf","ref":"obj://tenants/t1/att/9f..","size":12345,"sha256":"..."}],
  "callback": {"events": ["delivery.final"], "url": null},   // webhook, optional, must be pre-registered
  "metadata": {"order_id":"8841"}                      // opaque, <= 4 KB, not logged
}
```

Response (`202 Accepted`, gRPC `OK`):

```json
{ "notification_id": "ntf_01J...", "status": "ACCEPTED", "idempotent_replay": false,
  "deliveries": [{"delivery_id":"dlv_...","channel":"sms","status":"QUEUED"}],
  "links": {"self": "/v1/notifications/ntf_01J..."} }
```

Errors use one taxonomy across REST (problem+json), gRPC (status + `ErrorInfo`) and broker (`rejected` result event or DLQ with reason header):

| code | HTTP | gRPC | retryable by caller | meaning |
|---|---|---|---|---|
| `INVALID_ARGUMENT` | 400 | INVALID_ARGUMENT | no | schema/semantic validation failed (`details[]` with JSON pointers) |
| `UNAUTHENTICATED` / `PERMISSION_DENIED` | 401/403 | same | no | |
| `NOT_FOUND` | 404 | NOT_FOUND | no | recipient, template, notification |
| `IDEMPOTENCY_KEY_REUSED` | 409 | ALREADY_EXISTS | no | |
| `RATE_LIMITED` | 429 + `Retry-After` | RESOURCE_EXHAUSTED | yes | tenant/channel rate limit |
| `QUOTA_EXCEEDED` | 429/402 | RESOURCE_EXHAUSTED | no until reset | daily/monthly quota |
| `RECIPIENT_SUPPRESSED` | 200 with delivery `SUPPRESSED` (not an error) | OK | n/a | consent/suppression |
| `UNAVAILABLE` | 503 | UNAVAILABLE | yes | database down, shutting down |
| `INTERNAL` | 500 | INTERNAL | yes (idempotent) | |

Other endpoints (v1): `GET /v1/notifications/{id}` (aggregate + deliveries + attempts summary), `GET /v1/notifications?correlation_id=&idempotency_key=`, `POST /v1/notifications/{id}:cancel`, `POST /v1/deliveries/{id}:replay` (admin, DEAD only), recipient registry and preference APIs (section 4), templates admin, tenant limits (admin), `POST /v1/receipts` (section 7), management: `/livez`, `/readyz`, `/metrics` on a separate port.

### 2.3 Broker ingress
Queue `niosys.submit.v1` (AMQP) or topic `niosys.submit.v1` (Kafka, key = `tenant_id:recipient_key` for per-recipient ordering). Message = the JSON above; headers `message_id` (= idempotency key if absent), `tenant_id` (set by the authenticated producer or checked against its ACL), `correlation_id`, `traceparent`, `schema_version`, `content_type`.
Consumer rules: validate; on poison input publish a `niosys.submit.rejected.v1` event / route to DLX with `x-reject-reason` and **ack**; on transient failure nack with requeue/backoff bounded by `x-attempt`; write the inbox row `(consumer, message_id)` in the same transaction as the notification (dedupe); ack only after commit; prefetch bounded; no payload logging. Optional reply: publish `niosys.notification.accepted.v1` to the caller's reply topic.

## 3. Data model (PostgreSQL, one schema, versioned migrations)

Starting point: v2 `schema.prisma` (22 models), normalised. All business tables carry `tenant_id uuid not null` (RLS optional second line of defence). Times are `timestamptz`. IDs are ULID/UUIDv7 strings for time-ordered inserts. Sketch (not exhaustive):

```sql
tenant(id, name, status, created_at)
tenant_credential(id, tenant_id, kind, key_hash, scopes[], expires_at, revoked_at)   -- API keys hashed; OAuth clients by reference
tenant_limit(tenant_id, channel, rate_per_sec, burst, daily_quota, monthly_quota, max_attachment_bytes, ...)

recipient(id, tenant_id, external_ref, locale, timezone, created_at, deleted_at)
contact_point(id, recipient_id, channel, address_enc, address_hash, verified_at, primary bool, status)  -- encrypted at rest, hash for lookup
device(id, recipient_id, platform, token_enc, last_seen_at)
preference(recipient_id, category, channel, enabled bool, updated_by, updated_at)  -- sparse; tenant defaults apply
quiet_hours(recipient_id, tz, start_local, end_local, days, allow_priority)
suppression(tenant_id, channel, address_hash, reason, source, created_at, expires_at)  -- bounce, complaint, unsubscribe, manual
consent_event(id, recipient_id, category, channel, action, source, at)            -- append-only audit

category(tenant_id, key, mandatory bool, default_channels[], default_strategy, ttl_seconds)
routing_policy(tenant_id, category, steps jsonb)   -- ordered channels, strategy, fallback triggers

template(id, tenant_id, name, channel, ...)  template_version(template_id, version, locale, subject, body, params_schema jsonb, active bool, ...)

notification(id, tenant_id, idempotency_key, request_hash, category, priority, recipient_id, status,
             deliver_after, expires_at, correlation_id, created_at, ...,
             UNIQUE(tenant_id, idempotency_key))
delivery(id, notification_id, tenant_id, channel, step_no, role, address_enc, address_hash, status,
         rendered_ref, template_version_id, provider_ref, attempts int, next_attempt_at, lease_owner, lease_until,
         final_at, ...)  -- CHECK on status transitions via trigger or constrained UPDATE
delivery_attempt(id, delivery_id, attempt_no, adapter, started_at, finished_at, outcome, error_code, error_category,
                 provider_message_id, latency_ms, response_redacted, UNIQUE(delivery_id, attempt_no))
outbox(id, tenant_id, delivery_id, kind, partition_key, payload jsonb, status, attempts, next_attempt_at,
       lease_owner, lease_until, created_at)       -- kinds: DISPATCH, RECONCILE, CALLBACK, EVENT_PUBLISH
inbox(consumer, message_id, processed_at, PRIMARY KEY(consumer, message_id))
receipt(id, delivery_id, source, event, provider_message_id, occurred_at, received_at, raw_redacted, UNIQUE(source, source_event_id))
```

Rendered content is stored (v2: `renderedContent`) in `delivery.rendered_ref` (inline text up to a cap, else object storage) so re-sends never re-render (invariant I-9). Attachments live in object storage; Postgres holds references and hashes. Retention: attempts/receipts/outbox (completed) partitioned monthly and dropped by policy (default 90 days; per-tenant), PII purge job for contact data on recipient deletion.

Indexes (partial, from v2 learnings): `outbox(status, next_attempt_at) WHERE status IN ('PENDING','RETRY')`; `delivery(notification_id)`; `delivery(tenant_id, status, next_attempt_at) WHERE status IN ('QUEUED','FAILED_RETRYABLE')`; `notification(tenant_id, created_at DESC)`; `notification(tenant_id, correlation_id)`; `contact_point(tenant_id, channel, address_hash)`.

## 4. Recipient notification preferences

Model: **category x channel opt-in/out per recipient**, tenant defaults, mandatory categories, quiet hours, locale, verified contact points, and a tenant-wide suppression list.

Resolution order for each candidate channel step (pure function, property-tested):
1. Tenant `category` definition: allowed channels, `mandatory` (transactional/security cannot be opted out of, but still respects hard suppression such as bounced/complained addresses and legal STOP keywords).
2. Recipient contact point exists, `verified` (policy per category), not suppressed.
3. Recipient preference row (`enabled`) else category default else tenant default (default for marketing = off, transactional = on).
4. Quiet hours (recipient timezone): non-urgent deliveries are rescheduled to the window end (`deliver_after`), `HIGH` priority or mandatory categories bypass if allowed by the category.
5. Locale selection for template (`recipient.locale` -> tenant default).
Result per step: `ELIGIBLE(address)`, `SKIPPED(reason)`, or `DEFER(until)`; reasons stored on the delivery as `SUPPRESSED` with a code so the caller can see why nothing was sent. Preferences are evaluated at plan time and **re-evaluated just before dispatch** for messages deferred more than N minutes (consent changes).
Management API: `PUT /v1/recipients/{id}/preferences`, `POST /v1/recipients/{id}/contact-points` (+ verification flow), `POST /v1/suppressions`, inbound unsubscribe hooks (email list-unsubscribe, SMS STOP from ujumbe results). Every change writes `consent_event`.
Ad-hoc recipients (address only, no registry id) are allowed per tenant setting; suppression and category rules still apply by address hash.
Replaces: Mongo arrays + `GetUserPrefs` throwing on absence (NIO-007), and v2's unused table.

## 5. Planning, routing, fallback, outbox relay, state machine

### 5.1 Accept path (single transaction)
`Accept -> Validate -> Rate/Quota check (Redis, before DB) -> Resolve recipient/prefs -> Plan -> Render (or defer render to relay for large fan-out) -> INSERT notification ON CONFLICT (tenant_id, idempotency_key) DO NOTHING RETURNING ... -> INSERT deliveries + outbox rows -> COMMIT -> 202`. No network call to providers or brokers inside the transaction (I-13). Template rendering happens before the transaction; reference data (channels, categories, template versions) is read from an in-process cache with TTL, not found-or-created per request.

### 5.2 Routing and fallback
Policy per `(tenant, category)` or request override: ordered steps `[{channel, wait_for}]` and strategy:
- `single`: first eligible channel only.
- `fallback`: dispatch step 1; if it ends `FAILED_PERMANENT`, `DEAD`, `EXPIRED`, `UNKNOWN` past `fallback_after`, or no `DELIVERED` receipt within `deliver_timeout` (channels that report receipts), create the next step's delivery. Fallback is driven by state transitions/timers in the relay, not by exception handling in a request thread. Hard rule: **never fall back from `UNKNOWN`/`SENT` on a non-receipt channel without policy opt-in** (risk of double notification); default fallback triggers are terminal failure only.
- `fanout`: dispatch all eligible steps in parallel (e.g. OTP via SMS and email); notification is `DELIVERED` when any (or all, configurable) delivered.
Push, WhatsApp etc. are just more channels in the same table.

### 5.3 State machine
Delivery: `QUEUED -> DISPATCHING -> ACCEPTED_BY_GATEWAY -> SENT -> DELIVERED`; failure branches `FAILED_RETRYABLE -> QUEUED` (with `next_attempt_at`), `FAILED_PERMANENT`, `UNKNOWN` (outcome not determinable), `EXPIRED`, `CANCELLED`, `SUPPRESSED`, `DEAD` (attempts exhausted). Each transition is a compare-and-set `UPDATE delivery SET status=$to ... WHERE id=$id AND status=$from AND lease_owner=$me` returning rows; zero rows = lost the race, abort. Illegal transitions are impossible in code (transition table) and guarded by a DB trigger in CI-tested migrations.
Notification status is derived: `ACCEPTED` (no deliveries started) / `SCHEDULED` / `IN_PROGRESS` / `DELIVERED` / `PARTIALLY_DELIVERED` / `FAILED` / `CANCELLED` / `EXPIRED`.

### 5.4 Relay (replaces v2 cron + advisory locks)
Loop per worker: claim a batch with the lease query (09 row 4), group by `adapter`, dispatch with bounded concurrency per adapter and per tenant (fair share: round-robin by tenant within priority so a flood from one tenant cannot starve others), persist the outcome, release. Wake-up by `LISTEN/NOTIFY` on insert with a poll fallback (e.g. 1 s idle backoff up to 5 s); polling cadence is therefore **not** the latency floor. Lease length > adapter timeout + margin; a heartbeat extends leases for long calls; a reaper reclaims expired leases (attempt counted, outcome `UNKNOWN` if the previous attempt had reached `DISPATCHING`). Priority: `HIGH` claimed first. Scheduled messages are not polled: `next_attempt_at = deliver_after`.
Pool discipline: the relay uses a dedicated small pool; transactions are short (claim; outcome write), never held across adapter calls (I-13).

### 5.5 Retry, backoff, DLQ
`attempt n` waits `min(cap, base * 2^(n-1))` with full jitter; defaults per channel (SMS base 5 s cap 15 min; email base 30 s cap 1 h); `max_attempts` (default 6) and `max_age` (default per category TTL) whichever first. Error classes from the adapter contract: `retryable` (timeouts before accept, 429/503, connection refused: safe to retry), `permanent` (invalid address, rejected content, 4xx: no retry), `unknown` (request may have been accepted: timeout after write, 5xx after send): default policy `RECONCILE` (ask the gateway for status by `dispatch_id`; if the gateway cannot answer, mark `UNKNOWN`, alert, and apply the channel's `unknown_policy`: `retry` (accept duplicate risk, for idempotent-key-capable gateways) or `hold`). `DEAD` deliveries emit `delivery.dead` event and appear in the admin queue; `POST /v1/deliveries/{id}:replay` re-queues with a new attempt budget. Circuit breaker per adapter (open on error rate/latency, half-open probes) pauses claiming for that adapter without burning attempts. No retry loops inside HTTP/SMTP clients.

## 6. Channel adapter port (SMS -> ujumbe, email -> barua-pepe)

### 6.1 Port (TypeScript sketch)
```ts
interface ChannelAdapter {
  readonly channel: 'sms' | 'email' | 'push' | 'whatsapp';
  dispatch(req: DispatchRequest, ctx: { deadline: Date; signal: AbortSignal }): Promise<DispatchResult>;
  reconcile?(dispatchId: string): Promise<DispatchResult>;     // optional status lookup
  health(): Promise<AdapterHealth>;
}
type DispatchRequest = {
  dispatchId: string;          // = delivery_id; stable across retries; gateway idempotency key
  attempt: number; tenantId: string; correlationId: string; traceparent?: string;
  channel: string; from?: {address: string; name?: string};
  to: {address: string; name?: string}[]; cc?: ...[]; bcc?: ...[];
  subject?: string; body: {text?: string; html?: string};
  attachments?: {filename: string; mediaType: string; ref: string; sha256: string; size: number}[];
  priority: 'HIGH'|'MEDIUM'|'LOW'; expiresAt?: string; metadata?: Record<string,string>;
  resultTo?: {kind: 'queue'|'webhook'; target: string};
};
type DispatchResult =
  | { kind: 'accepted'; providerRef?: string }                         // gateway took responsibility (202)
  | { kind: 'sent' | 'delivered'; providerRef?: string; at: string }   // synchronous final (rare)
  | { kind: 'failed'; class: 'retryable' | 'permanent'; code: string; message: string; retryAfterMs?: number }
  | { kind: 'unknown'; code: string };                                  // timeout after send, etc.
```
Adapters are selected per channel by configuration, with no compile-time coupling between services:

```
CHANNEL_SMS_ADAPTER=rest|queue|grpc|fake     CHANNEL_SMS_ENDPOINT=https://ujumbe.internal/api/v1/sms/
CHANNEL_EMAIL_ADAPTER=rest|queue|grpc|fake   CHANNEL_EMAIL_ENDPOINT=https://barua-pepe.internal/api/v1/baruapepe/sendmail
CHANNEL_<X>_AUTH=none|basic|oauth2_cc|mtls   CHANNEL_<X>_TIMEOUT_MS=5000   CHANNEL_<X>_MAX_INFLIGHT=50
CHANNEL_<X>_QUEUE=ujumbe.sms.dispatch.v1  CHANNEL_<X>_RESULT_QUEUE=niosys.channel-results.v1
```
- `RestChannelAdapter`: HTTPS, timeout from the deadline, `Idempotency-Key: <dispatchId>` header (and `X-Correlation-Id`, `traceparent`), maps status codes to the result classes (2xx/202 -> `accepted`; 400/422 -> permanent; 408/429/502/503/504 -> retryable with `Retry-After`; timeouts after write -> `unknown`). SSRF: endpoints come only from config, never from request data; DNS pinning optional; no redirects followed.
- `QueueChannelAdapter` (AMQP/Kafka): publishes the same `DispatchRequest` as the message body (headers carry ids, trace, `reply-to`), with publisher confirms; the broker acceptance is `accepted`; results arrive on the result queue (section 7).
- `GrpcChannelAdapter` (later) with the same schema.
- `FakeChannelAdapter`: deterministic latency/fault injection, used in tests and non-production environments **only** (start-up refuses `fake` when `NODE_ENV=production`, closing H-09).
Transport choice is per deployment; message semantics are identical.

### 6.2 SMS to ujumbe: contract niosys will send (today's ujumbe accepts only `{sender?, recipient, message}` at `POST /api/v1/sms/`)
`DispatchRequest` with `to=[{address:E.164}]`, `body.text`, `from` (sender id), `priority`, `expiresAt`, `dispatchId`, `metadata`. niosys splits long content itself only if ujumbe cannot; segmentation and provider routing stay in ujumbe.

### 6.3 Email to barua-pepe: contract niosys will send (today's barua-pepe accepts `{from:{email,name}, to:[...], cc, bcc, subject, message, attachments:[{filename,content,type}]}` at `POST /api/v1/baruapepe/sendmail`, basic auth, returns 202)
Mapping is mechanical: `body.html|text -> message`, attachments resolved from references into content (or pre-signed URL once barua-pepe supports it).

### 6.4 Mismatches to resolve (owned by the sibling teams; niosys needs them)
| # | Mismatch | niosys workaround until fixed | Needed from sibling |
|---|---|---|---|
| M-1 | Neither gateway accepts an idempotency key or dedupes | niosys never auto-retries after `unknown`; duplicates possible on reconcile | accept `Idempotency-Key`/`dispatch_id`, dedupe window >= 24 h |
| M-2 | Neither returns a durable result to the caller (barua-pepe: "dispatch is not delivery", 202 only; ujumbe: sync `200` after submit); no webhook/queue result | treat 2xx as `ACCEPTED_BY_GATEWAY`, never as `SENT`; `UNKNOWN` after `result_timeout` | publish `ChannelDeliveryResult` events (section 7) |
| M-3 | ujumbe SMS router has no authentication | network policy + mTLS sidecar | add authn (basic/mTLS/JWT) |
| M-4 | URL/shape differences vs niosys defaults (`/api/v1/ujumbe/sendsms`, `http:` typo) | config-only fix | stable versioned paths, OpenAPI published |
| M-5 | No priority/expiry/tenant fields | carry in metadata/headers; gateways ignore | honour `expires_at` and priority |
| M-6 | ujumbe internal events are protobuf (`SmsReceived/Submitted/Sent`) with no outbound contract | n/a | publish result events using the shared `ChannelDeliveryResult` schema |
| M-7 | barua-pepe has no cc/bcc-aware result per recipient | single result per dispatch | optional per-recipient results |

## 7. Receiving delivery results

Canonical result event (same schema as a queue message on `niosys.channel-results.v1`, as a signed webhook `POST /v1/receipts`, and gRPC `ReportDelivery`):
```json
{ "schema_version": 1, "event_id": "evt_...", "source": "ujumbe|barua-pepe|<adapter>",
  "dispatch_id": "dlv_...", "provider": "twilio|ses|smtp|...", "provider_message_id": "...",
  "status": "ACCEPTED|SENT|DELIVERED|FAILED|BOUNCED|COMPLAINED|UNSUBSCRIBED|EXPIRED|READ",
  "error": {"code":"INVALID_NUMBER","category":"permanent|retryable|unknown","message":"..."},
  "occurred_at": "2026-10-08T09:01:03Z", "recipient": {"address_hash": "..."} }
```
Handling: authenticate (mTLS/HMAC with timestamp and replay window; per-source secrets rotated via key id); `INSERT receipt ... ON CONFLICT (source, event_id) DO NOTHING` (idempotent); apply the state transition via CAS honouring ordering (`DELIVERED` after `SENT`, late `SENT` after `DELIVERED` ignored; transitions by `occurred_at` and rank); `BOUNCED/COMPLAINED/UNSUBSCRIBED` also write `suppression`; terminal failure may trigger fallback (5.2); emit `delivery.*` events to the caller's callback (outbox kind `CALLBACK`, signed, retried with the same backoff, SSRF-safe allow-listed URLs). Unknown `dispatch_id` -> `202` and quarantine (do not 4xx a gateway into retry storms). Reconciliation job: deliveries `ACCEPTED_BY_GATEWAY` older than `result_timeout` with no receipt call `reconcile()` or move to `UNKNOWN`.

## 8. Security model

- **AuthN**: service callers use OAuth2 client credentials (JWT, short-lived) or mTLS; API keys (hashed, scoped, rotatable, per tenant) as fallback; gRPC over TLS only; broker: per-tenant users/vhosts or topic ACLs, TLS. No anonymous endpoints except `/livez`.
- **AuthZ**: scopes `notifications:submit`, `notifications:read`, `recipients:write`, `templates:write`, `admin:*`; every query filtered by `tenant_id` (repository base class refuses queries without a tenant context; RLS as defence in depth); callers may not set `tenant_id`.
- **Validation**: schema validation with `additionalProperties` handling, size limits (body 256 KB, content, recipients <= N, attachments by reference with size/type allow-list and AV scan hook), phone numbers normalised to E.164, emails validated and deduped, template params typed by `params_schema`, `category` from a closed per-tenant set (closing H-10's unbounded type creation).
- **PII**: contact data encrypted at rest (envelope encryption, key rotation by key id), hashes for lookup; message bodies for `sensitive` categories stored encrypted or not retained after final status; log redaction (reuse and extend v2 redaction utilities), no payload logging, metadata not logged, retention and erasure jobs; DSAR export/delete by recipient.
- **Secrets**: only environment/secret manager references; start-up fails in production on default or empty secrets; no secrets in query strings; Nx Cloud/CI tokens in CI secrets only.
- **Outbound**: adapter endpoints from config only (no SSRF), TLS verification always on (no `rejectUnauthorized:false`), timeouts, circuit breakers, webhook callbacks only to pre-registered HTTPS URLs with signatures (`X-Niosys-Signature`, timestamp).
- **Supply chain**: lockfile-enforced installs, `npm audit`/`osv-scanner` gate, SBOM, image scan (trivy), pinned base images, Dependabot with version updates (not lockfile-only).
- **Abuse**: per-tenant rate limits and quotas (section 9), maximum fan-out per request, recipient allow-listing for non-production tenants.

## 9. Per-tenant rate limits, quotas, templating, configuration

**Rate limits** (admission control at ingest and again at dispatch): token buckets per `(tenant, channel)` for submissions/s and for dispatches/s (protects ujumbe/barua-pepe and vendor limits), implemented in Redis (Lua, atomic) with a Postgres-backed fallback `fail-open for transactional, fail-closed for bulk` per config; limits stored in `tenant_limit`, cached 30 s. Response `429` with `Retry-After`; dispatch limiter simply delays claiming for that tenant (back-pressure, no attempt burned). Per-adapter global concurrency limits protect the gateways. Priority lanes: `HIGH` has reserved capacity.
**Quotas**: daily/monthly counters per `(tenant, channel)` incremented at accept (reservation) and reconciled on terminal state; soft threshold alerts at 80%/100%; hard stop returns `QUOTA_EXCEEDED`; mandatory/security categories can be exempted by policy.
**Templating**: versioned templates per tenant, locale fallback chain, variables with declared types (`params_schema`), sandboxed engine (Handlebars/Liquid; no `eval`, no filesystem), HTML auto-escape for email, SMS length/segment estimation and warning, preview/test-render API, strict missing-variable mode (reject at accept, not at send), pinned version at accept time (I-9), plain-text alternative generated for HTML. Replaces v2 `applyTemplate` string substitution.
**Configuration**: one zod schema per deployable, parsed once at start, typed config object, `NODE_ENV=production` forbids `fake` adapters and default secrets; every tunable has a documented default (relay batch size, concurrency, lease seconds, backoff, circuit breaker thresholds, DB pool size).

## 10. Observability and SLOs

- Logs: JSON, level discipline, `correlation_id`, `tenant_id`, `notification_id`, `delivery_id`, `attempt`; PII redacted by default.
- Traces: OpenTelemetry; context propagated through REST/gRPC metadata and broker headers (`traceparent`); a span per accept, per claim, per adapter dispatch, per receipt; links between accept and dispatch spans via outbox row `traceparent`.
- Metrics (Prometheus via OTel; labels bounded: `tenant` only if tenant count is bounded, `channel`, `adapter`, `outcome`, `error_class`, `priority`; never `category` free text or recipient): `niosys_accept_duration_seconds`, `niosys_notifications_accepted_total`, `niosys_idempotent_replays_total`, `niosys_outbox_oldest_age_seconds` (the key lag gauge), `niosys_outbox_depth`, `niosys_delivery_state_total`, `niosys_dispatch_duration_seconds` (histogram), `niosys_attempt_total{outcome}`, `niosys_dlq_depth`, `niosys_unknown_deliveries`, `niosys_end_to_end_latency_seconds` (accept to final), `niosys_duplicate_dispatch_detected_total` (should be 0), `niosys_rate_limited_total`, `niosys_quota_remaining`, DB pool saturation, relay lease reclaim count, circuit-breaker state.
- Health: `/livez` (process), `/readyz` (DB reachable, migrations at expected version, broker connection for ingest, relay lag under threshold), shutdown drains in-flight dispatches and releases leases.
- **SLO suggestions** (to be ratified, Q-NIO-10): accept availability 99.9%/30 d; accept p99 < 300 ms at nominal load; `HIGH` priority accepted-to-dispatched p95 < 5 s, `MEDIUM` p95 < 30 s; outbox oldest age < 60 s (alert at 120 s); duplicate dispatches (same `dispatch_id` accepted twice by a gateway) = 0 target, alert > 0; terminal-failure rate by error class; receipts: 95% of SMS final status within gateway SLA. Burn-rate alerts on accept availability and outbox age.

## 11. Scaling model and bottlenecks

- `api`/`ingest`: stateless, scale horizontally; per-pod DB pool small (5-10); accept path touches Postgres once (plus cache reads and one Redis call).
- `relay`: N replicas; claim query uses SKIP LOCKED + lease so throughput scales until Postgres write rate; batch claim (50-200), per-adapter concurrency; `partition_key` sharding is available (relay `i` of `N` claims `hash(partition_key) mod N = i`) if lock contention appears.
- Postgres: main bottleneck. Estimates to validate by load test: ~5-8 writes per delivery (notification, delivery, outbox, attempt, state transitions); a primary on a modest instance sustains O(1-3k) deliveries/s; beyond that partition `outbox`, `delivery`, `delivery_attempt` by time (monthly), move completed rows out, use read replicas for status queries, or move dispatch fan-out to a broker (relay publishes to the QueueChannelAdapter, still transactional via outbox).
- Hot spots: single large tenant (fairness in claim, per-tenant limits), very large fan-out (batch recipient expansion in the relay, not in the request), attachments (object storage), long transactions (forbidden), autovacuum on churny outbox (use partial indexes, partition/drop, `fillfactor`, tune autovacuum).
- Backpressure chain: gateway slow -> adapter circuit/limits -> claims paused -> outbox age grows -> alert; accept keeps working until outbox size thresholds, then optional `503/429` shedding for low priority.
- Failure modes covered: relay crash (lease expiry), DB failover (retries, idempotent accept), broker outage (outbox keeps accepting; QueueChannelAdapter breaker), gateway outage (breaker, backoff, no terminal failures during outage), poison inbound message (DLQ), duplicate inbound (inbox/idempotency), clock skew (use DB `now()` for leases), restart mid-send (`UNKNOWN`/reconcile), rotated credentials (key ids, overlapping validity).

## 12. ADR-worthy decisions

| ADR | Question | Options | Recommendation |
|---|---|---|---|
| ADR-1 | Application framework | (a) keep Express+Inversify; (b) NestJS for deployables with framework-free domain/application libs; (c) Fastify + manual wiring | **(b)** reuse v2 modules, gRPC/REST/scheduler integrations; domain stays portable |
| ADR-2 | Messaging in niosys | (a) RabbitMQ only; (b) Kafka only; (c) both behind ports, deployment chooses; (d) none (REST only) | **(c) ports, with REST and one broker implemented first** (RabbitMQ per v2/ujumbe/barua-pepe docker defaults; Kafka adapter later); drop `node-rdkafka` from the core path |
| ADR-3 | Persistence | (a) Postgres only; (b) Postgres + Mongo; (c) Cockroach | **(a)**, Prisma migrations, raw SQL isolated for claim queries; revisit CockroachDB only if multi-region is required |
| ADR-4 | API protocol | REST only / gRPC only / both | **both from one contract** (OpenAPI + proto generated from a single IDL or kept in sync by contract tests) |
| ADR-5 | Who talks to vendors | niosys direct (v2) vs gateways | **gateways** (ujumbe, barua-pepe) per platform goal; niosys holds no vendor secrets |
| ADR-6 | Dispatch coordination | (a) advisory locks; (b) row lease + CAS; (c) broker-only with outbox relay to broker | **(b)** now; (c) as a scale-out path |
| ADR-7 | Idempotency scope | global key vs per-tenant + request hash | **per tenant + hash**, retention 24 h-7 d configurable |
| ADR-8 | Tenancy isolation | shared schema + `tenant_id` (+RLS) vs schema/DB per tenant | **shared schema + `tenant_id` + RLS**; DB-per-tenant only for regulated tenants |
| ADR-9 | Result transport | webhook vs queue vs polling | **support queue and webhook with one schema; polling reconcile as backstop** |
| ADR-10 | Retry ownership | adapters retry vs state machine retry | **state machine only**; adapters do not retry non-idempotent calls |
| ADR-11 | Template engine | string replace vs Handlebars/Liquid vs MJML pipeline | **Handlebars/Liquid sandbox**, MJML as an optional pre-compile for email |
| ADR-12 | Package manager/CI | yarn vs bun vs pnpm; GitHub Actions | **one manager with a lockfile (pnpm or npm), GitHub Actions** |

## 13. Migration path from today's code

Phased (detail, sizes and exit criteria in `04-cleanup-plan.md`):
1. **Stabilise**: make build/test/lint/CI/Docker work, rotate the committed Nx token, upgrade runtime and dependencies, delete dead apps/controllers, fix `NIO-010..015`.
2. **Foundations**: config schema, health/shutdown, logging with redaction, authn/authz + tenancy skeleton, API contract (OpenAPI/proto) and error taxonomy, contract tests.
3. **Persistence and ingest**: Postgres schema + migrations (from v2 schema), accept path with idempotency, status API, v2 characterization ingest tests; remove Mongo/TypeORM/Kafka-in-request-path.
4. **Outbox relay and delivery core**: lease claim, state machine, retry/DLQ, fake adapters, concurrency/chaos tests.
5. **Channels and routing**: ujumbe/barua-pepe adapters (REST then queue), receipts, preferences and consent, routing/fallback, templates.
6. **Operate**: rate limits/quotas, observability/SLOs, load/soak tests ported from v2 k6, shadow traffic, tenant-by-tenant cut-over with v2 as rollback; then decommission v2.
Existing v2 callers keep their gRPC contract (I-14) until they migrate; no flag day.
