> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# niosys: as-is design

Repository `niosys` (SanctumLabs/niosys, default branch `develop`, HEAD `973c457`). History is shallow (122 commits, first dated 2026-05-22, about half are dependabot). Reference implementation: `niosys-v2` (production). Evidence convention: `path:line`; **Verified** = read and traced (or executed), **Suspected** = smells wrong, not traced.

## 1. What niosys is today (one paragraph)

An NX monorepo (NX 16.10 runtime with `@nrwl/*` 15.x plugins) containing an Express/Inversify REST API (`apps/niosys-api`), a RabbitMQ worker app (`apps/consumer`), and shared libraries. Domain code follows a use-case style (SendEmail, SendSms, SendNotification, RegisterUser, RegisterDevice, UpdateUserPrefs...). In practice the repository is a **prototype/scaffold**: the one notification endpoint is fire-and-forget, nothing is persisted on the send path, the Kafka producer and the RabbitMQ workers are not connected to each other, SMS is unimplemented, the worker app does not compile, there is no database schema management, no authentication, no tenancy, no idempotency, and CI cannot run. niosys-v2 (NestJS, Prisma/Postgres, outbox pattern, gRPC) is the functional system.

## 2. Structure

| Path | Role | State |
|---|---|---|
| `apps/niosys-api/src` | Express app via `inversify-express-utils` (`app.ts`, `server/Server.ts`, `routes/{users,devices,notification}`, `middleware/*`) | compiles apart from 1 type error (see NIO-010); routes thin |
| `apps/consumer/src` | RabbitMQ workers (`WorkerImpl`, email/sms/pn worker + retry + dlt) | **does not compile**: 48 TS errors, stale aliases `@workers/*`, `@notification/*`, `@modules/*` (Verified, `tsc -p apps/consumer/tsconfig.app.json`) |
| `apps/*-e2e` | NX-generated e2e stubs | assert `GET /` returns `{message:'Hello API'}`, which the API does not serve (`apps/niosys-api-e2e/src/niosys-api/niosys-api.spec.ts:3-8`) |
| `shared/domain` | entities + use cases (`notifications/*`, `users/*`, `devices/*`) | the only reasonably tested code; depends on infra (`@logger`, `@di/modules`) |
| `shared/core` | entity base classes, adapter interfaces (`EmailSvc`, `ProducerSvc`, `QueueSvc`, `Worker`...) | ok |
| `shared/database` | TypeORM models for users/devices (Postgres), Mongo document repos for preferences and notifications | no migrations; spec suites partly broken |
| `shared/config` | env parsing (`lib/env/*`), Inversify container (`lib/di/container.ts`) | env mismatches (NIO-017) |
| `libs/infra` | Postgres/Mongo/Redis/Kafka/RabbitMQ/REST/FCM/APN clients, winston logger | untested, several defects |
| `libs/services` | Kafka producers, RabbitMQ queue services, `EmailService` (REST to barua-pepe), SMS/push services | `SmsService` throws "not implemented" |
| `libs/telemetry` | Sentry init | ok |
| `libs/test-utils`, `libs/utils` | fixtures, testcontainers helpers, hash/monad/guard utils | `libs/utils/.../hash.test.ts` fails to compile |
| `keys/` | **only** `README.md` + `.gitignore` (`*.json`) describing where a Firebase service-account file should be placed. No key material is committed. (Verified; `git log --all -- keys` shows no key files.) |
| `docker/`, `docker-compose.yml` | big profile-based dev stack (Cockroach, Redis cluster x6, Mongo x3, RabbitMQ x3, Kafka x3 + ZK + schema registry, Zipkin, Prometheus/Grafana, barua-pepe + workers + mailhog) | dev-only, contains default dev credentials (kind only: Redis ACL file `docker/conf/redis/users.acl`, RabbitMQ definitions) |
| `docs/` | only `docs/assets/niosys_erd.drawio` | README is three lines |

Tooling: Node `.nvmrc` 18; TypeScript ~4.9.5; jest 29 / ts-jest; ESLint 8 + prettier; husky 8 + commitlint; semantic-release config (`.releaserc`, branches `main`/`beta` although the default branch is `develop`); codecov config labelled `frontend` flag; both `yarn.lock` and `bun.lockb` committed; Dependabot weekly lockfile-only.

## 3. Layering and dependency direction

