> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Architecture analysis: niosys, ujumbe, barua-pepe (and niosys-v2 as reference)

Evidence base: three independent code inspections (102 findings, 122 new GitHub issues), plus my own re-verification
of eight high-impact claims (listed in `13-code-review-summary.md`). Findings are cited by ID; `path:line` evidence
is in each service's `02-findings.md`.

## 1. Verdict

The three-service architecture is the right shape and none of the three services implements it yet.

The decomposition is sound: an orchestrator that owns preferences and routing, and two gateways that own provider
mechanics, with gateways unaware of the orchestrator. That decision should stand. But the platform's central promise,
**an accepted notification is durable and reaches a provable terminal state without duplicate sends**, is not kept by
any of the three codebases today:

- `niosys` persists nothing and always answers "Notification sent" (NIO-002, P0). Its SMS path cannot even reach
  `ujumbe`: it posts to a path and scheme that `ujumbe` does not serve (mismatch M-4), and an empty sender fails
  its own validation (NIO-006).
- `ujumbe` can lose messages (every API-created `Sms` shares one id, UJU-008, P0) and duplicate them (double
  `SmsSubmitted`, UJU-002, P0; non-transactional provider call, UJU-035, P0).
- `barua-pepe` stores nothing, reports nothing back, expires accepted mail after 5 s of backlog (BAR-007), and accepts
  default shared credentials (BAR-001, P0).
- `niosys-v2` is the only working delivery path. It runs in production at scale, but its delivery core is a stack
  of patches around a design that cannot be correct (section 3).

Consequence for sequencing: **no production traffic should be routed through the new three-service path until the
gates in `16-roadmap.md` pass.** niosys-v2 remains production. The new stack is currently a design and a set of
prototypes, and the plan should say so plainly.

**Update (D8 to D10, 2026-10-07):** the maintainer agreed the consolidate-first option. niosys becomes the v2 baseline by 2026-10-31 and the v2 repository is retired; the 2026-12-31 milestone was redefined on 2026-10-08 (D14) to mean that shadow traffic can be handled, and the maintainer is the only engineer (D17), so the scope in section 0 of the roadmap is niosys alone; the core is rebuilt and nothing ships from niosys until the lock is built. v2 stays the production deployment until the gates pass. `16-roadmap.md` section 0 states what fits by 2026-12-31 and what does not.

## 2. Current state by service

| | niosys | ujumbe | barua-pepe | niosys-v2 (reference) |
|---|---|---|---|---|
| Stack | TypeScript, Nx, Express, TypeORM/Mongo clients, node:14 image | Python, FastAPI, Kafka+protobuf, SQLAlchemy/Alembic, Twilio | Python, FastAPI, Celery/RabbitMQ, SMTP+SendGrid | NestJS, Prisma/Postgres, gRPC, cron+outbox |
| Real maturity | prototype | thin layered prototype around one provider | small tidy accept-and-send service | production |
| Persists state | no | partly (and with a shared-id bug) | no | yes |
| Authn/authz | none (NIO-001) | none (UJU-010) | one shared Basic credential, defaults accepted (BAR-001) | none, plaintext gRPC (H-08) |
| Idempotency | none | unique constraint on content (UJU-004) | none (BAR-008) | check-then-act, global scope (H-05) |
| Reports results back | n/a | partial internal events, no outbound contract | no | n/a |
| CI | never ran on current GitHub (NIO-012) | Lint red on every `develop` push | Lint red, chained workflows test the wrong branch | Azure pipelines |
| Build/test as shipped | build, test, lint all fail (NIO-010, 011) | 10 unit tests red, 22 integration errors | unit pass (82/1 skipped, 82% coverage), lock does not resolve, image cannot build | not run (out of scope) |
| Findings (P0/P1/P2/P3) | 3/12/11/3 | 6/16/11/2 | 1/18/17/2 | 17 hazards, 14 invariants |
| New issues filed | 37 | 34 (+7 pre-existing) | 38 | none, by instruction |

## 3. What the v2 evidence says about the design problem

niosys-v2's history is the most valuable input in the review, because it shows where this class of system fails at
scale. Reading it as a sequence (the git log of `develop`, `release`, and `feat/queue-integration`):

