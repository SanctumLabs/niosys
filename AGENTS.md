# AGENTS.md

## What this is

`niosys` (Notification Input/Output) is a TypeScript notification service in an Nx monorepo. An Express API
(Inversify for DI) takes a notification request for a user, looks up that user's channel preferences and
publishes one message per enabled channel (email, SMS, Android/iOS push) to Kafka topics. Users, devices and
email/phone records live in PostgreSQL (TypeORM). Preferences and notifications live in MongoDB. The worker
app that is meant to consume the messages and call the email/SMS/push providers doesn't build (see Known gaps).

## Layout

| Path | Kind | Contents |
|---|---|---|
| `apps/niosys-api` | app | Express API: `POST /api/users/register`, `GET /api/users/:id`, `POST /api/devices/register`, `GET /api/devices/:id`, `POST /api/notifications/send`, `GET /health` |
| `apps/consumer` | app | Workers for email/SMS/push queues (RabbitMQ). Doesn't compile |
| `apps/*-e2e` | app | Placeholder e2e projects |
| `shared/domain` | lib | Entities and use cases (`SendNotification`, `SendEmail`, `SendSms`, `RegisterUser`, preferences, devices) |
| `shared/core` | lib | Base entity/value-object classes and adapter interfaces (`ProducerSvc`, `Worker`, …) |
| `shared/database` | lib | TypeORM (Postgres) and MongoDB repositories and models |
| `shared/config` | lib | Env config (`shared/config/src/lib/env`) and the Inversify container (`lib/di`) |
| `libs/infra` | lib | Clients: Postgres, MongoDB, Redis, Kafka, RabbitMQ, FCM/APNs, REST, logger |
| `libs/services` | lib | Kafka producers per channel, RabbitMQ queue services, email/SMS/push services |
| `libs/utils`, `libs/telemetry`, `libs/test-utils` | lib | Helpers, telemetry, test mock factories |

Libraries are imported through the path aliases in `tsconfig.base.json` (`@domain`, `@infra`, `@di/*`, …).
They aren't buildable packages on their own.

## Setup and commands

Use Node 22 (`.nvmrc`) and yarn 1 (`yarn.lock`). `bun.lockb` isn't used by CI or any script. Nx runs
locally; Nx Cloud isn't needed.

```sh
yarn install --frozen-lockfile   # compiles node-rdkafka natively
yarn build                       # nx build niosys-api -> dist/apps/niosys-api
yarn lint                        # nx run-many -t lint (excludes consumer)
yarn test                        # nx run-many -t test (unit tests, no services needed)
yarn test:coverage               # same, writes coverage/<project>
npx nx test domain               # one project
yarn start                       # node dist/apps/niosys-api/app.js (PORT defaults to 3000)
```

### Database

PostgreSQL holds users, emails, phones and devices. The schema is created by TypeORM migrations in
`shared/database/src/migrations`, run through the data source `shared/database/src/data-source.ts` (same
`DB_*` env vars and defaults as the API):

```sh
make start-postgres              # docker compose --profile postgres up (localhost:5432, niosysdb/niosysUser)
yarn db:migrate                  # apply pending migrations
yarn db:migrate:revert           # undo the last migration
yarn db:migrate:generate shared/database/src/migrations/<Name>   # after changing an entity
```

`yarn start` serves requests without any backing services, but every DB-backed route then returns 500.
`docker-compose.yml` and the `Makefile` `start-*` targets also provide CockroachDB (not used by the API),
MongoDB, Redis, Kafka and RabbitMQ. Configuration is read from env vars (`.env` via dotenv). Defaults are in
`shared/config/src/lib/env`. Some names in `.env.example` don't match the code (#1367).

## Conventions

- Commits: Conventional Commits, enforced by `commitlint.config.js` (lower-case subject, header ≤ 100 chars).
- Branches: work branches from `develop` (the default branch) and PRs back into it. `.releaserc` releases
  from `main`/`beta`, which don't currently exist.
- Formatting: Prettier (`.prettierrc`: single quotes, trailing commas, width 100). ESLint config in
  `.eslintrc.js`.
- Specs sit next to the code (`*.spec.ts`). Mock factories are in `@testUtils`.

## Known gaps

- `apps/consumer` doesn't compile (stale aliases, missing DI bindings), so nothing consumes the Kafka
  topics. The workers were written for RabbitMQ queues while the API publishes to Kafka (#1378).
- No authentication on any endpoint (#1366). No persisted notification/delivery status, idempotency or
  retries on the send path (#1377, #1380).
- Push notifications are published to both the Android and iOS topics with the same token (#1383).
- No API creates preferences, and a user without a preferences document can't be notified. The
  preferences lookup matches the document's `identifier` against the user id, so a document is only found
  when the two are equal (#1372).
- The Dockerfile (Node 14, `build/server.js`) doesn't build the current app (#1364).
- Library `build` targets (`@nrwl/js:tsc`) fail. Only `niosys-api` is built.
- The broader plan and gap register are in `docs/architecture` and `docs/platform` (marked "Proposed").
