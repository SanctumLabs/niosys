> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Platform test strategy and standards

Scope: what is common across niosys, ujumbe, barua-pepe, and how they prove they work together. Per-service
strategies (tooling, first-10-tests, current reality) are in each repository's `docs/architecture/05-test-strategy.md` and remain the
detail; this document sets the shared standard and fills the cross-service gap that none of them could cover alone.

## 1. Where we start

| | Runs as shipped? | Real result | Meaningful? |
|---|---|---|---|
| niosys | No (`yarn test` aborts; wrong Jest preset paths; project path wrong) | after patching presets: domain 27/30 suites, 90 tests pass, ~84% statements | Domain value objects yes; the orchestration use case has `expect(true).toBe(true)` over commented-out tests; nothing tests REST, workers, producers, concurrency, retries or failure paths. The P0/P1 bugs sit exactly in the untested code |
| ujumbe | Partly (needs Python 3.11 and locked deps) | unit 10 failed / 57 passed / 2 skipped; integration 22 errors (docker-py vs requests, no Docker) | Mixed. PR #75's test cannot fail if its bug returns (it calls a pass-through helper with a mock) |
| barua-pepe | Unit yes | 82 passed, 1 skipped, 82% coverage; integration needs Docker; lock does not resolve; pylint exits 4; black would reformat 24 files | Coverage is real but pins a bug on purpose (the 5 s queue TTL test) and tests no auth against real credentials |
| niosys-v2 | not run | 20 spec files, k6 scripts, `docs/testing.md` | Source of characterisation data |

Lesson that shapes the strategy: the highest-severity defects (shared `Sms.id`, post-send crash on `date_sent=None`,
double publish, Kafka disconnect, 5 s TTL, ENV/ENVIRONMENT) are all in code paths that no test exercises, or are
pinned by a test that asserts the bug. **Coverage percentage is not the target; failure-path and invariant coverage is.**

## 2. Principles

1. **Test the invariants, not the lines.** Each service has a short list of invariants (below). Every invariant has at
   least one property or concurrency test against a real database. A change that breaks an invariant fails CI.
2. **Real PostgreSQL, real broker, fake provider.** Repositories, claim queries, and migrations are tested against
   the real engine (Testcontainers). Providers are replaced by deterministic, fault-injecting fakes, never by mocks of internals.
3. **Contracts are executable and versioned.** The platform contract (`11-system-design.md` section 5) has
   machine-readable schemas, a compatibility gate, a consumer-driven suite for niosys, and a conformance suite
   every gateway must pass.
4. **Failure paths are first-class.** Timeout after accept, crash after send, duplicate and out-of-order events,
   poison messages, broker down, provider 429/5xx, clock skew, and slow consumers each have a named test.
5. **Tests that cannot fail are defects.** `expect(true).toBe(true)`, tests that mock the unit under test, and tests that pin a known bug are
   rejected in review and by lint rules.
6. **Characterise before changing.** niosys-v2 behaviour is recorded as golden fixtures before the port; known-bad v2
   behaviour (duplicate-send race) is recorded as a failing-by-design golden that must pass once fixed.
7. **No PII in tests or logs.** Fixtures use reserved ranges (`+1 555 01xx`, `example.org`); a canary-string
   log-scan runs in CI.

## 3. Platform invariants (each needs a named, automated test)