- Between 2025-09-24 and 2025-09-29 a burst of commits added status checks, an idempotency check, "skip sending if a
  successful attempt exists", advisory-lock notification locking, a new `SENDING` status, and partial indexes on
  the outbox. The maintainer confirms (D7) that this was a real, repeated duplicate-notification problem, most likely lock contention. It is undocumented, and this review has **not verified the cause**; Q-PLAT-16 still asks for the record.
- On 2025-10-07 `DATABASE_TRANSACTION_MAX_WAIT` went from 5 s to 20 s, and the outbox cron cadence moved
  30 s, 5 s, 30 s, 10 s across commits. Consistent with pool starvation being treated as a timeout problem.
- On 2025-09-23 logging statements were removed wholesale (PR 11603/11606) instead of fixing levels and sampling.

The niosys agent reads these as **symptom fixes for four structural defects**. I independently confirmed the first
(the query and its call site, below); the other three are the agent's findings and I have not re-verified them:
1. The outbox claim is not a claim. `findAndLockByDestination` runs `FOR UPDATE SKIP LOCKED` through
   `databaseClient.$queryRaw` with `OFFSET` paging; unless that client is transaction-scoped, the row locks end with
   the statement (H-01).
2. Advisory locks are session-scoped over a connection pool, hashed to 31 bits, released by `setTimeout` (H-02).
3. A bookkeeping failure after a successful send reverts the row to `PENDING`, which causes a resend (H-03).
4. Retries run on every tick with no backoff, so a provider outage becomes mass terminal failure (H-04); `SENDING`
   has no recovery (H-12).

The fold-in is therefore **not a port of the delivery core.** It is a port of the domain model, schema, API, and
the 14 production invariants (I-1 to I-14), with the delivery core rebuilt on leases, a state machine, and backoff.
That is the single most important scoping decision in the whole effort. It also changes the effort estimate: the
"merge" is a rewrite of the hardest 20% with a characterisation suite recorded against v2 as the safety net.

Per-branch conclusion for niosys-v2 (details in `../architecture/08-v2-branch-analysis.md`):

| Branch | Verdict |
|---|---|
| `develop`, `release` | identical trees; production baseline |
| `feat/whatsapp-integration` | same tip as `develop`; no WhatsApp code anywhere (grep-verified); nothing to fold in |
| `feat/queue-integration` | fast-forward of `develop` with a 39-file delta: take with changes (SMS consumer shape, env tests, metric catalogue); the agent rejects its cron config (an undefined `@Cron` schedule when the env var is unset; **not independently re-verified**, my grep for `Cron(` on that branch found nothing, so it may be in a different form) |
| `chore/reduce-logging` | obsolete (its logging removal is already in `develop` via PR 11603/11606; per the agent, merging it would revert 26 later commits, not independently counted) |
| `dependabot/.../nx-22.7.10` | a one-line bump on the stale `main`; would break the toolchain; do not merge |

## 4. Cross-cutting findings

These only appear when the three services are read together.

**X-1. Three dialects of one contract.** Identifier (`dispatch_id`, `message_id`, `delivery_id`), state names,
event shapes, idempotency retention, error formats, and field names differ across the three proposals
(reconciled in `11-system-design.md` section 12). Left alone, niosys would need a bespoke mapping per gateway and
every new channel would add another. The cure is a shared schema repository with CI compatibility gates (ADR P-3),
not shared code.

**X-2. Two brokers (now decided: Kafka first, broker-pluggable).** `ujumbe` runs Kafka with Zookeeper and a schema registry (its Celery code is dead).
`barua-pepe` runs RabbitMQ with Celery. niosys has clients for both and v2's queue branch uses RabbitMQ, with
an Azure Service Bus client in v2 and Azure pipelines, which suggests production may be on Azure (unknown, Q-PLAT-01).
The workload is task-queue shaped (per-message dispatch, retry with delay, DLQ, priority), which RabbitMQ or a
Postgres-backed queue fits natively; Kafka suits the event stream but is heavy for 100-1k msg/s. I am not recommending a
migration on this evidence alone: both gateways' consumers are being rewritten anyway (ujumbe #69, #70, #93;
barua-pepe #878), so the transport is a cheap decision now and an expensive one later. The recommendation is to
decide once, deliberately, with REST as the baseline until then. **Update (D5): decided. Kafka is production and the first binding in every service, behind a broker port so RabbitMQ or another broker plugs in by configuration.**

