> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Architecture decision records: index and platform-level proposals

All records are **Proposed**; none is accepted. Each needs a named owner to decide. Per-service ADRs (niosys ADR-1..,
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
  reconciliation; fallback to another channel only on terminal failure unless a traffic-class policy allows otherwise.
- Consequence: removes retry multiplication and the main duplicate-send path. Requires both gateways to implement
  idempotent acceptance first; until then niosys must not auto-retry after a timeout.

## P-3 Contract-first with a schemas-only repository (`notification-contracts`)
- Options: (a) each repo hosts its own contract and others copy it; (b) a shared repo of schemas only, with `buf breaking`
  and JSON-Schema compatibility gates, generated TS and Python bindings, golden examples, and the conformance kit (recommended);
  (c) a shared runtime library (rejected: PR #11 shows the cost of a private runtime dependency).
- Consequence: a fourth repository to own and version; breaking changes become explicit majors with deprecation dates.
- Owner needed: who hosts it, who approves changes (Q-PLAT-10).

## P-4 Transport and broker strategy
- Options: (a) REST baseline now, plus each gateway's broker binding on its native broker, niosys adapter port supports both (recommended
  until decided); (b) one platform broker (RabbitMQ or Kafka) for commands and events; (c) gRPC everywhere.
- Considerations: workload is task-queue shaped at 100 to 1k msg/s per gateway (RabbitMQ or a Postgres-backed queue fits natively; Kafka is heavy and ujumbe carries Zookeeper and a schema registry
  for it); ujumbe's Kafka is entrenched in its consumers, which are being rewritten anyway (#69, #70, #93), so the migration cost is lowest now.
  Unknown: what the production environment already operates (Azure Service Bus is present in v2; Q-PLAT-01).
- Owner needed: platform owner, with ops input. Blocks niosys #1386 and barua-pepe #878.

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

## P-9 Unknown-outcome policy per traffic class
- Recommendation: OTP never auto-resends after `UNKNOWN`; transactional reconciles then retries only if the provider confirms nothing was created; marketing drops.
  Policy is business-owned and expressed in niosys; gateways report, never invent.
- Owner needed: product (Q-PLAT-07).

## P-10 Delivery core is rebuilt, not ported
- Context: v2's outbox claim, advisory locks, revert-to-PENDING, and tick retries are the hazards behind its production incidents (H-01 to H-04, H-12).
- Recommendation: lease-based claim with CAS transitions, backoff with jitter, reaper, DLQ with replay, and a concurrency and chaos harness; port the 14 invariants and the
  characterisation suite, not the code.
- Consequence: the "fold-in" has a rewrite at its core; schedule and staffing must reflect that.

## P-11 niosys stack: NestJS + Prisma + Postgres (niosys ADR-1 and ADR-3)
- Recommended by the niosys agent for maximum reuse of v2. Condition I would attach: claim, lease, and reaper SQL are hand-written in a
  repository tested against a real PostgreSQL; pool sizes explicit per deployable; no session advisory locks (PgBouncer-safe).
- Alternatives and costs in `10-architecture-analysis.md` section 7. Owner needed (Q-NIO-02).

## P-12 Gateway runtime: Python 3.12 on both gateways
- Context: Python 3.10 is end of life on 2026-10-31; ujumbe cannot run on 3.14 (pydantic v1); barua-pepe's lock does not resolve; gevent fails on 3.13.
- Recommendation: 3.12 now, 3.13 in the CI matrix; Pydantic v2 and SQLAlchemy 2 style in the hardening phases, not in Phase 0.

## P-13 Observability standard
- OpenTelemetry for traces and metrics, W3C trace context across HTTP, gRPC, and message headers, one correlation id, structured JSON logs with redaction,
  platform invariant metrics (section 11 of the system design), SLO dashboards and alerts.

## P-14 Strangler cut-over from v2, per tenant and channel, with shadow traffic and rollback to v2
- Prerequisite: entry gates in `16-roadmap.md` section 4. niosys-v2 remains the production path until they pass.

## P-15 Review and merge bar (process)
- Bot-authored PRs need one human review and green CI; test quality (can the test fail if the bug returns?) is a review criterion; ticked checklists must be true.
  Evidence: PR #74 and #75.
