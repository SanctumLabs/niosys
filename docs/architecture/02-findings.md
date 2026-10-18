> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# niosys: gap register

Severity: P0 data-loss / security-critical / outage; P1 serious; P2 important; P3 minor. **V** = Verified (read and traced, or executed), **S** = Suspected. Issue column is filled in after filing (see `07-issues-filed.md`). Findings about niosys-v2 behaviour that must not be ported are in `08-v2-branch-analysis.md` and `09-v2-to-niosys-fold-in.md` (hazard IDs `H-nn`).

Secrets rule: committed credentials are recorded by location and kind only.

## Summary table

| ID | Sev | Category | Title | Evidence | V/S | Issue |
|---|---|---|---|---|---|---|
| NIO-001 | P0 | security | No authentication or authorization on any endpoint | `apps/niosys-api/src/server/Server.ts:17-30`; `shared/config/src/lib/env/auth.ts` (only `corsUrl`); `jsonwebtoken` unused | V | #1366 |
| NIO-002 | P0 | reliability | Send path is fire-and-forget, persists nothing, and always reports success | `shared/domain/.../sendnotification/SendNotification.ts:80,96,107,113`; `routes/notification/NotificationRestApi.ts:93-95` | V | #1377, #1380 |
| NIO-003 | P0 | reliability | Kafka producer disconnects after first message, wrong timestamp, no delivery confirmation, no outbox | `libs/infra/.../KafkaProducerClient.ts:54-71`; `libs/services/.../ProducerSvcImpl.ts:22-44` | V | #1379, #1381 |
| NIO-004 | P1 | reliability | Producers write Kafka, workers read RabbitMQ; consumer app does not compile | `shared/config/src/lib/env/broker/{kafka,rabbitmq}.ts`; `tsc -p apps/consumer/tsconfig.app.json` (48 errors); `apps/consumer/project.json` wrong paths | V | #1378, #1386 |
| NIO-005 | P1 | reliability | Worker dedupe/ack/retry logic loses or wedges messages | `apps/consumer/src/WorkerImpl.ts:56-92` | V | #1378, #1380, #1382 |
| NIO-006 | P1 | bug | SMS channel unimplemented/unreachable; push sent to both platforms | `libs/services/.../SmsSvcImpl.ts:8`; `SendNotification.ts:91`; `SendSms.request.ts:17`; `SendNotification.ts:107-117` | V | #1383 |
| NIO-007 | P1 | bug | Preference handling: hard failures, crash on absent channel, no routing or fallback | `GetUserPrefs.ts:28`; `SendNotification.ts:63-65`; `entities/user/UserPreferences.ts:5-31` | V | #1372, #1385 |
| NIO-008 | P1 | feature | No idempotency, tenancy, rate limiting, quotas or delivery status model | no matches for `idempot|tenant|rate` in `apps shared libs` | V | #1377, #1370, #1373 |
| NIO-009 | P1 | tech-debt | No schema or migrations; three datastores and two brokers for a service with no durable state | `libs/infra/.../PostgresDbClient.ts:45-47`; `docker-compose.yml` profiles | V | #1369 |
| NIO-010 | P1 | bug | Application build fails against locked typeorm | `shared/database/src/lib/DatabaseRepository.ts:6` (`ObjectID`); locked `typeorm@0.3.31` | V | #1361 |
| NIO-011 | P1 | testing | `yarn test`, `nx test`, `nx lint`, `yarn lint`, `yarn build` all fail as shipped | `shared/*/jest.config.ts` preset paths; `libs/test-utils/project.json`; `package.json:21-22`; per-project `.eslintrc.json` | V | #1361 |
| NIO-012 | P1 | tech-debt | CI cannot run: deprecated Actions, copy-pasted front-end workflows, missing labeler config | `.github/workflows/*`; job logs of PR #1353 | V | #1360 |
| NIO-013 | P1 | security | Dockerfile is unbuildable and unsafe (node:14, root, wrong artefact, no lockfile, pm2 watch) | `Dockerfile:1,7,11`; `ecosystem.config.js:6,10-13` | V | #1364 |
| NIO-014 | P2 (was P1; repository never public, D3) | security | Nx Cloud read-write access token committed; dev default credentials baked into config | `nx.json:7`; `shared/config/src/lib/env/{db,redis,rabbitmq}.ts`; `docker/conf/redis/users.acl` | V | #1362 |
| NIO-015 | P1 | security | Vulnerable and end-of-life dependencies | `yarn audit` (63 prod advisories, 3 critical); Node 14 image, TS 4.9, express 4/helmet 5/jsonwebtoken 8 | V | #1363 |
| NIO-016 | P2 | reliability | Health always 200, no readiness, serve-before-connect, crashing connect handlers, no graceful shutdown | `apps/niosys-api/src/app.ts:25-55` | V | #1368 |
| NIO-017 | P2 | tech-debt | Config: env names disagree with `.env.example`, string-truthy flags, malformed defaults, no start-up validation | `shared/config/src/lib/env/*`, `.env.example` | V | #1367 |
| NIO-018 | P2 | bug | REST handlers continue after validation failure, leak errors, dead controllers | `routes/users/UserRestApi.ts:41`; `routes/notification/email/EmailRestApi.ts:25`; `NotificationRestApi.ts:49`; `server/Server.ts:11-14` | V | #1375 |
| NIO-019 | P2 | security | Logging duplicates every line, logs whole messages (PII), no redaction or correlation id | `libs/infra/.../Logger.ts:8-22`; `WorkerImpl.ts:50,74`; `ProducerSvcImpl.ts:23` | V | #1376 |
| NIO-020 | P2 | reliability | Redis client: no TTL, forced cluster mode, credentials commented out | `RedisClient.ts:46-63`; `env/redis.ts:7` | V | #1381 |
| NIO-021 | P2 | tech-debt | Contract mismatch with barua-pepe and ujumbe (URLs, 202 vs sent, no idempotency, no result path) | `env/services.ts:3,8`; `EmailSvcImpl.ts:199-234`; barua-pepe `app/api/mailer/routes.py`; ujumbe `app/api/sms/routes.py` | V | #1370, #1383, #1384 |
| NIO-022 | P2 | reliability | Outbound REST client has no timeout, retry, circuit breaker, or auth abstraction | `libs/infra/.../RestClient.ts:9` | V | #1383 |
| NIO-023 | P2 | tech-debt | Domain depends on infrastructure and the DI container (service locator); dual alias systems; dead code | `SendSms.ts:1-8`; `app.ts:5`; `QueueSvcImpl.ts:15-24` | V | #1365, #1381 |
| NIO-024 | P2 | security | Attachments as inline base64 with 10 MB body limit, no size/type/count validation | `middleware/body.ts:3-9`; `email/schema.ts:5-15` | V | #1375, #1389 |
| NIO-025 | P2 | docs | No usable documentation (3-line README, ERD only) | `README.md`, `docs/` | V | #1365 |
| NIO-026 | P3 | tech-debt | Repository hygiene: release/mirror config targets non-existent `main`, husky hooks call missing scripts, lockfile duplication, `.dockerignore` is a gitignore copy | `.releaserc`, `.husky/*`, `bun.lockb`+`yarn.lock` | V | #1365 |
| NIO-027 | P2 | feature | No metrics, tracing, correlation ids or SLO signals | no matches for `prom|opentelemetry|correlation` | V | #1387 |
| NIO-028 | P3 | testing | Test quality: placeholder test, specs drifted from code, e2e stubs assert a route that does not exist, no coverage upload | `SendNotification.spec.ts:10-12`; `SendSms*.spec.ts`; `niosys-api.spec.ts:3-8` | V | #1361, #1371 |
| NIO-029 | P3 | bug | `NotificationRepoImpl` update/delete pass an entity-id object as the Mongo filter; `findById` throws instead of returning null | `NotificationRepoImpl.ts:37,98`; `:43` | V (read) | #1361, #1369 |

