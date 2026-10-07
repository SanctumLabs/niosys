> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# niosys: test strategy

## 1. Current test reality (executed in an isolated scratch copy; details in `01` section 9)

| Aspect | Fact |
|---|---|
| Test files | 43 spec/test files (`git ls-files | grep -E '(spec|test)\.ts$'`), about 200 `it(` cases |
| Can they run as shipped? | **No.** `yarn test` aborts (project path `libs/shared/test-utils`), `nx test <project>` fails on wrong jest preset paths, `nx lint` fails on version mismatch, CI jobs fail at start (deprecated Actions) |
| After correcting the preset path in a temp config | `shared/domain`: 27/30 suites, 90 tests pass; 3 suites do not compile (specs reference `recipients`, code uses `recipient`); `shared/database`: 2/4 suites pass (30 tests); `libs/utils`: 1/2 suites (8 tests); `libs/infra`, `shared/core`: fail to compile |
| Coverage | domain only, files loaded by tests: statements 83.9%, branches 61.4%, functions 69.3%. No repository-wide number exists; codecov upload has no input |
| Meaningfulness | Domain value objects and request validation are reasonably tested (pure logic, `jest-mock-extended`). The orchestration use case `SendNotification` has a single `expect(true).toBe(true)` over commented-out tests (`shared/domain/.../SendNotification.spec.ts:10-12`). Nothing tests the REST layer, workers, producers, Redis/Kafka/RabbitMQ clients, concurrency, retries, or any failure path. The bugs in `02-findings.md` (fire-and-forget, Kafka disconnect, worker ack) are exactly in untested code |
| Integration | testcontainers helpers exist (`libs/test-utils/src/lib/db`), two `*.integration.spec.ts` files, excluded from default runs and from CI; not run here (no Docker services) |
| E2E | stubs asserting `GET /` returns `Hello API` (`apps/*-e2e/.../*.spec.ts`), not wired to CI |
| Not run | integration specs, e2e, native Kafka build |

v2 reference: 20 spec files on `develop` (use-case tests for SMS/email, gRPC controller/service specs, SMTP/SMS client specs, utils specs incl. 372-line env spec on the queue branch), k6 load scripts, `docs/testing.md` pyramid; I did not run them (needs Prisma generate and the Nx toolchain); they are the source of the characterization data (`09` section 7).

## 2. Target pyramid

| Layer | Scope | Tooling | Runs | Share |
|---|---|---|---|---|
| Unit | domain entities, state machine, preference resolution, routing planner, retry policy, template rendering, validators, error mapping | Jest + ts-jest (or Vitest), fast-check for properties | every commit, < 60 s | ~60% |
| Component / use-case | application use cases with in-memory ports (fakes, not mocks of internals) | Jest | every commit | ~15% |
| Integration | repositories and claim queries on real Postgres, RabbitMQ ingress/egress, Redis limiter, migrations up/down on populated data | testcontainers (Postgres 16, RabbitMQ, Redis) | every PR (parallelised), < 8 min | ~15% |
| Contract | OpenAPI/proto/message-schema conformance; consumer-driven contracts against ujumbe and barua-pepe; v2 wire compatibility | Schemathesis/Dredd or Prism for OpenAPI, buf breaking for proto, Pact (HTTP + message) | every PR; provider verification in sibling repos' CI | ~5% |
| End-to-end | compose with niosys api+relay+Postgres+RabbitMQ+real ujumbe+barua-pepe (provider sandboxes or fake vendor containers: Mailpit for SMTP, a fake SMS vendor) | Jest/k6 scripts, docker compose | nightly + pre-release | ~3% |
| Non-functional | load, soak, chaos, security | k6, toxiproxy/pumba, OWASP ZAP baseline, semgrep, trivy | nightly / pre-release | gate |

## 3. Contract tests

