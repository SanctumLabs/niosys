> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# GitHub issues filed (SanctumLabs/niosys only)

37 issues: 6 epics + 31 children. No issue was created on niosys-v2, ujumbe or barua-pepe; no existing issue or PR was edited, commented on or reviewed. Pre-existing state: one closed issue (#218), one open PR (#1353, dependabot; assessed as safe to merge in `01-as-is-design.md` section 11, not acted on). No duplicates were found.

Child issues are linked to their epic as GitHub sub-issues. Labels: `severity:P0..P3`, `type:*`, `area:*`, `phase:n`.

Note on tooling: label auto-creation only worked on issues created without `parent_issue_number`, so the first issue using each new label was created standalone and then attached with `sub_issue_write`; the resulting hierarchy is identical.

## Epics

| # | URL | Title | Severity |
|---|---|---|---|
| 1354 | https://github.com/SanctumLabs/niosys/issues/1354 | Epic: Phase 0 - Stabilise the repository (green build, test, lint, CI, secrets) | P1 |
| 1355 | https://github.com/SanctumLabs/niosys/issues/1355 | Epic: Phase 1 - Security and platform foundations | P0 |
| 1356 | https://github.com/SanctumLabs/niosys/issues/1356 | Epic: Phase 2 - Platform contract, PostgreSQL persistence and durable ingest | P0 |
| 1357 | https://github.com/SanctumLabs/niosys/issues/1357 | Epic: Phase 3 - Outbox relay and delivery core (no duplicates, bounded retries) | P0 |
| 1358 | https://github.com/SanctumLabs/niosys/issues/1358 | Epic: Phase 4 - Channel adapters (ujumbe, barua-pepe), delivery results, preferences and routing | P1 |
| 1359 | https://github.com/SanctumLabs/niosys/issues/1359 | Epic: Phase 5 - Tenant limits, templating, observability, load testing and v2 cut-over | P1 |

## Child issues

| # | URL | Epic | Title | Sev | Findings |
|---|---|---|---|---|---|
| 1360 | https://github.com/SanctumLabs/niosys/issues/1360 | 1354 | Repair GitHub Actions workflows so CI actually runs | P1 | NIO-012 |
| 1361 | https://github.com/SanctumLabs/niosys/issues/1361 | 1354 | Fix build, Jest, ESLint and Nx configuration so build, test and lint pass | P1 | NIO-010, 011, 028, 029 |
| 1362 | https://github.com/SanctumLabs/niosys/issues/1362 | 1354 | Rotate the committed Nx Cloud token and remove default credentials from config | P2 | NIO-014 |
| 1363 | https://github.com/SanctumLabs/niosys/issues/1363 | 1354 | Upgrade runtime and dependencies and remediate production audit findings | P1 | NIO-015 |
| 1364 | https://github.com/SanctumLabs/niosys/issues/1364 | 1354 | Rebuild Dockerfile and compose as secure multi-stage, non-root images | P1 | NIO-013 |
| 1365 | https://github.com/SanctumLabs/niosys/issues/1365 | 1354 | Clean up repository hygiene: release config, git hooks, lockfiles, dead code and docs | P3 | NIO-023, 025, 026 |
| 1366 | https://github.com/SanctumLabs/niosys/issues/1366 | 1355 | Authenticate and authorize every endpoint with tenant-scoped credentials | P0 | NIO-001 |
| 1367 | https://github.com/SanctumLabs/niosys/issues/1367 | 1355 | Validate configuration with a single schema and fail fast on invalid or insecure settings | P2 | NIO-017, 014 |
| 1368 | https://github.com/SanctumLabs/niosys/issues/1368 | 1355 | Add real liveness/readiness endpoints and graceful shutdown | P2 | NIO-016 |
| 1375 | https://github.com/SanctumLabs/niosys/issues/1375 | 1355 | Fix REST error handling, remove dead controllers and enforce strict input validation and body limits | P2 | NIO-018, 024 |
| 1376 | https://github.com/SanctumLabs/niosys/issues/1376 | 1355 | Adopt structured logging with PII redaction, correlation IDs and level discipline | P2 | NIO-019 |
| 1369 | https://github.com/SanctumLabs/niosys/issues/1369 | 1356 | Introduce PostgreSQL schema and versioned migrations from the v2 baseline; remove Mongo and TypeORM | P1 | NIO-009, 029 |
| 1370 | https://github.com/SanctumLabs/niosys/issues/1370 | 1356 | Define and publish the platform contract (OpenAPI, protobuf, broker schema, error taxonomy) with contract tests | P1 | NIO-008, 021 |
| 1371 | https://github.com/SanctumLabs/niosys/issues/1371 | 1356 | Build the niosys-v2 characterization (parity) test suite from recorded v2 behaviour | P1 | NIO-028 |
| 1377 | https://github.com/SanctumLabs/niosys/issues/1377 | 1356 | Implement the durable accept path: transactional notification + deliveries + outbox with ON CONFLICT idempotency and status API | P0 | NIO-002, 008 |
| 1378 | https://github.com/SanctumLabs/niosys/issues/1378 | 1356 | Build broker ingress with inbox deduplication, explicit ack/nack/DLQ policy; delete the broken workers | P1 | NIO-004, 005 |
| 1379 | https://github.com/SanctumLabs/niosys/issues/1379 | 1357 | Implement the outbox relay with lease-based claiming instead of advisory locks and OFFSET paging | P0 | NIO-003 (v2 H-01, H-02) |
| 1380 | https://github.com/SanctumLabs/niosys/issues/1380 | 1357 | Implement the delivery state machine, attempts, backoff retries, UNKNOWN outcomes and DLQ with replay | P1 | NIO-002, 005 (v2 H-03, H-04) |
| 1381 | https://github.com/SanctumLabs/niosys/issues/1381 | 1357 | Remove the Kafka producer from the request path, delete unused queue services and rework or remove the Redis client | P2 | NIO-003, 020, 023 |
| 1382 | https://github.com/SanctumLabs/niosys/issues/1382 | 1357 | Create the concurrency and chaos test harness proving no duplicate dispatch, loss or stuck deliveries | P1 | NIO-005 (invariants I-1..I-7) |
| 1383 | https://github.com/SanctumLabs/niosys/issues/1383 | 1358 | Implement the channel adapter port with REST adapters for ujumbe (SMS) and barua-pepe (email) plus a fake adapter | P1 | NIO-006, 021, 022 |
| 1384 | https://github.com/SanctumLabs/niosys/issues/1384 | 1358 | Ingest delivery results from gateways (webhook and queue), apply idempotent state transitions and reconcile unknown outcomes | P1 | NIO-021 |
| 1372 | https://github.com/SanctumLabs/niosys/issues/1372 | 1358 | Implement recipient preferences, contact points, consent audit and suppression with management API | P1 | NIO-007 |
| 1385 | https://github.com/SanctumLabs/niosys/issues/1385 | 1358 | Implement policy-driven channel routing and fallback (single, fallback, fanout) driven by delivery state | P2 | NIO-007 |
| 1386 | https://github.com/SanctumLabs/niosys/issues/1386 | 1358 | Add the queue transport channel adapter (AMQP first) so ujumbe and barua-pepe can be reached by broker or REST per deployment | P2 | NIO-004 |
| 1373 | https://github.com/SanctumLabs/niosys/issues/1373 | 1359 | Enforce per-tenant rate limits and quotas at ingest and dispatch | P1 | NIO-008 |
| 1374 | https://github.com/SanctumLabs/niosys/issues/1374 | 1359 | Port template management with a sandboxed rendering engine and per-tenant versioned templates | P2 | v2 parity |
| 1387 | https://github.com/SanctumLabs/niosys/issues/1387 | 1359 | Add OpenTelemetry metrics and tracing, dashboards and SLO alerts (outbox lag, duplicates, end-to-end latency) | P2 | NIO-027 |
| 1388 | https://github.com/SanctumLabs/niosys/issues/1388 | 1359 | Port the v2 k6 load tests and extend to open-model, delivery-side assertions, soak and noisy-tenant scenarios | P2 | v2 parity (H-17) |
| 1389 | https://github.com/SanctumLabs/niosys/issues/1389 | 1359 | Handle attachments by reference with validation, size/type limits and object storage instead of inline base64 and bytea | P2 | NIO-024 |
| 1390 | https://github.com/SanctumLabs/niosys/issues/1390 | 1359 | Plan and execute shadow traffic and tenant-by-tenant cut-over from niosys-v2 with rollback runbook | P2 | migration |

## Findings without a dedicated issue
NIO-025 (docs) is part of #1365; NIO-029 is folded into #1361 and #1369 (moot when Mongo is removed). PR #1353 merge is a maintainer action noted in epic #1354.

## Added on 2026-10-07 for the consolidation plan (Phase 0a)

| # | Parent | Title | Sev |
|---|---|---|---|
| 1396 | (epic) | Epic: Phase 0a - Promote the niosys-v2 baseline into niosys and retire niosys-v2 (target 2026-10-31) | P1 |
| 1397 | 1396 | Import niosys-v2 `develop` into niosys as the new baseline, preserving history, and remove the prototype code | P1 |
| 1398 | 1396 | Build, lint, test and image pipeline on GitHub Actions for the v2 baseline (no Azure Pipelines port, no deployment pipeline), keeping the frozen v2 image | P1 |
| 1399 | 1396 | Freeze and retire niosys-v2: tag the production commit, keep the production image, archive the repository | P1 |
| 1400 | 1396 | Add a production release gate: nothing ships until the lease/lock invariants and concurrency tests pass | P1 |
| 1401 | 1396 | Reproduce the duplicate-delivery race on the imported baseline as a failing test and register the known v2 hazards | P1 |
| 1402 | 1358 | Make each niosys channel adapter a self-contained, configuration-driven unit with no dependency on the rest of niosys | P2 |
| 1403 | 1354 | Provide GitLab CI and Bitbucket Pipelines for the mirrored repository from the same task entry points as GitHub Actions | P2 |
| 1404 | 1359 | Publish the adapter libraries and application images from the GitLab mirror's tag pipeline (package and container registries) | P2 |

Severity changes and re-scoping from the answers: #1362 P1 to P2 (repository never public); #1386 retitled (Kafka first, broker-pluggable). Comments recording decisions or re-sequencing were added on #1354, #1369, #1370, #1378, #1380, #1386.