## Detail

### NIO-001 (P0) No authentication or authorization
`Server.ts` mounts body parsers, CORS (origin from `CORS_URL`), a response-header middleware and Sentry only. No route has a guard. `POST /api/notifications/send` triggers outbound messages to any known `userId`; `POST /api/users/register` creates users and `GET /api/users/:id` discloses PII. `jsonwebtoken` is a dependency but is never imported (`grep -rn jsonwebtoken apps shared libs` is empty). **Impact**: anyone who can reach the service can send notifications to users and enumerate them. **Recommendation**: service-to-service auth (mTLS or OAuth2 client credentials/signed JWT with per-tenant scopes, API keys as fallback), deny by default middleware, authz on every route; see `03-target-design.md` section 8.

### NIO-002 (P0) Send path is fire-and-forget and non-durable
`SendNotification.execute` calls `sendEmail.execute(...)`, `sendSms.execute(...)` and the push use cases without `await` inside `forEach` callbacks; rejected promises are unhandled. Nothing writes a notification record, and the API replies `200 Notification sent`. There is no way to ask "what happened to request X". **Impact**: silent loss, impossible reconciliation, and false success to callers. **Recommendation**: accept-then-persist-then-ack: create notification + deliveries + outbox row in one DB transaction and return `202` with a notification id; asynchronous dispatch from the outbox (`03` sections 3-5).