- **Inbound (niosys as provider)**: OpenAPI is the source; generated request fixtures replayed against the running api (Schemathesis for fuzzing + examples); gRPC proto guarded by `buf breaking` against `main` and against the v2 proto (wire compatibility test: a v2-generated client request must be accepted, I-14). Broker message JSON Schema validated on both producer test side and consumer.
- **Outbound (niosys as consumer)**: Pact consumer tests for `POST /api/v1/sms/` (ujumbe) and `POST /api/v1/baruapepe/sendmail` (barua-pepe) including the future `Idempotency-Key`, result events and error mappings (2xx/202, 400/422, 429/503, timeout after write). Pacts are published to a broker/artifact store and verified in the siblings' CI. Until the siblings add result semantics, tests pin the *current* behaviour and mark the desired behaviour as pending.
- **Results (niosys as provider of `POST /v1/receipts` and queue consumer)**: message contract tests with replayed/duplicated/out-of-order events.
- **Schema/migration contract**: migrations applied to a snapshot of v2's schema + data and to an empty DB; diff against Prisma schema must be empty.

## 4. Provider fakes and sandboxes

- `FakeChannelAdapter` (in-process): scripted outcomes per address pattern (`accepted`, `delivered after Ns`, `permanent`, `429 with Retry-After`, `timeout after accept`, `slow`), seedable randomness, latency distribution; replaces v2's "simulated latency inside production client". Refuses to load in production.
- HTTP fake gateway (container) implementing the ujumbe and barua-pepe contracts with toxiproxy in front for latency/reset/blackhole faults.
- Mailpit/MailHog for the barua-pepe E2E path (already in compose), fake SMS vendor for ujumbe.
- Deterministic clock and ID generator ports for tests of backoff, quiet hours, expiry.

## 5. Load, soak and chaos tests

Port v2's k6 scripts (`scripts/test/load/*`) and builders; add:
- **Open-model arrival rates** (`constant-arrival-rate` / `ramping-arrival-rate`) instead of VU loops with `sleep(1)`; thresholds on gRPC/HTTP metrics that actually exist (`grpc_req_duration`, `http_req_duration`) per protocol.
- **Delivery-side assertions** after each run: all accepted notifications reach a terminal state within SLO; `niosys_duplicate_dispatch_detected_total == 0`; outbox oldest age p99; per-adapter attempt counts equal expected (fake adapter counts calls per `dispatch_id`).
- Scenarios: steady (nominal), spike (10x for 60 s), single noisy tenant vs others (fairness), mixed channels, large fan-out, scheduled bursts, retry storm (provider returns 503 for 5 minutes), slow provider (p95 10 s).
- **Soak**: 8-24 h at nominal; watch memory, pool wait, bloat of `outbox`/`delivery_attempt`, autovacuum, lease reclaim count.
- **Chaos**: kill relay (SIGKILL) mid-dispatch, DB failover, broker restart, network partition between relay and gateway, clock skew, duplicate/out-of-order receipts. Assert invariants I-1..I-5, I-13 from `09`.
- Targets are set in Q-NIO-10; initial gate: sustain 2x expected peak with p99 accept < 300 ms, zero loss, zero duplicates.

## 6. Quality gates

| Gate | Threshold (proposal) |
|---|---|
| Line / branch coverage (domain + application) | >= 85% / 75%, ratcheting up; new code >= 90% via diff coverage (codecov patch status) |
| Mutation testing (Stryker) on `domain` and `application` | >= 70% mutation score on state machine, planner, preference resolution, retry policy, idempotency; nightly full, PR on changed files |
| No skipped/placeholder tests | lint rule `jest/no-disabled-tests`, `jest/expect-expect`; CI fails on `expect(true).toBe(true)` pattern |
| Static analysis | ESLint (type-aware), `tsc --noEmit` strict, depcheck/`nx` module-boundary rule (domain must not import infra) |
| Security | `npm audit`/osv-scanner (fail on high+ in prod deps), Semgrep, secret scan (gitleaks), Trivy image scan, CodeQL |
| Migrations | forward-only migration test on populated DB; `prisma migrate diff` clean |
| Contracts | `buf breaking`, OpenAPI diff (no breaking), Pact verification |
| Performance smoke | k6 smoke (1 min) on every PR touching relay/ingest; full load nightly |
| Flake policy | quarantine list with owner and expiry; retries not allowed in unit tier |