| ID | Invariant | Proven by |
|---|---|---|
| P-I1 | Accepted means durable: 202 returned only after the state row and outbox row commit in one transaction | kill -9 between commit and publish loses nothing; crash before commit returns no 202 |
| P-I2 | Same `(tenant, idempotency_key)` yields one message under 50-way concurrency; same key with a different body yields 409 | concurrent identical and conflicting requests against real Postgres |
| P-I3 | No duplicate provider submission when the outcome is unambiguous. Ambiguous outcomes become `UNKNOWN`, are reconciled, and are **resent after the reconcile deadline** (capped, counted), never held or dropped (D6) | provider fake times out after accepting and its lookup confirms: exactly one provider call; same fake whose lookup cannot confirm: exactly one capped resend, `resent_after_unknown` incremented, no message left unsent |
| P-I4 | Every accepted message reaches exactly one terminal state within `expires_at`, or is visibly `UNKNOWN`/`DEAD` | soak run, then a SQL reconciliation query: accepted minus terminal equals in-flight |
| P-I5 | State transitions are monotonic by rank and compare-and-set; a late or duplicate event never regresses state | property-based tests over event orderings (fast-check, Hypothesis) |
| P-I6 | N relays or dispatchers claim each work item exactly once; an expired lease is reclaimed once | 10 workers x 100k events; kill workers mid-claim |
| P-I7 | Consumers ack only after the outcome is committed; poison messages go to the DLQ with origin headers and are replayable | broker-level tests with forced failures |
| P-I8 | No transaction is held across a network call | test that fails if a transaction is open while the fake provider is called (statement and connection-state assertion) |
| P-I9 | Tenant identity comes only from credentials; cross-tenant access is impossible | authz matrix: wrong tenant, wrong scope, forged body `tenant_id` |
| P-I10 | No PII (addresses, numbers, bodies, secrets) appears in logs, events, error text, or metrics labels | canary strings through every path, scan output |
| P-I11 | Callbacks and receipts are authenticated (HMAC, timestamp, replay window) and idempotent | valid, expired, replayed, forged fixtures |
| P-I12 | Fallback to another channel occurs on terminal failure, or on `UNKNOWN`/missing receipt past its deadline, at most once per step and with capped attempts (D6) | planner property tests plus an end-to-end case; bounded-duplicate assertion |
| P-I13 | No send attempt starts after `expires_at`; an elapsed delivery ends `EXPIRED` and is counted; an `UNKNOWN` delivery inside validity is resent once, capped (D12; defaults 24 h general and 5 min for declared OTP, D18; expiry optional) | clock-controlled tests: claim skips elapsed deliveries; the same unknown before and after expiry |
| P-I14 | **Shadow safety.** In shadow mode, no message is handed to a provider or gateway for a recipient that is not on the test-account allowlist; this holds for every channel, every fallback path, cc/bcc/reply-to fields and recipients embedded in a template or payload; a shadow instance refuses to start without the allowlist, and the check fails closed (a recipient it cannot classify is dropped and counted, never sent) (D23) | CI: feed real-looking recipients through every send path against a provider fake that fails the test on any non-allowlisted recipient; a start-up test; a counter and alert on drops; checked again at the last hop before the provider, not only where the swap happens |

niosys-v2's 14 production invariants (I-1 to I-14, `../architecture/09-v2-to-niosys-fold-in.md` section 5) map onto these and
add domain-specific ones (CC/BCC semantics, template version pinning, scheduled messages not sent early, attachment validation).

## 4. The pyramid, per service

| Layer | What | Standard tooling | Runs | Budget |
|---|---|---|---|---|
| Unit | domain, state machine, planner, retry/backoff policy, validators, error mapping | Jest/Vitest + fast-check (niosys); pytest + Hypothesis (gateways) | every commit | < 60 s |
| Component | use cases with in-memory fakes of ports | same | every commit | < 2 min |
| Integration | repositories, claim/lease queries, migrations up/down on populated data, broker ingress and egress, webhook handling | Testcontainers (Postgres 16, broker); alembic/prisma migrate against real DB | every PR | < 8 min parallelised |
| Contract | schema compatibility, consumer-driven (niosys), provider conformance (gateways) | buf breaking, JSON Schema/OpenAPI validators, Pact (HTTP and message) | every PR | < 3 min |
| Cross-service E2E | niosys + both gateways + Postgres + broker + provider fakes in compose | docker compose, k6 or pytest/Jest drivers | nightly and pre-release; one smoke case per PR on `develop` | < 15 min smoke |
| Non-functional | load, soak, chaos, security | k6 (open-model arrival rates), toxiproxy/pumba, OWASP ZAP baseline, semgrep, trivy, pip-audit/npm audit | nightly, pre-release | gate |

## 5. The cross-service piece

### 5.1 Contract repository and gates
`notification-contracts` (schemas only; ADR P-3): protobuf (`buf lint`, `buf breaking` against `main`), JSON Schema for
REST/broker bodies, AsyncAPI for event topics, OpenAPI per gateway, plus golden example messages. CI of every
consumer and producer pins a version of it. A breaking change requires a new major and a dated deprecation.

