> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Architecture decision records: index and platform-level proposals

Records are **Proposed** unless marked **Decided**; P-4 and P-9 were decided by the maintainer on 2026-10-07 (`18-decision-log.md`). Each needs a named owner to decide. Per-service ADRs (niosys ADR-1..,
ujumbe ADR-1..7, barua-pepe ADR-1..5) are in the `03-target-design.md` of each service; this index covers the
decisions that span services or gate the plan. Format: context, options, recommendation, consequence, owner needed.

## P-1 Two contracts; gateways know nothing about niosys
- Context: requirement that the services stay independent and communicate by broker or secured API.
- Options: (a) niosys calls each gateway with a bespoke adapter and shape; (b) one north-bound contract for callers and
  one south-bound Channel Gateway Contract that any caller can use (recommended); (c) a single contract for every hop.
- Consequence: gateways are reusable by other systems; niosys has no gateway-specific core code; a conformance kit becomes necessary.
- Detail: `11-system-design.md` sections 2 and 5.

## P-2 One retry owner per hop; the idempotency key is the niosys delivery id
- Context: v2 retries on every tick and in the HTTP client; each gateway proposes its own retry budget.
- Recommendation: niosys retries submission to a gateway only with the same key; the gateway owns provider retries and
  reconciliation; fallback to another channel on terminal failure, or on `UNKNOWN` past its deadline (superseded by D6: a missed message is worse than a duplicate).
- Consequence: removes retry multiplication and the main duplicate-send path. Requires both gateways to implement
  idempotent acceptance first; until then niosys must not auto-retry after a timeout.