### NIO-003 (P0) Kafka producer lifecycle and semantics
`produce()` is immediately followed by `flush(1000, () => this.disconnect())`, disconnecting the shared producer after the first message; later publishes either throw or are buffered and dropped. The "timestamp" passed is `getUTCDate()` (1..31). No message key (ordering), fixed partition, `produce` is not awaited for a delivery report, and success is returned before the broker acknowledges. **Impact**: message loss after the first request per process. **Recommendation**: do not publish to a broker inside the request path; use the transactional outbox and an idempotent producer (acks=all, enable.idempotence) with delivery-report handling; keep one long-lived producer.

### NIO-004 (P1) No path from producer to consumer; consumer app does not build
Producers target Kafka topics (`email-topic`, `sms-topic`), workers consume RabbitMQ queues (`email-queue`...). No Kafka consumer is instantiated anywhere. The consumer app imports aliases that no longer exist (`@workers/*`, `@notification/*`, `@modules/*`, `@core/domain/*`), references undefined types (`EmailNotificationMessage`), `apps/consumer/project.json` points `main` at `consumer/src/main.ts` (real entry: `apps/consumer/src/index.ts`), and the DI container has no `EmailWorker` etc. bindings. **Impact**: the broker ingestion/dispatch half of the product does not exist. **Recommendation**: decide transport behind a port (ADR-2 in `03`), delete the unused one, rebuild workers on the outbox/inbox design.

### NIO-005 (P1) Worker dedupe and ack/retry semantics
(1) The dedupe key is `object-hash` of the whole AMQP message (including `fields.deliveryTag`/`redelivered`), so it does not identify a business message. (2) The key is written before processing, so a crash or failure between `set` and completion makes redelivery look like a duplicate. (3) Duplicate branch returns without ack/nack (`:64`), leaving the message unacked; with `prefetch(1)` the consumer stalls. (4) Failure branch republishes to the retry queue but never acks/nacks the original, which is redelivered on channel loss, producing duplicates; the republished copy carries the same content and is deduped away. (5) Redis keys have no TTL. **Recommendation**: inbox table with `(consumer, message_id)` unique constraint written in the same transaction as the effect; explicit ack after commit, nack-to-DLX with attempt headers; retry via delayed queues/TTL, not republish-and-forget.

### NIO-006 (P1) SMS and push
`SmsService.sendSms` throws; `SmsWorker.process` is commented out; `SendSmsRequest` demands a valid `sender` but `SendNotification` passes `''`, so any enabled SMS preference makes the whole `execute` throw synchronously (after email promises were already fired). Push sends one token to both `sendAndroidPn` and `sendIosPn`.

### NIO-007 (P1) Preferences and routing
`GetUserPrefs` throws `USER_PREFERENCES_NOT_FOUND` when a user has no preference document, failing the whole notification (no default policy). `SendNotification` destructures `emailChannel` inside the email-preference loop (TypeError if the caller sent only SMS), requires an exact `notificationType` string match, iterates every address preference (one email per enabled address), and has no notion of channel order, fallback, quiet hours, mandatory/transactional categories or locale. See target in `03` section 4.

### NIO-008 (P1) Missing platform primitives
No idempotency key, no tenant/client identity, no rate limits or quotas, no notification/delivery status model, no API to query status. v2 has the idempotency key and delivery attempts but also no tenancy and an unenforced throttler (see `09`).