Intended: `apps -> shared/domain -> shared/core`, adapters in `libs/*`. Actual:
- Domain use cases import `@logger` (winston singleton) and Inversify decorators/`@di/modules` symbols (`shared/domain/src/lib/notifications/sendsms/SendSms.ts:1-8`), i.e. the domain depends on infrastructure and uses the container as a service locator. (Verified)
- Two alias systems coexist: `tsconfig.base.json` paths and `module-alias/register` at runtime (`apps/niosys-api/src/app.ts:5`). The consumer imports `libs/utils/src/lib/hash/hash` by repo-relative path (`apps/consumer/src/WorkerImpl.ts:8`).
- `libs/infra` Postgres client lists only four entities (`libs/infra/src/lib/database/postgres/PostgresDbClient.ts:45`) and `migrations: []` (`:46`) with `synchronize:false`, so the relational schema is never created by anything in the repo. (Verified)

## 4. Data model (as coded)

- **Postgres (TypeORM)**: `UserModel`, `PhoneModel`, `EmailModel`, `DeviceModel` only (`shared/database/src/lib/users|devices`). No tenant column, no migrations.
- **MongoDB (native driver)**: `notifications` collection (`NotificationModel`: `id, uid, email, sms?, push?, attempts, type`) and user preferences (`UserPreferenceModel`). The notification repository exists but the send path never writes to it (see flow B). Workers' DLT/retry code would have used it but does not compile.
- **Redis**: dedupe keys written without TTL (`apps/consumer/src/WorkerImpl.ts:67`).
- Preference model (`shared/domain/src/lib/entities/user/UserPreferences.ts:5-31`): per user, three arrays (`emailPreferences`, `smsPreferences`, `pushPreferences`) of `{notificationType, enabled, <address|phone|deviceToken>}`.
- Compare with v2: relational Postgres schema with notifications, recipients, delivery attempts, outbox, templates/versions, exceptions, 11 migrations (see `09-v2-to-niosys-fold-in.md`).

## 5. Main flows

### A. REST `POST /api/notifications/send` (the only notification route)
1. `apps/niosys-api/src/routes/notification/NotificationRestApi.ts:71-103` validates the body with Joi (`routes/notification/schema.ts`): `userId` required, `notificationType` optional, `channels` object required.
2. Calls `SendNotification.execute({userId, channels, notificationType})` (`shared/domain/.../sendnotification/SendNotification.ts:43`).
3. Loads user (`:46`), then preferences (`:57`; throws if the user has no preferences document, `GetUserPrefs.ts:28`).
4. For each email preference with `enabled` and matching `notificationType` it builds `SendEmailRequest` and calls `sendEmail.execute(...)` **without `await`** (`:80`). Same for SMS (`:96`) and for push (`:107`, `:113`, sending the same token through both the Android and iOS use cases).
5. `SendEmail.execute` resolves the user's primary email and `publish`es a message to the Kafka producer (`shared/domain/.../sendemail/SendEmail.ts:79`).
6. The REST handler returns `200 {message:'Notification sent'}` (`NotificationRestApi.ts:95`) regardless of whether any publish happened or succeeded.

Consequences (all Verified by reading): no notification id is returned, nothing is stored, no status exists, errors in the un-awaited promises become unhandled rejections, a missing `channels.email` with enabled email prefs throws a TypeError (`:65`), and the SMS branch always throws because it constructs `SendSmsRequest` with `sender: ''` (`:91`) which fails `isPhoneValid` (`SendSms.request.ts:17`).

### B. Publish side
`ProducerSvcImpl.publish` (`libs/services/src/lib/broker/producers/ProducerSvcImpl.ts:22-44`) calls `KafkaProducerClient.produce`, which does `producer.produce(...)` then `producer.flush(1000, () => this.disconnect())` (`libs/infra/src/lib/messaging/kafka/KafkaProducerClient.ts:54-71`). The singleton producer therefore disconnects after the first message. The "timestamp" argument is `publishedAt.getUTCDate()` (day of month, `ProducerSvcImpl.ts:36`). No key, fixed partition, no delivery-report handling, no outbox. At best at-most-once.

### C. Consume side (RabbitMQ workers, not compiling)
`WorkerImpl.consume` (`apps/consumer/src/WorkerImpl.ts:32-101`): prefetch 1; hash the whole AMQP message object; `redis.get(hash)`; if present, `return` **without ack** (`:64`) so the message stays unacked forever and, with prefetch 1, stalls the consumer; else `redis.set(hash, ...)` (no TTL) and then `process`. On success `ack`; on failure `sendToQueue(retryQueue)` but **no ack/nack of the original** (`:78-92`) and the retry message hashes identically so it would be dropped as a duplicate. Meanwhile producers write to Kafka topics (`shared/config/src/lib/env/broker/kafka.ts`) while workers read RabbitMQ queues (`.../rabbitmq.ts`): there is no path from producer to consumer anywhere in the repo.