## P-3 Contract-first with a schemas-only repository (`notification-contracts`)
- Options: (a) each repo hosts its own contract and others copy it; (b) a shared repo of schemas only, with `buf breaking`
  and JSON-Schema compatibility gates, generated TS and Python bindings, golden examples, and the conformance kit (recommended);
  (c) a shared runtime library (rejected: PR #11 shows the cost of a private runtime dependency).
- Consequence: a fourth repository to own and version; breaking changes become explicit majors with deprecation dates.
- Owner needed: who hosts it, who approves changes (Q-PLAT-10).

## P-4 Transport and broker strategy: **Decided (D5, 2026-10-07)**
- Decision: **Kafka is the production broker and the first binding in every service.** Each service reaches the broker only through a broker port
  (publish with key, headers and delivery result; consume with explicit ack, nack and dead-letter). RabbitMQ or another broker plugs in by configuration.
  REST stays the baseline command binding; gRPC follows. A broker conformance suite that every binding must pass, plus an in-memory binding for tests.
- Consequences: ujumbe is already on Kafka (adds the port: #111). barua-pepe moves from RabbitMQ/Celery to a Kafka-first port (#878 rescoped). niosys builds its
  adapter and ingress on the same port (#1386 rescoped, #1378). niosys-v2's queue branch uses RabbitMQ and Azure Service Bus and has no Kafka dependency on any branch, so its consumer
  shape can be reused but not its transport.
- Open detail: the Kafka client library for the TypeScript service (niosys currently uses `node-rdkafka`, a native build that this review did not exercise).
## P-5 Unified state vocabulary; post-delivery signals are feedback events
- Recommendation: shared lifecycle states (section 5.3 of the system design); complaint, unsubscribe, open, click, read, and inbound
  replies are `message.feedback` events, not states. Persist as text with a CHECK constraint.
- Consequence: barua-pepe's design changes (it modelled `complained` as a state); niosys maps gateway states to its own delivery states in one table.

## P-6 Service identity and tenant propagation
- Options: (a) OAuth2 client-credentials JWT per service with audiences and scopes; (b) mutual TLS with an internal CA; (c) shared API keys (rejected: that is today's BAR-001 problem).
- Recommendation: (a) if an identity provider exists, else (b). Tenant is a signed claim asserted only by whitelisted principals (niosys).
- Owner needed: security owner (Q-PLAT-04). Blocks #1366, #91, #888.

## P-7 Ownership split for consent and suppression
- Recommendation: niosys owns preferences and consent; gateways own delivery-driven suppression (hard bounce, complaint, STOP)
  and publish events niosys folds into preferences; gateways also check suppression before sending (defence in depth).
- Needs legal input on jurisdictions (Kenya DPA, GDPR, CAN-SPAM, TCPA; Q-PLAT-05).

## P-8 Persistence: PostgreSQL per service, transactional outbox, no shared DB, no distributed transactions
- Recommendation as stated. niosys drops Mongo and TypeORM and adopts v2's Postgres baseline; ujumbe keeps Postgres and gains outbox and
  claim columns; barua-pepe gains Postgres (it has none).
- Consequence: barua-pepe adds a database it never had (Q-BAR-04).

## P-9 Unknown-outcome policy: **Decided (D6, 2026-10-07), reverses the earlier proposal**
- Decision: **a missed message is worse than a duplicate**, for every traffic class. Reconcile by lookup; if the lookup cannot confirm by the reconcile deadline, **resend**, capped and counted; never hold, never drop. Fallback may trigger on `UNKNOWN`.
- Superseded proposal: OTP holds after unknown, marketing drops.
- Guard: duplicates stay bounded and visible (capped attempts, `resent_after_unknown` counter and alert, idempotency keys on every hop, no provider failover before reconciliation). The v2 September duplicate storm shows why this matters.
- Refinement (D12, proposed, can be left out): an optional validity bound; no new attempt after `expires_at`; resend-after-unknown only within validity; `EXPIRED` is terminal, counted and alerted; defaults configurable (Q-PLAT-24).
- Consequence: gateway designs and issues #93, #1380, #881 are amended (comments posted); test invariants P-I3 and P-I12 rewritten and P-I13 added.
## P-10 Delivery core is rebuilt, not ported
- Context: v2's outbox claim, advisory locks, revert-to-PENDING, and tick retries are the hazards behind its production incidents (H-01 to H-04, H-12).
- Recommendation: lease-based claim with CAS transitions, backoff with jitter, reaper, DLQ with replay, and a concurrency and chaos harness; port the 14 invariants and the
  characterisation suite, not the code.
- Consequence: the "fold-in" has a rewrite at its core; schedule and staffing must reflect that.
- **Agreed (D10):** the core is rebuilt, not ported. Order: import the v2 baseline by 2026-10-31 (#1396), then rebuild the core in place by the 2026-12-31 target, behind the characterisation suite. **Nothing ships from niosys until the lock is built** (release gate, #1400).

## P-11 niosys stack: NestJS + Prisma + Postgres (niosys ADR-1 and ADR-3)
- Recommended by the niosys agent for maximum reuse of v2. Condition I would attach: claim, lease, and reaper SQL are hand-written in a
  repository tested against a real PostgreSQL; pool sizes explicit per deployable; no session advisory locks (PgBouncer-safe).
- Alternatives and costs in `10-architecture-analysis.md` section 7. Owner needed (Q-NIO-02).

## P-12 Gateway runtime: Python 3.12 on both gateways
- Context: Python 3.10 reached end of life on 2026-10-01 (devguide.python.org); ujumbe cannot run on 3.14 (pydantic v1); barua-pepe's lock does not resolve; gevent fails on 3.13.
- Recommendation: 3.12 now, 3.13 in the CI matrix; Pydantic v2 and SQLAlchemy 2 style in the hardening phases, not in Phase 0.

## P-13 Observability standard
- OpenTelemetry for traces and metrics, W3C trace context across HTTP, gRPC, and message headers, one correlation id, structured JSON logs with redaction,
  platform invariant metrics (section 11 of the system design), SLO dashboards and alerts.

## P-14 Strangler cut-over from v2, per tenant and channel, with shadow traffic and rollback to v2
- Prerequisite: entry gates in `16-roadmap.md` section 4. niosys-v2 remains the production path until they pass.
- **Dates (D8, D9):** baseline by 2026-10-31, port and cleanup target 2026-12-31. The per-tenant cut-over from the v2 deployment still waits for these gates; I expect it after the end-of-December target (`16-roadmap.md` section 0).

## P-15 Review and merge bar (process)
- Bot-authored PRs need one human review and green CI; test quality (can the test fail if the bug returns?) is a review criterion; ticked checklists must be true.
  Evidence: PR #74 and #75.

## P-16 Each gateway is a self-contained, configuration-driven deployable unit (proposed, from D1)
- Context: a system that needs SMS should be able to deploy ujumbe alone, configure it, and use it, with no dependency on niosys or any other platform service. Today the repository does not support that (stale Dockerfile, a large mandatory Kafka stack, stub default, no readiness signal).
- Recommendation: one image with roles (`api`, `workers`, `relay`, `migrate`, `check-config`), an optional single-process mode, configuration-only providers and broker, a `minimal` compose profile plus a Kubernetes manifest or Helm chart exercised in CI, refuse-to-start safety checks in production, no coupling to other platform services.
- Scope: filed for ujumbe (#112). Applying it to barua-pepe and to niosys's adapters is proposed, not yet filed (Q-PLAT-19).
- Detail: `11-system-design.md` section 15.
