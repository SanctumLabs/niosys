> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.
>
> **Update 2026-10-07 (D8 to D11).** A new first step precedes Phase 0: **Phase 0a, epic #1396, target 2026-10-31**: import niosys-v2 `develop` as the baseline (the prototype is replaced; nothing uses it), port the pipeline, freeze and archive v2, add a release gate (nothing ships until the lock is built), reproduce the duplicate race. Phases 0 to 3 then apply to the baseline: #1361 and #1369 shrink, #1378 (broker ingress) is off the critical path because v2 callers use the API. **Update 2026-10-08 (D14 to D19):** the 2026-12-31 milestone means shadow traffic can be handled; with one engineer (D17) the scope is niosys alone (`../platform/16-roadmap.md` section 0.2), so Phases 4 and 5 are 2027 work. No hotfix path for v2 (D15). GitHub Actions is the pipeline platform with GitLab and Bitbucket mirrors that run the whole suite, GitLab also packaging (D16, D21; #1403, #1404). Shadow traffic arrives by load-balancer mirroring of v2 requests (D20). The adapters are separately packaged libraries (D19, D22, #1402).

# niosys: phased cleanup and fold-in plan

Sizes: S <= 3 days, M <= 2 weeks, L > 2 weeks, for one engineer. Risk: L/M/H. Each phase maps to one GitHub Epic (numbers in `07-issues-filed.md`). Finding IDs refer to `02-findings.md`; ADRs to `03-target-design.md` section 12. Immediate non-phase action: merge PR #1353 (safe, see `01` section 11) at the maintainer's discretion.

Critical path: P0 -> (P1 foundations in parallel with P2 contract/schema) -> P3 delivery core -> P4 channels/preferences -> P5 tenancy limits/observability/cut-over.

## Phase 0: Stabilise the repository (size M, risk L)
Goal: a green, trustworthy build/test/lint/CI loop and removal of immediate security exposure. No behaviour change.
| Item | Findings | Size | Depends |
|---|---|---|---|
| 0.1 Repair GitHub Actions (pinned current actions, Node 20/22, cache via setup-node, labeler config, remove front-end leftovers, working tests/lint/build/audit jobs, concurrency) | NIO-012 | M | none |
| 0.2 Make `build`, `test`, `lint` work (jest presets, test-utils project, `ObjectID`, ESLint config chain, Nx version alignment, no Nx Cloud requirement offline) and delete/repair non-compiling specs and the consumer app build target | NIO-010, NIO-011, NIO-028 | M | none |
| 0.3 Rotate committed Nx Cloud token; remove default credentials from config defaults and compose-adjacent files | NIO-014 | S | none (do first) |
| 0.4 Upgrade runtime/dependencies; fix critical/high advisories; Dependabot version updates; audit gate | NIO-015 | M | 0.1, 0.2 |
| 0.5 Rebuild Dockerfile (multi-stage, non-root, lockfile, healthcheck) and slim compose profiles | NIO-013 | M | 0.2 |
| 0.6 Hygiene: release/mirror config, husky hooks, single lockfile, `.dockerignore`, README and contribution docs | NIO-026, NIO-025 | S | 0.2 |
Exit criteria: CI green on develop for lint, unit tests, build, image build, audit (no critical/high in production dependencies); Nx token rotated; one lockfile; Docker image runs `node dist/...` as non-root; PR #1353 merged.

## Phase 1: Security and platform foundations (size M, risk M)
Goal: nothing is exposed unauthenticated, configuration is validated, services can be operated.
| Item | Findings | Size | Depends |
|---|---|---|---|
| 1.1 AuthN/AuthZ on every endpoint, tenant context in requests (ADR-8) | NIO-001 | M | 0.2 |
| 1.2 Schema-validated config, fail-fast, no insecure defaults in production | NIO-017, NIO-014 | S | 0.2 |
| 1.3 `/livez` `/readyz` on management port, graceful shutdown, connect-before-listen | NIO-016 | S | 1.2 |
| 1.4 REST error handling, remove dead controllers, request validation and body limits | NIO-018, NIO-024 | S | 0.2 |
| 1.5 Structured logging (single transport), redaction, correlation id middleware | NIO-019 | S | 1.2 |
Exit criteria: authenticated-only integration tests (401/403 matrix); readiness fails when DB is down; start-up fails with default secrets in production; log-scan test shows no recipient addresses/phones/bodies at info.