**X-3. Duplicated state machines with no declared authority.** niosys tracks delivery state, each gateway tracks
message state. Without a declared authority and a mapping table they drift. Resolution: the gateway is the
authority on message state; niosys derives delivery state from gateway events plus its own pre-dispatch states
(mapping in `11-system-design.md` section 3 and `../architecture/03-target-design.md` section 7).

**X-4. Retry multiplication.** v2 retries on every tick and in the HTTP client; the gateways each propose retry
budgets; niosys proposes backoff retries. If all apply to the same send, a provider blip multiplies into many
attempts. Resolution: one retry owner per hop, same idempotency key on every niosys retry
(`11-system-design.md` section 6).

**X-5. The unknown-outcome problem is the real exactly-once boundary, and all three services under-weight it.**
Provider calls are not transactional. ujumbe's #70 mentions it in one sentence; the dedicated issue is #93 (P0). All
three target designs independently arrived at the same answer (an `UNKNOWN` state, reconciliation by client
reference, no failover on ambiguity), which is a good sign. What is missing is a business-owned policy per
traffic class (OTP, transactional, marketing), which is a product decision (Q-NIO-17).

**X-6. Security is absent end to end, not per service.** No service identity, no tenant model, default credentials,
plaintext gRPC and `rejectUnauthorized:false` in v2, and a committed read-write Nx Cloud token in niosys. Fixing one
service leaves the others as the weak link. One platform identity model is needed (ADR P-6).

**X-7. Compliance responsibility is unassigned.** STOP/opt-out, sender registration (10DLC, DLT, Kenya/Nigeria
sender-ID rules), email unsubscribe (RFC 8058), and consent audit have legal weight. The three agents independently
proposed the same split (preferences and consent in niosys, delivery-driven suppression in gateways); it needs
a human to ratify it (Q-PLAT-05).

**X-8. The engineering baseline is red in every repository.** CI is failing or has never run, builds do not
reproduce, locks do not resolve, dependency advisories are open (niosys: 63 production advisories, 3 critical;
barua-pepe: `ecdsa`, urllib3, werkzeug), and runtimes are at or past end of life (node:14, Python 3.10, end of life since 2026-10-01).
Phase 0 is the same shape in all three, so it should be one coordinated workstream with shared CI templates.

**X-9. PII handling is leaky in every service** (phone numbers and bodies in logs, exceptions, and a database
audit trigger in ujumbe, UJU-015; raw addresses in logs and results in barua-pepe, BAR-005; v2 logs consumer payloads).

**X-10. Review hygiene.** ujumbe's two open PRs were authored by automation and carry ticked checklists that are not true
(Q-UJU-11); one has a test that cannot fail if the bug returns. The review bar needs to be written down.

## 5. Quality-attribute assessment

| Attribute | Today | Target | Main gap |
|---|---|---|---|
| Durability | none in niosys and barua-pepe; flawed in ujumbe | accept = committed with outbox | persistence and outbox in all three |
| Correctness under concurrency | v2 unsound, others untested | leases and CAS, chaos-tested | relay and state machine |
| Idempotency | absent or racy | `(tenant, key)` + request hash | contract-wide |
| Security | absent | service identity, tenant isolation, signed callbacks | everything |
| Scalability | v2 starves its pool; others unmeasured | 200/s accepted, 5M/day (assumed) | claim design, ref data caching, load tests |
| Observability | logs, some metrics, no cross-service trace | OTel, correlation, SLOs | all |
| Testability | niosys suite does not run; ujumbe red; barua-pepe decent unit coverage | pyramid with contract and chaos tests | fakes, contract kit |
| Operability | broken images, no health semantics | health, graceful shutdown, runbooks | all |
| Evolvability | contract dialects diverge | versioned contract with compatibility gates | schema repo |