CI layout (GitHub Actions): `lint+typecheck`, `unit+component` (sharded, `nx affected`), `integration` (service containers), `contract`, `build+scan image`, `e2e` (nightly/label), `load` (nightly), all on supported action versions and Node LTS.

## 7. Test data and fixture standards

- Builders (`aNotification().withTenant(...)`) over raw literals; no shared mutable fixtures; one DB per test file (template database + `CREATE DATABASE ... TEMPLATE`) or transaction-rollback isolation for repository tests; ULIDs generated by the deterministic ID port.
- Faker only with fixed seed logged on failure; phone numbers from a reserved test range (E.164 `+2547...` fixtures) and `@example.com` emails; no real PII.
- Golden fixtures from v2 live in `tests/characterization/v2/*.json` (input, expected response, normalised row snapshots), generated by a script that runs against v2 and is checked in with a README on how to regenerate; normalisation removes ids, timestamps and tenant.
- Every bug fix adds a regression test named after the finding ID (`NIO-005`).
- Test naming: `<unit> <condition> <expected>`; arrange-act-assert; assert on outcomes (state/rows/messages), not on internal calls.

## 8. First 10 tests to write (highest risk first)

1. **Idempotent accept under concurrency (integration, Postgres)**: 50 parallel submissions with the same `(tenant, key)` produce exactly one `notification`, one delivery and one outbox row; all callers receive the same `notification_id`; a different body with the same key returns `IDEMPOTENCY_KEY_REUSED`. (NIO-002/008, I-3)
2. **Atomic accept (integration)**: inject a failure after the notification insert and before the outbox insert; assert nothing is committed. (I-5)
3. **Lease claim exclusivity (integration)**: 10 relay instances, 5,000 outbox rows, fake adapter counting calls per `dispatch_id`; every row dispatched exactly once, none skipped, per-partition order preserved. (NIO-003, I-1, H-01)
4. **Crash recovery (integration/chaos)**: kill a relay after `DISPATCHING` is set and before the outcome is written; after lease expiry the delivery is re-claimed once and ends `UNKNOWN`/reconciled per policy, never double-sent for an idempotent adapter. (I-4, H-02/H-03)
5. **Retry/backoff policy (unit + property)**: delays follow `min(cap, base*2^n)` with jitter bounds; permanent errors never retry; `max_attempts`/`max_age` move to `DEAD`; fake provider outage of 5 minutes yields zero terminal failures. (H-04, I-7)
6. **State machine property test (unit, fast-check)**: random event sequences (dispatch outcomes, receipts out of order, duplicates, cancellations) never reach an illegal state and never move out of a terminal state. (I-2)
7. **Preference resolution (unit, table + property)**: mandatory categories vs opt-out, suppression precedence, quiet-hours deferral, default policies, missing preference record (must not throw; fixes NIO-007).
8. **Auth matrix (integration)**: every route x {no token, wrong tenant, insufficient scope, valid} returns 401/403/200; tenant A cannot read tenant B's notification (IDOR). (NIO-001)
9. **Adapter contract: ujumbe and barua-pepe (Pact + fake gateway)**: status/timeout mapping to `accepted/retryable/permanent/unknown`, `Idempotency-Key` header present, no redirects followed, timeout enforced. (NIO-021/022)
10. **v2 characterization, ingest parity (golden)**: for each recorded v2 gRPC request (email with CC/BCC/attachment, SMS, templated, scheduled, invalid phone, empty recipients, replayed idempotency key) niosys returns the equivalent accept/reject outcome and equivalent persisted rows. (`09` section 7)
Also quickly, to restore trust in the build: fix or delete the three non-compiling domain specs and the placeholder `SendNotification` spec (NIO-028), and add a smoke test that the API starts and `/readyz` reports status.