### NIO-009 (P1) Persistence
Postgres entities are registered for users/devices only, `migrations: []`, `synchronize:false`: nothing creates the schema. Preferences and notifications live in Mongo. Compose provisions Cockroach, Mongo (3), Redis cluster (6), RabbitMQ (3) and Kafka (3). Target: one Postgres with versioned migrations (v2's schema is the starting point), Redis only for rate limiting/short-lived caches if at all.

### NIO-010 (P1) Build break
`DatabaseRepository.ts` imports `ObjectID` from `typeorm`; the lockfile resolves 0.3.31 which exports `ObjectId`. `tsc -p apps/niosys-api/tsconfig.app.json` reports this single error; `shared/database` specs also fail on it. Quick fix once the persistence decision is made (or remove the unused union member).

### NIO-011 (P1) Tooling
- Jest `preset` paths are wrong in `shared/domain`, `shared/core`, `libs/infra`, `shared/database` (e.g. `'../../../jest.preset.js'` from `shared/domain`).
- Root `jest.config.ts` uses `getJestProjects()` which includes `libs/shared/test-utils` (nonexistent); `yarn test` aborts.
- `package.json:21-22` lint scripts glob `src/*/**` (no such directory); `nx lint` fails with `context.hasher.hashArray is not a function` (nx 16.10 runtime with `@nrwl/*` 15.9 plugins); per-project `.eslintrc.json` extend `../../../.eslintrc.js`, a path that is wrong for `shared/*`.
- Root lint run bypassing config: 36 errors / 416 warnings.
- `apps/consumer/project.json` paths wrong, `nx.json` requires the Nx Cloud bundle (not available offline).

### NIO-012 (P1) CI
All jobs using `actions/cache@v2` or `upload-artifact@v2` are failed by GitHub at start. Other issues: Node 13/16, `::set-output`, `labeler@v2` with no `.github/labeler.yml` (404), Build workflow still carries front-end env and `build/static/js`, Docker workflow publishes `backend-apiapi` from `build/server.js`, `lint.yml` posts Hadolint output on `pull_request` but triggers only on `push`, `slack.yml` lists workflow names that do not exist ("Test", "Release", "Docker"), codecov flagged `frontend` with `threshold: 10%`. `dangerci.yml` runs `danger/danger-js@9.1.8` as an action with no dangerfile in this repo (S).

### NIO-013 (P1) Container
See `01` section 8. Nothing builds a runnable image; no `HEALTHCHECK`, no non-root user, no lockfile install, `pm2 watch:true` in production restarts on file change, logs routed to `/dev/null`.

### NIO-014 (P1) Committed credentials
`nx.json:7` contains an Nx Cloud access token with read-write permission (value not reproduced). Config defaults embed dev credentials (`DB_PASSWORD`, `REDIS_PASSWORD`, `RABBITMQ_*`: `shared/config/src/lib/env/*.ts`) and `docker/conf/redis/users.acl`, `docker/conf/rabbitmq/definitions.json` contain default dev accounts. `keys/` itself is clean. **Recommendation**: rotate the Nx token, remove from VCS history policy, use `NX_CLOUD_ACCESS_TOKEN` from CI secrets, fail start-up if production env uses defaults.

### NIO-015 (P1) Dependencies
`yarn audit --groups dependencies`: 63 advisories (2 low, 23 moderate, 35 high, 3 critical). Critical: `protobufjs` prototype pollution and arbitrary code execution (via `firebase-admin > @google-cloud/firestore > google-gax`), `proxy-addr` IP spoofing (via `express`). EOL/old: Node 14 image, TypeScript 4.9, `helmet` 5, `jsonwebtoken` 8, `@hapi/joi` 17 (deprecated), `nx` 16 with `@nrwl` 15, `node-rdkafka` (native build). Dependabot is configured `lockfile-only`, which cannot raise ranges.

### NIO-016 (P2) Runtime lifecycle
`/health` calls `response.json(...)` and then `.status(500)`, so the status is always 200; no readiness vs liveness; the server listens before DB/Redis/Mongo/Kafka are connected; the `.catch` handlers `throw` (unhandled rejection); `kafkaProducerClient.connect()` result is ignored; no SIGTERM handling, no draining of in-flight work.

### NIO-017 (P2) Configuration
Examples: `.env.example` has `DOCDB_*`, code reads `MONGODB_*`; `.env.example` `RABBITMQ_USER/HOST`, code `RABBITMQ_QUEUE_USER/HOST`; `RABBITMQ_ENABLED=false`/`SENTRY_ENABLED=false` evaluate truthy (`|| false` on a string); default service URLs `http:localhost:5000/...` (missing `//`); `REDIS_USE_CLUSTER || true` is always true. Parse once with a schema (zod/envalid), fail fast, never default secrets in production.

### NIO-018 (P2) REST handlers
`UserRestApi.registerUser` calls `this.badRequest(...)` without `return` and then continues with an invalid payload; `EmailRestApi` returns after `badRequest` but never sends the response (request hangs) and, like `SmsRestApi`, is not registered; `res.status(500).json({ error })` returns raw error objects; the Sentry error handler is registered before the routes (`middleware/monitoring/sentry.ts:37-39`), so it never sees route errors (S).

### NIO-019 (P2) Logging
Three Console transports at levels `warn|error|info` print most lines two or three times (`Logger.ts:8-22`); messages are logged whole (`JSON.stringify(message)` in `WorkerImpl.ts:50,74`, `${message}` in `ProducerSvcImpl.ts:23`) including recipient and content; no request id/correlation id; no redaction. v2 later "reduced logging" by deleting statements: the lesson is levels, structure and redaction, not removal.

### NIO-020 (P2) Redis
`set` without TTL; `createCluster` over six localhost nodes whenever `REDIS_USE_CLUSTER` is set (always); standalone client has `username/password` commented with "FIXME: not working"; constructor starts an un-awaited `connect()`.

### NIO-021 (P2) Contract mismatches with the sibling services
| Aspect | niosys today | barua-pepe | ujumbe |
|---|---|---|---|
| URL | `EMAIL_API_URL` default `http:localhost:5000/api/v1/baruapepe/sendmail` (bad scheme) | `POST /api/v1/baruapepe/sendmail` | `POST /api/v1/sms/` ; niosys default `.../api/v1/ujumbe/sendsms` is wrong |
| Auth | HTTP Basic, defaults `barua-pepe-user/...` | HTTP Basic (`get_current_auth`) | none found on the SMS router |
| Success semantics | treats any 2xx as "sent" | `202` "accepted for processing"; "dispatch is not delivery" (CONTEXT.md) | `200 "Sms sent out successfully"` after submit |
| Idempotency key | none | none | none |
| Result path | none | no callback/event found | domain events exist internally (`SmsReceived/Submitted/Sent` protobufs) but no outbound contract |
| Payload | one recipient, no cc/bcc | `from,to[],cc[],bcc[],subject,message,attachments[]` | `sender?,recipient,message` |
Details and target contracts in `03` sections 6-7; other agents own the sibling analyses.

### NIO-022 (P2) Outbound HTTP
`axios.create({responseType:'json'})`: no timeout (a hung provider holds the request forever), no retry/backoff, no circuit breaker, bodies/URLs logged elsewhere. v2's `RestClient.request` adds retry on 5xx/429/network but retries non-idempotent POSTs with no timeout (see `H-07`).

### NIO-023 (P2) Layering and dead code
Use cases import the winston singleton and Inversify symbols; the container is a global; `QueueSvcImpl` calls `this.rabbitMqClient.channel()` in its constructor while the client is property-injected (undefined at that time, S); tsconfig paths and `module-alias` both used; both `yarn.lock` and `bun.lockb`.

### NIO-024 (P2) Input handling
Global 10 MB JSON limit, attachments as base64 strings, Joi schema requires only `filename` and `content`, no max count/size/type allow-list, no `stripUnknown`, no length caps on subject/message. v2 added base64/PDF-header validation (`libs/infra/src/lib/clients/mail/utils.ts`) which should be ported, but v2 also stores attachment bytes in Postgres `bytea` (see `H-10`).

### NIO-025 (P2) Documentation
README is three lines; no architecture, runbook, API reference or contribution guide; `docs/` contains an ERD file. v2 has `docs/architecture*.md`, `database-schema.md`, a proto and API docs that can seed niosys docs.

### NIO-026 (P3) Hygiene
`.releaserc` branches `main`/`beta`; sync workflows trigger on `main`; `.husky/pre-commit` runs `npm run pre-commit` (script missing), `pre-push` runs `npm test` (broken); Makefile targets reference missing scripts (`test:cover`, `scan:licenses`, `Dockerfile.consumer`); `.dockerignore` and `.npmignore` are copies of unrelated templates; `.gitlab/` templates; two lockfiles.

### NIO-027 (P2) Observability
No metrics endpoint, no OpenTelemetry, no correlation id propagation; Zipkin/Prometheus/Grafana exist only in compose with Java-oriented dashboards (`jvm-micrometer`, `kafka-*`). v2 adds Prometheus counters/histograms on the queue branch (see `08`).

### NIO-028 (P3) Test quality
`SendNotification.spec.ts` contains one `expect(true).toBe(true)` over a large commented-out block; `SendSms*.spec.ts` and `Notification.spec.ts` do not compile; e2e specs assert `GET /` returns `Hello API`; no integration or contract tests run in CI; coverage upload step has no input.

### NIO-029 (P3) Mongo repository bugs
`NotificationRepoImpl.update` uses `{ id }` where `id` is a `UniqueEntityId` instance (`:37`, also `delete`, `:98`) as the filter; `findById` throws `Notification not found` instead of returning `null` (`:43`), contradicting the `Promise<Notification | null>` contract. (Moot if Mongo is dropped, ADR-3.)

## Cross-reference to existing GitHub issues
`SanctumLabs/niosys` has exactly one issue ever (#218 "Registration of Users", closed) and one open PR (#1353). No duplicates to reference.