### D. Email delivery (library only)
`libs/services/src/lib/email/EmailSvcImpl.ts:199-234` posts `{from, to:[{email,name}], subject, message, attachments}` to `EMAIL_API_URL` with HTTP Basic. The only caller is the non-compiling `EmailWorker`. barua-pepe actually exposes `POST /api/v1/baruapepe/sendmail` (HTTP Basic, returns 202 "accepted for processing") so the request shape is compatible but results are never read back. `SmsService.sendSms` throws "Method not implemented" (`libs/services/src/lib/sms/SmsSvcImpl.ts:8`).

### E. Users / devices / preferences
`POST /api/users/register`, `GET /api/users/:id`, device routes; preferences use cases exist (`UpdateUserPrefs`, `GetUserPrefs`) but are not exposed as routes (Verified: no controller imports them). Unauthenticated.

## 6. Integrations

| Integration | State |
|---|---|
| Kafka (`node-rdkafka`, native build) | producer only, broken lifecycle |
| RabbitMQ (`amqplib`) | worker app + queue services; `RabbitMqClient` returns `undefined` when disabled but callers do not handle it (`libs/infra/.../RabbitMqClient.ts:224-239`); `QueueSvcImpl` constructor dereferences a property-injected client before injection (`libs/services/src/lib/queues/QueueSvcImpl.ts:15-24`) |
| MongoDB, Redis (cluster), Postgres | clients exist; Redis defaults to a six-node localhost cluster (`shared/config/src/lib/env/redis.ts:7,12-37`) |
| FCM / APNs | clients exist (`libs/infra/src/lib/pnClient`), untested |
| barua-pepe (email) | REST client, see D |
| ujumbe (SMS) | not implemented; default URL `http:localhost:6000/api/v1/ujumbe/sendsms` (malformed scheme, wrong path; ujumbe serves `POST /api/v1/sms/`) (`shared/config/src/lib/env/services.ts:8`) |
| Sentry | optional, `enabled: process.env.SENTRY_ENABLED || false` is true for the string `"false"` (`shared/config/src/lib/env/monitoring.ts:3`) |

## 7. Configuration

Env read via ad-hoc `process.env.X || default` modules in `shared/config/src/lib/env/*`; no schema validation at start-up. `.env.example` and code disagree (examples: `DOCDB_*` vs `MONGODB_*`, `RABBITMQ_USER`/`RABBITMQ_HOST` vs `RABBITMQ_QUEUE_USER`/`RABBITMQ_QUEUE_HOST`). Defaults embed dev credentials (`niosysPassword`, `guest`). Flags such as `RABBITMQ_ENABLED=false` are strings and therefore truthy. (Verified)

## 8. Deployment and CI