### 5.2 Channel Gateway Conformance Kit
A language-neutral scenario suite, run **against any implementation** of the gateway contract (ujumbe, barua-pepe,
and the fake gateway used by niosys). It is the executable definition of "speaks Channel Gateway Contract v1":
- idempotent replay returns the original `message_id`; conflicting replay returns 409;
- 202 only after durable commit (checked via restart test where the harness can);
- state events in order with monotonic `sequence`; duplicates tolerated;
- error taxonomy codes and problem+json shape for each category;
- webhook signature headers valid; replay window enforced;
- `GET /messages/{id}` consistent with events;
- cancellation only before `SENDING`;
- PII rule: no raw address/number or body in events.
Each gateway's CI runs it against itself; niosys CI runs it against the fake gateway so the fake cannot drift.

### 5.3 Consumer-driven tests (niosys as consumer)
Pact (or equivalent) for `POST /v1/messages` and result events per channel, including: 2xx/202, 400/422, 401/403, 409,
429 with `Retry-After`, 503, timeout after write, duplicate and out-of-order events. Until a gateway implements v1,
tests pin the **current** behaviour of the legacy route and mark the desired behaviour pending, so the shim is covered.

### 5.4 Shared fakes
- `fake-gateway` container: implements Channel Gateway Contract v1 for any channel with scripted outcomes keyed by
  address pattern (accepted, delivered after N s, permanent failure, 429, timeout after accept, slow, duplicate events),
  with toxiproxy for latency, reset, and blackhole. It refuses to start with a production profile.
- Provider fakes inside each gateway: Twilio-shaped fixtures recorded from sandbox (including `date_sent=None`, the case
  that crashes ujumbe today, UJU-009); SMTP via Mailpit/`aiosmtpd`; SendGrid HTTP fake; webhook fixture generators with real signatures.
- Deterministic clock and id-generator ports in every service.

### 5.5 Characterisation of niosys-v2
Record request, response, and normalised DB side effects of v2 `develop` for the scenario catalogue in
`../architecture/09-v2-to-niosys-fold-in.md` section 7 (happy paths with CC/BCC/attachments, idempotent replay, templates,
scheduling, validation failures, provider failure then success, permanent failure, duplicate-send race as a known-bad
golden, priority). Run in ingest-only mode against niosys first, then in full as the delivery core lands. Requires an
anonymised v2 snapshot and recorded gRPC traffic (Q-NIO-12).

## 6. Quality gates (the same bar in all three repos)

| Gate | Threshold | Notes |
|---|---|---|
| Required CI checks on the default branch | lint, format, type-check, unit, integration, contract, build image, dependency audit, secret scan | Today CI is red or never ran in all three; restoring it is Phase 0 |
| Tests run on the PR head | yes | barua-pepe's chained `workflow_run` tests the default branch, not the PR |
| Line / branch coverage, domain and application layers | 85% / 75%, ratcheting | percentage is a floor, not a goal |
| Diff coverage on new code | 90% | |
| Mutation score on state machine, planner, retry policy, idempotency, suppression | 70% | Stryker (TS), mutmut or cosmic-ray (Python); nightly full run, PR runs changed files |
| Skipped or placeholder tests | 0 without a linked issue | lint rules `jest/no-disabled-tests`, `jest/expect-expect`, pytest `--strict-markers` and a skip-reason check |
| Flaky tests | quarantine is **not** allowed to hide a failing invariant; a flaky test gets an owner and a 7-day fix SLA, never silent retry | |
| Security | npm audit / pip-audit with no high or critical in production deps; trivy on images; semgrep; gitleaks; ZAP baseline nightly | the committed Nx token (NIO-014) is what a secret scan would have caught |
| Contract compatibility | `buf breaking` and schema diff clean against `main` | |
| Performance | PR: smoke only. Nightly: sustain 2x expected peak with p99 accept < 300 ms, zero loss, zero duplicates | thresholds ratified by Q-PLAT-06 |
| Migrations | applied to empty and to a populated snapshot; down-migration tested or declared irreversible | ujumbe's down-migration is invalid SQL today (UJU-024) |
| Docs test | files and make targets referenced in README exist | barua-pepe README drift (BAR-038) |

