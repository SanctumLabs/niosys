> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Folding niosys-v2 into niosys: parity matrix, hazards, invariants, sequencing

Basis: v2 `develop` (== `release`) plus the unique delta of `feat/queue-integration`; niosys `develop` @ `973c457`. Evidence for v2 behaviours is in `08-v2-branch-analysis.md` (hazard IDs `H-nn`); evidence for niosys gaps is in `02-findings.md` (`NIO-nnn`).

Reading guide: **Overlap** = both have it; **v2-only** = production behaviour missing in niosys; **niosys-only** = exists in niosys but not v2; **Conflicting** = both exist and disagree. "Risk" is the risk of the port (not of the feature). The "target" column is what to build, which is usually *not* a literal copy.

Honest framing: niosys is a prototype whose send path, SMS channel, workers, persistence and CI do not function, so "fold v2 into niosys" in practice means **niosys adopts v2's proven domain model, contract and operational lessons while re-implementing the delivery core on a sound footing**; very little niosys runtime code survives. The niosys assets worth keeping are the repository location and NX layout, the idea of a provider-agnostic channel adapter set (email/SMS/push services behind ports), the user-preference concept, the domain value objects/tests (`shared/domain`), and testcontainers helpers.

## 1. Parity matrix

| # | Area | v2 production behaviour | niosys today | Class | Port risk | Target-state design (best practice, not copy) |
|---|---|---|---|---|---|---|
| 1 | Ingress: API | gRPC `EmailV1Service.SendEmail`, `SmsV1Service.SendSms` (proto `notification.v1.proto`), unified `NotificationV1Service` stubbed; REST admin for templates; reflection on; **no authn**, plaintext | REST `/api/notifications/send`, `/users`, `/devices`, no authn; email/sms controllers dead | Conflicting (transport, shapes) | M | Single versioned contract (`03` section 2) exposed as REST (OpenAPI) **and** gRPC from one application service; v2 proto fields kept wire-compatible so existing v2 callers can switch by changing the endpoint; add authn/authz, `202` + notification id |
| 2 | Ingress: broker | RabbitMQ SMS consumer (queue branch), maps to same use case; develop has it flagged off | RabbitMQ workers (not compiling) + Kafka producers (not connected) | Overlap (both broken/partial) | M | `IngressPort` with RabbitMQ and Kafka adapters behind config; same command handler as API; envelope with schema version, idempotency key, correlation id; inbox dedupe; explicit ack/nack/DLQ |
| 3 | Transactional outbox | notification + outbox row in one Prisma tx (`outbox_events`: destination, event_type, headers, payload, correlation_id, sent_time, error_message, metadata) | none | v2-only | L | Keep the pattern. New `outbox` table with `status`, `attempts`, `next_attempt_at`, `lease_owner/lease_until`, `tenant_id`, `partition_key`; written in the same tx as `notification` + `delivery` rows; relay worker described in `03` section 5 |
| 4 | Claiming / locking | `FOR UPDATE SKIP LOCKED` without tx + OFFSET paging (H-01); per-notification session advisory locks (H-02); SENDING CAS | none | v2-only, **unsound** | H | Lease-based claim: `UPDATE outbox SET lease_owner=$w, lease_until=now()+$t, attempts=attempts+1 WHERE id IN (SELECT id ... WHERE status IN ('PENDING','RETRY') AND next_attempt_at<=now() ORDER BY next_attempt_at, id LIMIT $n FOR UPDATE SKIP LOCKED) RETURNING *`; no OFFSET; expiry reclaims crashed leases; state transitions are compare-and-set (`WHERE state=$expected`) |
| 5 | Idempotency (ingress) | `idempotency_key` unique on notifications; check-then-act in use cases; generated if absent (H-05) | none | v2-only | M | `UNIQUE(tenant_id, idempotency_key)` + `request_hash`; `INSERT ... ON CONFLICT DO NOTHING RETURNING`; same key + same hash returns the original notification (`200` with `idempotent_replay`), same key + different hash returns `409/422`; keys retained for >= 24 h (configurable) |
| 6 | Idempotency (egress) | "skip send if SENT/SENDING/sent_at/SUCCESS attempt" checks repeated in 3 places | none | v2-only | M | One state machine transition (`QUEUED -> DISPATCHING` CAS) + `delivery_id` as the provider idempotency key; provider adapters that support keys pass it; for those that do not (ujumbe, barua-pepe today) record `UNKNOWN` outcomes explicitly (see invariant I-4) |
| 7 | Retries / backoff | tick-based retry, max 3, JSON `retryCount` in metadata, `PERMANENTLY_FAILED` magic string (H-04); REST client retries POST (H-07) | none (retry queue republish is broken, NIO-005) | v2-only, **unsound** | H | Per-delivery `attempts`, `next_attempt_at = now + min(cap, base*2^n) * jitter`, classification by adapter error taxonomy (`retryable` / `permanent` / `unknown`), `max_attempts` and `max_age` per tenant+channel policy, DLQ state `DEAD` with replay API; no retries inside HTTP clients for non-idempotent calls |
| 8 | Status model | Notification: PENDING, SENDING, SENT, FAILED, READ; attempts: SUCCESS, DELIVERED, FAILED, PENDING; exception entries | none (Mongo notification doc has `status`, unused) | v2-only | M | Two-level model: `notification` (ACCEPTED, SCHEDULED, IN_PROGRESS, DELIVERED, PARTIALLY_DELIVERED, FAILED, CANCELLED, EXPIRED) and `delivery` per channel (QUEUED, DISPATCHING, ACCEPTED_BY_GATEWAY, SENT, DELIVERED, FAILED_RETRYABLE, FAILED_PERMANENT, UNKNOWN, SUPPRESSED, CANCELLED, DEAD) with transition table enforced in code and by a DB check; mapping from v2 values in section 6 |
| 9 | Delivery attempts | `notification_delivery_attempts` (attempt number, status, response, attempted_at); unique constraint on notification_id was dropped in v7 | none | v2-only | L | Keep as append-only `delivery_attempt` (attempt_no, started/finished, adapter, outcome, error_code/category, provider_message_id, latency_ms, redacted response); `UNIQUE(delivery_id, attempt_no)`; allocate attempt_no atomically (v2 computes `count+1`, racy) |
| 10 | Exceptions log | `exception_entries` with category/type/state/priority tables | none | v2-only | L | Replace by DLQ state + `ops_ticket`-style view; keep category/priority as columns/enums, not 4 lookup tables |
| 11 | Channel handling: email | SMTP via nodemailer (pool, timeouts, STARTTLS, attachments, TO/CC/BCC, `rejectUnauthorized:false`) executed **in v2** | REST call to barua-pepe (one recipient, no cc/bcc) | Conflicting | M | v2 sent SMTP directly; niosys must hand email to **barua-pepe** through the adapter port (`03` section 6); extend the dispatch contract with cc/bcc/attachment refs/reply-to; no SMTP client in niosys |
| 12 | Channel handling: SMS | HTTP vendor client with Basic token and credentials in query, stub mode, `SMS_API_ENABLED` | stub that throws | Conflicting | M | Hand SMS to **ujumbe** via adapter port; vendor details live in ujumbe; niosys keeps no vendor creds; fake adapter for tests with latency/fault injection (replaces simulated-latency commit) |
| 13 | Channel handling: push | `SendPushNotificationUseCase` + consumer stub; no real sending | FCM/APNs clients and use cases (untested) | niosys-only (partial) | M | Keep FCM/APNs behind the same adapter port as a third in-process or sidecar adapter; separate roadmap item, do not block email/SMS |
| 14 | Channel handling: WhatsApp | none (branch is a pointer) | none | neither | n/a | New adapter later (Q-NIO-09) |
| 15 | Preferences | table `user_notification_preferences` exists but **never read** (H-15); `userInfo` upserted from each request (caller can overwrite a user's contact data) | per-user opt-in arrays (Mongo) evaluated by `SendNotification`, throws if absent | niosys-only (concept), v2 has none | M | Recipient preference model in `03` section 4 (per-tenant, category x channel, quiet hours, locale, mandatory categories, suppression list, verified contact points) evaluated at plan time and again at dispatch for scheduled messages; contact data is owned by a recipient registry API, not overwritten by send requests |
| 16 | Routing / fallback | none (caller picks channel by RPC) | filter by preference, fan-out to all enabled addresses | neither | M | Policy-driven routing with ordered channels and fallback triggers (`03` section 5); v2 callers that choose a channel keep working as "explicit channel" policy |
| 17 | Templates | `notification_templates` + versions, name/id lookup, `applyTemplate` string substitution, seeded CarDuka templates, admin API | none | v2-only | M | Port data model (versioning, language, variables), replace string substitution with a sandboxed engine (Handlebars/Liquid) with HTML auto-escape and variable schema validation; per-tenant template namespace; do **not** port CarDuka seeds into the product (move to a tenant fixture) |
| 18 | Scheduling | `scheduledAt` on notifications; worker skips until due (re-read every tick) | none | v2-only | L | `deliver_after` honoured by `next_attempt_at` in the claim query (no polling of future rows); cancellation API |
| 19 | Tasks / cron | `@nestjs/schedule` cron per channel inside API pods (H-06), `isProcessing` flag | none | v2-only, **unsound deployment** | M | Dedicated relay worker deployment (`apps/relay`), N replicas, no cron, adaptive polling + LISTEN/NOTIFY; liveness/readiness; graceful drain |
| 20 | Queue consumers | see rows 2, H-14 | see row 2 | Overlap | M | see row 2 |
| 21 | DB schema | Prisma schema (22 models), 11 migrations, schema `notifications`, enums | no schema | v2-only | H (data) | Start from v2 schema, normalise (section 3 of `03`): add tenant, lease/attempt columns, status checks, drop `kafka_outbox_events`, 4 exception lookup tables, `read_reciepts`; attachments to object storage; run migrations in CI against a real Postgres |
| 22 | Indexes | partial index for unsent outbox, join index on `headers->>'id'`, unique active correlation, partial `idx_notifications_unsent`, monitoring views | none | v2-only | L | Re-express: `outbox(status, next_attempt_at) WHERE status IN ('PENDING','RETRY')`, `delivery(notification_id)`, `notification(tenant_id, created_at)`, unique `(tenant_id, idempotency_key)`, `delivery_attempt(delivery_id, attempt_no)`; keep the two operational views as metrics queries |
| 23 | Load tests | k6 gRPC scripts (email/SMS/mixed), ramp 100/200 VUs | none | v2-only | L | Port scripts + builders; add delivery-lag/duplicate/end-to-end assertions and fake adapters; run in CI nightly and before release (`05`) |
| 24 | Config | zod `env.schema.ts` (+ `EnvService`), `.env.example` | ad-hoc `process.env`, mismatched examples | Conflicting | L | One zod schema, parsed once at start-up, fails fast, secrets from env/secret store, no insecure defaults in production profile; v2's parse tests (`env.utils.spec.ts`) become the characterization tests |
| 25 | Logging | `LoggerService`, email/phone redaction utils (tested), level gating in prod, many statements deleted | winston with duplicate transports | Overlap | L | Structured JSON logger (pino) with redaction list and correlation id; port the redaction utilities and their tests |
| 26 | Metrics / tracing | queue branch: prom-client metrics, `/metrics`; custom trace context | none | v2-only (partial) | L | OpenTelemetry traces + metrics, bounded labels, W3C `traceparent` carried in broker headers and REST/gRPC metadata |
| 27 | Rate limiting | `ThrottlerModule` configured (60 s/10 req) but no guard registered (H-08): **not enforced** | none | v2 declared-only | M | Per-tenant, per-channel token-bucket limits and quotas (`03` section 9) |
| 28 | Multi-tenancy | none (single tenant, CarDuka-specific data) | none | neither | H (design) | Tenant on every table and in every key; see `03` |
| 29 | AuthN/Z | none | none | neither | M | `03` section 8 |
| 30 | Attachments | base64 in proto, validated (PDF header, base64), stored as `bytea`, CID/inline | base64 in JSON, 10 MB body | Overlap | M | Validation ported; transport as references (pre-signed object-storage URL) with size/type allow-lists; inline only up to a small cap |
| 31 | Admin / ops | template admin API, duplicate-detection and stats SQL views | none | v2-only | L | Keep template admin; replace views by metrics + admin endpoints (list DEAD, replay, cancel) |
| 32 | CI / build | Azure Pipelines `nx affected lint test build` (bun) | broken GitHub Actions | Conflicting | L | Repair GitHub Actions; run Postgres/RabbitMQ service containers for integration and contract tests |
| 33 | Container | bun builder, non-root user, copies full `node_modules` | node:14 root, broken | Conflicting | L | Multi-stage, non-root, pruned prod deps, one image per deployable (api, relay, consumer), read-only rootfs |
| 34 | Health | none documented | always-200 `/health` | neither | L | `/livez`, `/readyz` (db, broker, outbox lag threshold) on management port |

## 2. niosys-only elements and decisions

| Element | Keep / change / drop | Why |
|---|---|---|
| NX monorepo layout (`apps`, `libs`, `shared`) | keep, modernise (NX 20+, one version family) | matches v2; low-risk |
| Inversify + Express | **drop** (ADR-1) | v2 domain is Nest-agnostic ports; hand-rolled Inversify glue adds nothing; see `03` section 11 |
| TypeORM + Mongo (preferences, notifications) | **drop** | one relational store with transactional outbox is the whole point (ADR-3) |
| Kafka producer via `node-rdkafka` | drop from the request path; keep Kafka only as an optional ingress/egress adapter | native dependency, no outbox |
| RabbitMQ workers | rebuild as adapters of ports | design is flawed (NIO-005) |
| Redis (cluster) | keep only if needed for rate limiting/short caches | no required state |
| User/device registration endpoints | keep as a **recipient registry** API (contact points, devices, preferences) | needed for preference-based routing, but must be authenticated and tenant-scoped |
| Preference arrays | replace by normalised tables (`03` section 4) | |
| FCM/APNs clients | keep behind adapter port (later) | |
| Domain value objects (Email*/Sms*/User* entities + 90 passing tests) | keep and extend | the only well-tested niosys code |
| testcontainers helpers (`libs/test-utils`) | keep and use for Postgres/RabbitMQ integration tests | |
| Sentry | keep optional | |

## 3. Conflicts needing an explicit decision

| Conflict | Decision proposed | Rationale |
|---|---|---|
| gRPC (v2) vs REST (niosys) as primary API | both, generated from one contract (ADR-4) | existing v2 callers speak gRPC; ujumbe/barua-pepe are REST; browsers/ops tools prefer REST |
| NestJS (v2) vs Express/Inversify (niosys) | NestJS for deployables, framework-free domain/application libs (ADR-1) | maximises reuse of v2 modules, scheduling/transport integrations, and team familiarity; keeps the core portable |
| Prisma (v2) vs TypeORM (niosys) | Prisma for schema/migrations/queries, raw SQL for claim queries (ADR-3) | 11 production migrations already exist in Prisma format; typed client; raw SQL isolated in one module with integration tests |
| In-process SMTP/SMS vendor (v2) vs gateway services | gateways (ujumbe/barua-pepe) (ADR-5) | the platform split is the stated goal |
| bun (v2) vs yarn (niosys) | pick one package manager (recommend pnpm or npm with lockfile) | two lockfiles today (NIO-026) |
| Azure Pipelines vs GitHub Actions | GitHub Actions; Azure Pipelines is not folded in (D25) | niosys lives on GitHub; production no longer deploys from Azure Pipelines (maintainer, 2026-10-08) |
| Azure Service Bus client in v2 | drop unless required | unused path (`azure-service-bus.client.ts`), Q-NIO-06 |

## 4. v2 behaviours that are production scar tissue: do **not** port as-is

| Hazard | Why not | Replace with | Guard test |
|---|---|---|---|
| H-01 non-transactional `FOR UPDATE SKIP LOCKED`, OFFSET paging, LIFO | locks never held; skips rows; starves old messages | lease claim (row 4) | integration: N concurrent relays x M events -> each claimed exactly once, FIFO within a partition, no skipped rows |
| H-02 advisory locks + `setTimeout` release + 31-bit hash | wrong under pooling, leaks, collides | row lease / CAS | chaos: kill relay mid-send; lease expires and message is re-claimed once |
| H-03 revert-to-PENDING on bookkeeping failure | resends delivered messages | outcome persisted before ack; `UNKNOWN` when result not durable | fault injection: fail DB write after adapter success -> no second send before reconciliation |
| H-04 tick retries, 3 max, magic string, JSON counter | outage = mass terminal failure; racy counter | backoff policy + status column + atomic `attempts` | simulated 5-minute provider outage with 1k messages -> 0 terminal failures, all delivered after recovery |
| H-05 check-then-act idempotency | race window, global scope | `ON CONFLICT` + tenant scope + request hash | concurrent identical requests -> one notification |
| H-06 cron in every API pod | N pods x race; couples API scaling to workers | dedicated relay | deployment test |
| H-07 POST retry in HTTP client, no timeouts | duplicate SMS; hung sockets | no transport retry on non-idempotent calls; timeouts + circuit breaker; retry only via state machine | provider fake returns timeout after accepting -> `UNKNOWN`, no blind resend |
| H-08 no authn, plaintext gRPC, `rejectUnauthorized:false`, credentials in URL query, open `/metrics` | security | `03` section 8 | security tests; TLS config test |
| H-09 fake-success stub mode in prod client | silent drops | fake adapter only in test/dev profiles; start-up refuses stub in production | config test |
| H-10 find-or-create per request, `bytea` attachments, per-row INSERT loops | pool exhaustion (the MAX_WAIT band-aid), unbounded type creation | cached reference data, `createMany`, object storage, closed set of categories per tenant | load test: p95 ingest latency at target rate with pool size fixed |
| H-11 PII in logs, log-deletion as volume control | privacy, observability | redaction + levels + sampling | log-scan test over fixtures |
| H-12 stuck SENDING, `CONCURRENTLY` inside migration | permanent stuck rows; failed deploys | lease expiry; indexes created in separate non-transactional migration step | migration test on populated DB |
| H-13 env parsing bugs | misconfiguration at runtime | single schema | env tests (port v2 `env.utils.spec.ts` cases) |
| H-14 consumer logs payload, no poison policy | PII + loops | explicit nack/DLQ, bounded redelivery, schema validation | poison-message test |
| H-15 stub unified endpoint, unused preferences, tenant-specific hard-coding | misleading API | implement for real or omit | contract tests |
| H-16/H-17 metrics/load-test shape | cardinality, false confidence | `03` section 10, `05` | |

## 5. Production invariants to preserve (regressions at scale if broken)

These are behaviours v2 learned the hard way in production; each needs a parity or property test.

- **I-1 No duplicate delivery on the happy path under concurrency.** Multiple workers/replicas, restarts and overlapping polls must not produce two provider submissions for one delivery (v2's incident Sept 24-27). Achieved by lease + CAS, verified by concurrency tests.
- **I-2 Never send when a success is recorded.** A delivery with a `SENT/DELIVERED` outcome is terminal; any path that re-reads and finds it terminal is a no-op.
- **I-3 Idempotent ingest.** The same `(tenant, idempotency_key)` creates one notification regardless of retry timing or concurrency; the response for a replay is success with the original id (v2 behaviour: duplicate returns success, not an error).
- **I-4 At-least-once with explicit uncertainty.** If the outcome of a provider call is unknown (timeout after send, crash after send), the delivery moves to `UNKNOWN` with a reconciliation path (query provider status or accept possible duplicate by policy per channel), never silently to FAILED or PENDING.
- **I-5 Outbox atomicity.** A notification exists if and only if its outbox/deliveries exist (single transaction); an accepted `202` is a durability promise.
- **I-6 Scheduled messages are not sent early** and are not marked failed when merely not due (v2 skips without counting a retry).
- **I-7 Retries bounded, failures visible.** After `max_attempts`/`max_age` a delivery becomes `DEAD` and is visible (metric, admin list, alert); v2 created `exception_entries` for this.
- **I-8 Multiple recipients and CC/BCC semantics** (v2 migrations v8/v9: recipients table, no unique constraints on notification/user because the same user can be TO and CC; email address validation and dedupe).
- **I-9 Template version pinning**: a notification renders with the version active at creation (v2 stores `renderedContent` + template id) and re-sends never re-render with a newer version.
- **I-10 PII redaction** of emails/phones in logs and error text (v2 redaction utilities).
- **I-11 Priority and schedule fields in the contract** (HIGH/MEDIUM/LOW, `schedule`) remain accepted; priority must influence claim order (v2 stores but does not use it, see Q-NIO-05).
- **I-12 Attachment validation** (base64 correctness, PDF header, size) before accepting.
- **I-13 Transaction timeouts bounded**: no code path may hold a DB transaction across a network call to a provider.
- **I-14 Backward-compatible wire contract**: v2 proto field numbers/names and enum values stay valid so existing producers do not need coordinated releases (`03` section 2, compatibility rules).

## 6. Mapping v2 data and statuses to the target (for any cut-over or replay tooling)

| v2 | target |
|---|---|
| `notification.status` PENDING / SENDING / SENT / FAILED / READ | delivery QUEUED / DISPATCHING / SENT (or DELIVERED if receipt) / FAILED_PERMANENT or DEAD / DELIVERED+`read_at` |
| `notification_delivery_attempts.status` SUCCESS / FAILED / PENDING / DELIVERED | attempt outcome `ACCEPTED|SENT` / `FAILED_*` / in-flight / `DELIVERED` |
| `outbox_events.sent_time IS NULL AND error_message IS NULL` | outbox PENDING |
| `outbox_events.error_message IS NOT NULL AND <> 'PERMANENTLY_FAILED'` | outbox RETRY (attempts from `metadata.retryCount`) |
| `error_message = 'PERMANENTLY_FAILED'` | outbox DEAD |
| `notification_recipients.recipientType` TO/CC/BCC | `delivery_recipient.role` |
| `idempotency_key` | `(tenant_id=<default tenant>, idempotency_key)` |

Cut-over approach (see also `03` section 12 and `04`): niosys does not need v2's historical rows to function; if history must be queryable, import notifications/attempts read-only into an archive table via a one-off ETL; otherwise run v2 and niosys side by side, route by tenant/channel, and use shadow traffic (duplicate the request to niosys with a fake adapter) to compare accept/reject decisions and rendered content before switching senders.

## 7. Sequencing plan and safety net

Principle: characterise first, then port behind interfaces, then switch. Parity tests are written **against v2** as the oracle and run against niosys.

1. **Baseline (Phase 0 of `04`)**: make niosys build, lint and test in CI (NIO-010..013). No v2 work before this, otherwise no feedback loop.
2. **Characterization suite against v2 (can start in parallel, no niosys dependency)**: record request/response and DB side effects of v2 `develop` for a catalogue of scenarios using its gRPC API and a Postgres container: (a) email/SMS happy path including CC/BCC/attachments, (b) idempotent replay and conflicting replay, (c) templates by id/name with params and missing params, (d) scheduled in the future, (e) validation failures (bad phone, empty recipients, bad base64), (f) provider failure then success, (g) permanent failure after max retries, (h) duplicate-send race (two relays) as a **known-bad golden** (documents H-01..H-03), (i) priority handling. Store as JSON fixtures: input, expected response, expected rows (normalised). Use the k6 request builders (`scripts/test/load/dto.js`, `utils.js`) as the data generator.
3. **Contract first**: freeze the `03` section 2 contract (OpenAPI + proto + message schemas) with consumer-driven contract tests for ujumbe and barua-pepe adapters.
4. **Domain + persistence**: port entities/value objects/use cases and the cleaned schema; run the characterization suite in "ingest only" mode (a to e, i) against niosys, asserting equal responses and equivalent rows (modulo documented differences: tenant column, `202`).
5. **Relay + adapters with fakes**: implement lease claim, state machine, retry policy, DLQ using fake provider adapters; run (f), (g) and the concurrency/chaos suite; the known-bad golden (h) becomes a regression test that must now pass with exactly-one dispatch.
6. **Real adapters**: ujumbe and barua-pepe via REST first (they expose REST today), contract tests against their OpenAPI/pydantic schemas, then queue transport per Q-NIO-03.
7. **Preferences, routing, fallback, templates, quotas/rate limits**: new capability, tested with property-based tests on the planner (no characterization oracle exists because v2 lacks these).
8. **Load, soak, chaos**: port k6 scenarios and add delivery-side assertions; run at 2x expected peak; kill/restart relays and brokers during run; compare duplicate and loss counts to zero.
9. **Shadow and cut-over per tenant/channel**, rollback = route back to v2.

Safety nets summary: (1) golden characterization fixtures from v2, (2) DB-level invariants (CHECK constraints, unique indexes) so invariants hold even if code is wrong, (3) property tests for the state machine, (4) concurrency tests with real Postgres, (5) contract tests for both sibling services, (6) duplicate-delivery and outbox-lag alerts from day one.

## 8. Port risk ranking (highest first)

1. Delivery core replacement (rows 3, 4, 6, 7, 8): High: this is where v2 production incidents lived; mitigated by invariants I-1..I-4 and chaos tests.
2. Schema/data model migration (rows 21, 22): High because it is hard to reverse; mitigate with expand/contract migrations, rehearsal on a v2 snapshot.
3. Adapter semantics with ujumbe/barua-pepe (rows 11, 12): Medium-High: neither returns delivery results or supports idempotency keys today (cross-service dependency, Q-NIO-03/04).
4. Contract compatibility with existing v2 callers (row 1): Medium.
5. Preferences/routing (rows 15, 16): Medium: new behaviour, product decisions needed (Q-NIO-05..08).
6. Everything else: Low.