- `Dockerfile`: `FROM node:14` (EOL), runs as root, copies `build/server.js` (the `tsc` build writes `build/app.js`; `package.json` `start` runs `build/app.js`), `npm install --production` from `package.json` alone (no lock file), installs pm2 globally, `ecosystem.config.js` sets `watch: true` and sends logs to `/dev/null`. Makefile references a non-existent `Dockerfile.consumer`.
- `.github/workflows`: build/tests/lint/sentry/danger use `actions/cache@v2`, `setup-node@v2`, Node 16, `::set-output`; the Build workflow still has Firebase/Bugsnag front-end env, `sourcemaps: ./build/static/js`, and the Docker workflow pushes `sanctumlabs/backend-apiapi` with Node 13 from `build/server.js`. **GitHub Actions now rejects the deprecated action versions at job start**, so every job fails before running any step (Verified from job logs of PR #1353 runs 37194975754/55/56: "automatically failed because it uses a deprecated version of `actions/cache: v2`"; the scheduled CodeQL run on develop also failed). In effect the project has no working CI.
- `tests.yml` runs only `yarn test:domain` and `yarn test:database` and uploads coverage that is never generated.
- Sync workflows mirror `main` to GitLab/Bitbucket but `main` does not exist.
- Nx runner is `@nrwl/nx-cloud` with a committed **read-write Nx Cloud access token** at `nx.json:7` (kind recorded only; rotate it).

## 9. Does anything run? (executed in an isolated scratch copy; repo untouched)

Install: `yarn install --frozen-lockfile --ignore-scripts` succeeded (122 s). Native builds skipped. Then:

| Command | Result |
|---|---|
| `yarn build` / `yarn lint` / `nx ...` | fail: runner needs the Nx Cloud bundle (blocked in sandbox; I also did not use the committed token). With the cloud runner disabled in the scratch copy: `nx test domain` fails (`Preset ../../../jest.preset.js not found`, wrong relative path from `shared/domain`); `nx lint domain` fails (`context.hasher.hashArray is not a function`, nx 16 vs `@nrwl/*` 15 mismatch) |
| `yarn test` (`jest --runInBand`) | fails immediately: `libs/shared/test-utils/jest.config.ts` not found (project path wrong) |
| `jest -c libs/utils/jest.config.ts` | 1 of 2 suites pass (8 tests); `hash.test.ts` fails TS2614 (`{ hashFn }` vs default export) |
| `jest` for `shared/domain` (preset path corrected in a temp config) | 27/30 suites pass, 90 tests pass; 3 suites fail to compile (SendSms.spec, SendSms.request.spec, Notification.spec: tests use `recipients` while code uses `recipient`: tests drifted from code). Statement coverage of loaded files 83.9%, branches 61.4% (domain only) |
| `jest` for `shared/database` (temp config) | 2/4 suites pass (30 tests); `DeviceRepositoryImpl.spec` imports missing `./DeviceDatabaseRepo`; `UserRepositoryImpl.spec` fails on `typeorm` `ObjectID` |
| `jest` for `libs/infra`, `shared/core` | fail to compile (`./restclient` missing; tsconfig extends path wrong) |
| `tsc -p apps/niosys-api/tsconfig.app.json` | 1 error: `typeorm` has no exported member `ObjectID` (locked typeorm 0.3.31) (`shared/database/src/lib/DatabaseRepository.ts:6`) |
| `tsc -p apps/consumer/tsconfig.app.json` | 48 errors |
| ESLint (root config, bypassing broken per-project configs) | 36 errors, 416 warnings; per-project `.eslintrc.json` extends `../../../.eslintrc.js` which does not exist for `shared/*`; root `lint` script targets `src/*/**` which does not exist |
| `yarn audit --groups dependencies` | 63 vulnerabilities (3 critical: `protobufjs` x2 via firebase-admin, `proxy-addr` via express; 35 high) |
| e2e | not run (needs running service; the specs would fail) |

Not run: anything needing Docker services (Postgres/Mongo/Kafka/RabbitMQ), the testcontainers integration specs, and native `node-rdkafka` build.

## 10. What is actually implemented vs stubbed or documented

| Capability | Status |
|---|---|
| REST: register/get user, devices, `POST /notifications/send` | implemented, unauthenticated, partly buggy |
| REST: `/email`, `/sms` controllers | **dead**: files exist, never imported by the server (`apps/niosys-api/src/server/Server.ts:11-14` imports `../routes/notification` twice; `routes/notification/index.ts` exports only `NotificationRestApi`) |
| Preferences storage + update use case | implemented (Mongo), no API |
| Preference-based routing | partial: filter by `enabled && notificationType`, no fallback, no default policy |
| Email send | domain publishes to Kafka; library can POST to barua-pepe; no working end-to-end path |
| SMS send | stub (`throw new Error('Method not implemented.')`) |
| Push (FCM/APNs) | clients and use cases exist, untested; sends same token to both platforms |
| Retry / DLQ | structure only (retry/dlt workers), not working |
| Idempotency, outbox, delivery status, result callbacks | **absent** |
| Multi-tenancy, rate limits, quotas, templates | **absent** (v2 has templates and an unenforced throttler) |
| Observability | winston (duplicate transports), optional Sentry; no metrics, tracing, correlation IDs |
| Health | `/health` always returns HTTP 200 (`apps/niosys-api/src/app.ts:27-29`: `.json(...)` is sent before `.status(500)`) |
| Documentation | 3-line README, ERD drawio |

## 11. Open PR review (PR #1353, dependabot `fast-uri` 3.1.7 -> 3.1.8)

Diff: 3 lines in `yarn.lock` only. `fast-uri` is a transitive dependency of `ajv` via `schema-utils` (webpack tooling) and `@commitlint/config-validator` (`yarn why fast-uri`), i.e. dev/build tooling, not on the runtime path. 3.1.8 is a security patch (GHSA-hrr3-gc8f-f4qj, host-case normalisation). **Safe to merge.** Its red checks are not caused by the change: build, tests and lint fail at job start on deprecated `actions/cache@v2`/`upload-artifact@v2`; the labeler job fails with HTTP 404 because `.github/labeler.yml` does not exist (Verified from job logs); they cannot validate or invalidate any PR until CI is repaired (NIO-012). Recommendation: merge now (maintainer action), then fix CI. I did not comment on or review the PR.