## 7. Non-functional testing

- **Load**: k6 with open-model arrival rates (not VU loops with sleep); assertions on delivery-side outcomes after the run, not just ingest latency
  (per the niosys agent, v2's k6 scripts use VU loops with a 1 s sleep and thresholds on metrics that may not exist for the protocol; I did not inspect the scripts myself).
  Scenarios: steady, 10x spike for 60 s, one noisy tenant versus others (fairness), mixed channels, large fan-out, retry storm
  (provider 503 for 5 minutes, expected zero terminal failures), slow provider (p95 10 s).
- **Soak**: 8 to 24 h at nominal; watch memory, pool wait, table bloat, autovacuum, lease reclaim count.
- **Chaos**: SIGKILL relay or dispatcher mid-call; DB failover; broker restart; partition between niosys and a gateway;
  clock skew; duplicate and out-of-order events. Assert P-I1 to P-I8.
- **Security**: authz matrix (wrong tenant, wrong scope, expired token, forged `tenant_id`), SSRF against callback URLs, header/CRLF
  injection and template injection (email), webhook forgery and replay, oversized body and attachment limits, EICAR attachment, log-scan with canaries,
  default-credential rejection at start-up in production mode (this alone would have caught BAR-001/002 and NIO-001).
- **Compliance behaviour**: STOP/START/HELP, quiet hours, suppression after hard bounce, one-click unsubscribe, sender-registration rules.

## 8. Test data and fixtures

- Reserved, non-routable data only. No production captures without anonymisation; a CI check rejects numbers and
  addresses outside the reserved ranges in fixtures.
- Recorded provider payloads are versioned fixtures with provenance (sandbox account, date). Golden files for provider-code to taxonomy mapping.
- Factories (not shared mutable fixtures); one transaction per test or schema-per-worker for DB tests; no test ordering dependence.
- Deterministic time and ids; no `sleep`; wait on conditions with a timeout.

## 9. CI structure (every repo)

1. Fast lane (every push): lint, format, type-check, unit, component, contract, secret scan. Target under 5 minutes.
2. Integration lane (every PR): Testcontainers suites, migration tests, image build and `/readyz` smoke, dependency audit.
3. Cross-service lane (`develop` merges and nightly): compose E2E smoke against pinned versions of the other two services and the fake gateway.
4. Nightly: mutation, load, soak (weekly), chaos, ZAP.
Required checks are enforced by branch protection on the default branch. Dependabot PRs merge only on green.

## 10. Definition of done for any change
Tests for the behaviour and its failure path exist and fail without the change; invariants touched are still green;
contract schemas updated and compatible; no PII in new log lines (log-scan passes); migration is expand/contract;
docs and runbook updated; issue acceptance criteria checked off.

## 11. First tests to write (platform-wide, highest risk first)
1. Production-mode start-up refuses default credentials and a stub provider (all three). Catches NIO-001/BAR-001/002/UJU-026.
2. Two `Sms` created via the API get distinct ids (UJU-008) and a Twilio-shaped response with `date_sent=None` is recorded, not raised (UJU-009).
3. A message waiting 10 minutes in the main queue is still delivered (BAR-007; replaces the test that pins the 5 s TTL).
4. A two-attachment HTML mail decodes byte-for-byte at an SMTP fake (BAR-009 to BAR-011).
5. niosys `POST` of a notification returns 202 only after the row and outbox commit; the old "always success" path is gone (NIO-002).
6. Replaying the same idempotency key 50 times concurrently creates one message (all three).
7. Provider fake times out after accepting; assert state `UNKNOWN`, one provider call when the lookup confirms, and a single capped resend when it cannot (UJU-035/BAR-008/NIO delivery core).
8. 10 relays x 100k outbox events: each claimed once, none skipped (the v2 H-01/H-02 regression test).
9. Conformance-kit smoke against the fake gateway, then against each gateway as it lands.
10. Log-scan with canary phone, address, and body through accept, dispatch, failure, and webhook paths (UJU-015, BAR-005).