## 6. Top platform risks (ranked)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Routing real traffic through new services before durability and idempotency exist | high if schedule pressure; **raised by the end-of-October replacement target (D4)** | duplicate or lost OTPs/payments notices | v2 stays production; entry gates in `16-roadmap.md`; shadow traffic; consolidate-first option for October |
| R2 | Porting v2's delivery core as-is ("fold in") | high, it is the literal request | duplicate sends and mass terminal failure return at scale | rebuild core; port invariants and characterisation tests, not code |
| R3 | Contract drift between three teams of one | high | integration breaks late | schema repo, buf/JSON-Schema breaking gates, conformance kit |
| R4 | Unknown-outcome policy never decided | medium | silent duplicates or silent loss | business ratifies per traffic class |
| R5 | Latent open relay: ujumbe has no authentication (internal-only per D1) and barua-pepe ships dev defaults (not used in deployments per D2) | low now; rises with any deployment mistake or future exposure | spam, SMS pumping cost, abuse of sender identity | add authentication and refuse-to-start checks regardless (#91, #865) |
| R6 | Committed secret (Nx token, never public per D3) and end-of-life stacks | token: low; stacks: certain | token misuse by anyone with repo access; unpatched CVEs | move the token to a CI secret and add a scanner (#1362, P2); upgrade (#1363) |
| R7 | Effort underestimated: ujumbe's own plan sums to roughly 24 to 33 engineer-weeks; the other two plans give sizes (S/M/L) that are of similar order; plus a v2 cut-over | high | slipped delivery | critical path and parallel tracks in the roadmap; cut scope (marketing, push, WhatsApp) |
| R8 | The broker decision is made by default | resolved (D5): Kafka first, broker-pluggable | two brokers forever | closed; residual risk is barua-pepe's move off RabbitMQ (#878) |
| R9 | Residual reliance on the agents' unverified findings | low to medium | wasted work on a wrong finding | every issue cites `path:line` and is verifiable; I re-verified the 8 highest-impact |

## 7. Options considered for the three largest decisions

**Delivery core in niosys.**
(a) Port v2's outbox and cron as-is: fastest and known to work in production; keeps hazards H-01 to H-04, which are
the production incidents. Rejected.
(b) Lease-based claim, state machine, backoff (recommended): moderate effort, removes the defect class,
needs a characterisation suite recorded against v2 and a concurrency harness.
(c) Replace outbox polling with a broker as the queue: removes a table but adds ordering, delay, and visibility
problems and does not remove the need for an outbox at accept time. Rejected.

**Platform transport.**
(a) REST baseline plus broker binding per gateway on its native broker (recommended until Q-PLAT-01 is answered).
(b) One broker for everything: simplest for ops, needs one gateway to migrate.
(c) gRPC everywhere: good typing, weak fit for fire-and-forget fan-out and for the existing Celery/Kafka consumers.

**niosys stack.**
(a) NestJS + Prisma + Postgres, adopt v2's modules (recommended in the niosys design, ADR-1/3): largest reuse of
proven code. Caveat to hold the line on: the claim, lease, and reaper queries must be hand-written SQL in a
repository tested against a real PostgreSQL, because Prisma's model API cannot express them, and the connection
pool must be sized explicitly per deployable.
(b) Keep Express/Inversify, port logic by hand: more work, less reuse.
(c) Fastify plus a SQL builder: clean, loses v2 reuse.
This is Q-NIO-02 and needs the owner's decision.

## 8. What I am less sure about

- The September duplicate-delivery problem is confirmed by the maintainer but undocumented; lock contention is the maintainer's likely cause, and consistent with hazards H-01 and H-02, but I have not reproduced it.
- v2 production uses no broker (API in, outbox worker out; Azure Service Bus never used), so Kafka is a new dependency on the niosys side.
- Capacity numbers are assumptions (200/s, 5M/day) lifted from the v2 load test and per-service proposals; nobody has
  production telemetry. They set sizing and SLOs only provisionally (Q-PLAT-06).
- Whether `ujumbe` and `barua-pepe` currently carry real production traffic is unknown (Q-BAR-01, Q-UJU-10). It changes
  hotfix urgency and migration method.
- The v2 hazard claims were verified in sample (SKIP LOCKED path, Kafka disconnect), not exhaustively. v2's own
  test suite and production data were not available.
- No finding was exercised against real providers (Twilio, SendGrid); provider-shaped fixtures were used.
