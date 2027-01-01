# AGENTS.md

## What this is

`niosys` (Notification Input/Output) is a TypeScript notification service in an Nx monorepo. An Express API
(Inversify for DI) takes a notification request for a user, looks up that user's channel preferences and
publishes one message per enabled channel (email, SMS, Android/iOS push) to Kafka topics. Users, devices and
email/phone records live in PostgreSQL (TypeORM). Preferences and notifications live in MongoDB. A consumer app
reads those topics and hands each message to its channel's delivery service: barua-pepe (email), ujumbe (SMS)
or Firebase Cloud Messaging (push), or a log-only stub, which is the default.

## Layout

| Path | Kind | Contents |
|---|---|---|
| `apps/niosys-api` | app | Express API: `POST /api/users/register`, `GET /api/users/:id`, `GET`/`PUT /api/users/:id/preferences`, `POST /api/devices/register`, `GET /api/devices/:id`, `POST /api/notifications/send`, `GET /health` |
| `apps/consumer` | app | Kafka consumer: reads `email-topic`, `sms-topic`, `android-pn-topic`, `iospn-topic` and delivers each message |
| `apps/*-e2e` | app | Placeholder e2e projects |
| `shared/domain` | lib | Entities and use cases (`SendNotification`, `SendEmail`, `SendSms`, `RegisterUser`, preferences, devices) |
| `shared/core` | lib | Base entity/value-object classes and adapter interfaces (`ProducerSvc`, `Worker`, …) |
| `shared/database` | lib | TypeORM (Postgres) and MongoDB repositories and models |
| `shared/config` | lib | Env config (`shared/config/src/lib/env`) and the Inversify container (`lib/di`) |
| `libs/infra` | lib | Clients: Postgres, MongoDB, Redis, Kafka, RabbitMQ, FCM/APNs, REST, logger |
| `libs/services` | lib | Kafka producers per channel and the topic message types (`broker/messages.ts`), email/SMS/push delivery services, unused RabbitMQ queue services |
| `libs/utils`, `libs/telemetry`, `libs/test-utils` | lib | Helpers, telemetry, test mock factories |

Libraries are imported through the path aliases in `tsconfig.base.json` (`@domain`, `@infra`, `@di/*`, …).
They aren't buildable packages on their own.

## Setup and commands

Use Node 22 (`.nvmrc`) and yarn 1 (`yarn.lock`). `bun.lockb` isn't used by CI or any script. Nx runs
locally; Nx Cloud isn't needed.

```sh
yarn install --frozen-lockfile   # compiles node-rdkafka natively
yarn build                       # API and consumer -> dist/apps/niosys-api, dist/apps/consumer
yarn lint                        # nx run-many -t lint
yarn test                        # nx run-many -t test (unit tests, no services needed)
yarn test:coverage               # same, writes coverage/<project>
npx nx test domain               # one project
yarn start                       # node dist/apps/niosys-api/app.js (PORT defaults to 3000)
yarn start:workers               # node dist/apps/consumer/index.js
```

### Consumer and delivery

The consumer (consumer group `KAFKA_CONSUMER_GROUP_ID`, default `niosys-consumer`) handles one message at a
time and commits its offset only after it was handled. A message that can't be parsed, lacks a required
field (email: `to.email`, `subject`, `message`; SMS: `recipient`, `message`; push: `token`, `title`,
`message`) or can't be delivered is published to the topic's dead-letter topic (for example `email-dead-letter-topic`), and committed only once the
broker has acknowledged that write. There are no retries. A new consumer group starts from the earliest offset
(`KAFKA_CONSUMER_TOPIC_OFFSET_RESET`), so messages published before the consumer first runs are still handled. Each channel's delivery is set separately and defaults to `log`, which logs the message
instead of calling a provider:

| Variable | `log` (default) | `provider` |
|---|---|---|
| `EMAIL_DELIVERY` | logs recipient and subject | `POST` to barua-pepe at `EMAIL_API_URL` (basic auth `EMAIL_API_USER`/`EMAIL_API_PASSWORD`) |
| `SMS_DELIVERY` | logs recipient | `POST` to ujumbe at `SMS_API_URL` (basic auth `SMS_API_USER`/`SMS_API_PASSWORD`) |
| `PUSH_DELIVERY` | logs device token and title | Firebase Cloud Messaging for both Android and iOS topics (`FCM_PROJECT_ID`, Google application default credentials) |

Kafka is reached at `KAFKA_BOOTSTRAP_SERVERS` (default `localhost:9092`; a `host:port` list, no scheme).

### Preferences

A notification goes only to channels where the user has an enabled preference for its `notificationType`.
Set them with `PUT /api/users/:id/preferences`, for example:

```json
{
  "email": [{ "email": "ada@example.com", "notificationType": "ALERT", "enabled": true }],
  "sms": [{ "phoneNumber": "+254712345678", "notificationType": "ALERT", "enabled": true }],
  "push": [{ "deviceToken": "tok-123", "notificationType": "ALERT", "enabled": true }]
}
```

Each email, phone number and device token must already belong to the user and may appear once per channel
(a repeat is rejected with 400). The request replaces all of the user's preferences: a channel left out is
cleared. They are stored in MongoDB (`user_preferences`, one document per user, keyed by `uid`). The API
creates the collection's unique `uid_unique` index before its first preferences write (creating it fails if
duplicate `uid`s already exist), and first-time writes upsert on `uid`. There are no defaults: a user without preferences gets
`{"sent": false}` from the send endpoint.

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

- Delivery is at-least-once with no retries: a failed message goes straight to its dead-letter topic, and
  nothing replays dead-letter topics or records delivery status (#1380).
- The API reports success once messages are queued in its Kafka producer, without waiting for the broker to
  confirm them (#1379, #1381).
- No authentication on any endpoint (#1366). No persisted notification/delivery status, idempotency or
  retries on the send path (#1377, #1380).
- Push notifications are published to both the Android and iOS topics with the same token (#1383).
- Preferences are stored keyed by address, phone number and device token, so each can have one
  `notificationType` at a time.
- The Dockerfile (Node 14, `build/server.js`) doesn't build the current app (#1364).
- Library `build` targets (`@nrwl/js:tsc`) fail. Only `niosys-api` is built.
- The broader plan and gap register are in `docs/architecture` and `docs/platform` (marked "Proposed").