## Phase 2: Contract, persistence and durable ingest (size L, risk H)
Goal: accepted request == durable record, replayable idempotently; contract frozen and tested; v2 behaviour captured.
| Item | Findings | Size | Depends |
|---|---|---|---|
| 2.1 PostgreSQL schema + migrations (from v2 baseline, tenant-aware), remove Mongo/TypeORM, repository layer with tenant enforcement (ADR-3) | NIO-009, NIO-029 | L | 0.2, ADR-1, ADR-3 |
| 2.2 Durable accept path: one transaction for notification + deliveries + outbox, `ON CONFLICT` idempotency with request hash, `202`, status API | NIO-002, NIO-008 | L | 2.1, 1.1 |
| 2.3 Platform contract: OpenAPI + proto (v2-compatible) + broker message schema + error taxonomy + contract tests | NIO-008, NIO-021 | M | ADR-4 |
| 2.4 Broker ingress with inbox dedupe, explicit ack/nack/DLQ, remove broken workers | NIO-004, NIO-005 | M | 2.2, 2.3 |
| 2.5 v2 characterization suite (golden fixtures from v2 `develop`) and ingest parity run | NIO-028 | M | none (parallel from Phase 0) |
Exit criteria: duplicate submissions create one notification under 50-way concurrency; `GET /v1/notifications/{id}` returns state; ingest parity suite green except documented diffs; migrations run in CI on empty and populated DBs; poison message test passes.

## Phase 3: Outbox relay and delivery core (size L, risk H)
Goal: exactly-one dispatch attempt per delivery under concurrency and crashes; bounded retries with backoff; visible DLQ.
| Item | Findings | Size | Depends |
|---|---|---|---|
| 3.1 Outbox relay with lease-based claiming, fair scheduling, LISTEN/NOTIFY wake-ups, dedicated deployable | NIO-003 (+H-01/H-02) | L | 2.2 |
| 3.2 Delivery state machine, attempts, retry/backoff/jitter, `UNKNOWN`/reconcile hooks, DEAD + replay API | NIO-002, NIO-005 | L | 3.1 |
| 3.3 Remove Kafka producer from request path, delete queue services, drop/replace Redis client | NIO-003, NIO-020 | S | 2.2 |
| 3.4 Concurrency and chaos tests proving invariants I-1..I-5 | NIO-005 | M | 3.1, 3.2 |
Exit criteria: 10 relays x 100k events: each dispatched exactly once, none skipped, FIFO within partition; kill -9 mid-send recovers; 5-minute fake-provider outage produces zero terminal failures; `niosys_duplicate_dispatch_detected_total` = 0 in soak.

## Phase 4: Channels, preferences and routing (size L, risk M)
Goal: SMS via ujumbe, email via barua-pepe, results back, preferences respected, fallback working.
| Item | Findings | Size | Depends |
|---|---|---|---|
| 4.1 Channel adapter port; REST adapters for ujumbe and barua-pepe; fake adapter; timeouts/breaker/limits; consumer-driven contract tests | NIO-006, NIO-021, NIO-022 | L | 3.1, sibling contract M-1..M-7 |
| 4.2 Delivery results ingestion (webhook + queue), idempotent receipts, reconciliation job | NIO-021 | M | 4.1 |
| 4.3 Recipient preferences, contact points, consent audit, suppression, quiet hours + API | NIO-007 | L | 2.1, 1.1 |
| 4.4 Routing and fallback planner (single/fallback/fanout), timers via relay | NIO-007 | M | 4.1, 4.3 |
| 4.5 Queue transport channel adapter (AMQP first) selectable by config | NIO-004 | M | 4.1, Q-NIO-03 |
Exit criteria: end-to-end test in compose with real ujumbe and barua-pepe (or their faked contracts) from submit to `DELIVERED` receipt; preference/suppression property tests; fallback only on terminal failure by default; adapter selection by config proven for rest and queue.

## Phase 5: Tenancy limits, templating, observability, hardening and cut-over (size L, risk M)
| Item | Findings | Size | Depends |
|---|---|---|---|
| 5.1 Per-tenant rate limits and quotas | NIO-008 | M | 1.1, 3.1 |
| 5.2 Templating engine + template admin (v2 parity, versioned, localised) | v2 parity | M | 2.1 |
| 5.3 Observability: metrics, tracing, dashboards, SLO alerts | NIO-027 | M | 3.1 |
| 5.4 Load/soak/chaos suite (port v2 k6, delivery-side assertions) | v2 parity | M | 4.1 |
| 5.5 Attachments by reference with validation and limits | NIO-024 | M | 2.2 |
| 5.6 Shadow traffic, tenant-by-tenant cut-over and v2 decommission runbook | migration | M | all |
Exit criteria: SLO dashboard live; load test meets targets at 2x peak with zero duplicates/loss; shadow comparison clean for 2 weeks; rollback rehearsed.

## Sequencing notes
- Start 0.3 immediately (secret exposure), 2.5 in parallel with Phase 0 (needs only v2 and Docker), and ADR decisions (1,2,3,4,5) before Phase 2.
- 4.1 is blocked on ujumbe/barua-pepe providing idempotency/result semantics (M-1, M-2); until then run with `UNKNOWN`-on-timeout semantics and no auto-resend.
- Do not enable multi-replica relays in production until 3.4 passes.
