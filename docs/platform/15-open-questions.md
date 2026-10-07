> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Consolidated open questions

These need a human answer. Platform-level questions (Q-PLAT-NN) are deduplicated from the 43 per-service questions
(Q-NIO-01 to 17, Q-UJU-01 to 12, Q-BAR-01 to 14), which remain in full in each repository's `docs/architecture/06-open-questions.md` with options and
defaults. "Blocks" names the work that cannot start or finish without the answer. "Default" is what the plan assumes
if nobody answers, so silence has a known consequence.

## Answered on 2026-10-07 (details and consequences in `18-decision-log.md`)

| ID | Answer | Residue |
|---|---|---|
| Q-PLAT-03 | ujumbe's REST API is not reachable outside the cluster; barua-pepe is not on default credentials (defaults are dev/test only) | Still unknown: whether any of the new services carries real traffic (Q-BAR-01, Q-UJU-10) |
| Q-PLAT-14 | niosys was never public; the Nx token was never exposed | Rotation is hygiene (#1362, now P2) |
| Q-PLAT-02 | niosys fully replaces niosys-v2, planned by end of October | **Conflicts with the roadmap: see Q-PLAT-18** |
| Q-PLAT-01 | Production broker is Kafka; all three services must be broker-pluggable | Kafka client library for niosys; what v2 uses in production today (it has no Kafka dependency) |
| Q-PLAT-07 | A missed message is worse than a duplicate | Ratify the cap on resends and the alert thresholds |
| Q-PLAT-16 (part) | The September duplicate-delivery problem was real and probably lock contention | The record and a reproduction are still wanted |

New questions from these answers:

| ID | Question | Why it matters | Default if unanswered | Blocks |
|---|---|---|---|---|
| **Q-PLAT-18** | What does "niosys fully replaces niosys-v2 by end of October" mean in scope? Today is 2026-10-07, about 3.5 weeks away. Options: **(A) consolidation**: promote v2's production code into the niosys repository, retire the v2 repo, same behaviour, CI green, then rebuild the delivery core in place behind the characterisation suite; **(B) hold to the full plan** and move the date (roughly early 2027 on current estimates); **(C) full scope by October** (not credible, and would route traffic through unverified code) | The roadmap's entry gates and the date cannot both hold. A is the only reading that fits the date without lowering the bar for production traffic, but it ships none of the new platform (gateway integration, preferences, Kafka ingest, lease-based claim) | none; needs a decision | `16-roadmap.md` section 0, niosys epics #1354 to #1359 ordering |
| **Q-PLAT-19** | Should the "self-contained deployable unit" principle apply to barua-pepe and to niosys's adapters as well, or only to ujumbe? | Filed only for ujumbe (#112) because that is what was asked | apply to both gateways; niosys is the orchestrator and keeps its own dependencies | barua-pepe packaging issue (not yet filed) |
| **Q-PLAT-20** | Does anything use the current niosys `develop` (the prototype) in production or staging? | If not, replacing it with v2's code under option A has no migration cost | assume nothing depends on it | option A |
| **Q-PLAT-21** | What does v2 use for ingestion and transport in production today? Its `develop` has RabbitMQ and Azure Service Bus dependencies and no Kafka | Decides whether Kafka is a new dependency for the niosys side as well | assume gRPC ingress plus database outbox, with no broker in the delivery path | #1386, #1378 |

## A. Answer within the week (they change what happens first)

| ID | Question | Why it matters | Default if unanswered | Blocks |
|---|---|---|---|---|
| ~~Q-PLAT-03~~ (answered, see above) | Is any of the three new services, or anything built on them, running with real traffic today? Is the ujumbe REST API reachable from outside the cluster or VPC? Is barua-pepe deployed with the default API credentials? (Q-UJU-02, Q-UJU-10, Q-BAR-01) | Decides hotfix urgency: if ujumbe is public and unauthenticated it is a P0 incident (open SMS relay, cost, abuse); if barua-pepe runs on defaults it is an open mail relay | assume not public and low traffic, but add auth and rotate credentials regardless | #91, #865, rollout method for queue and schema changes |
| ~~Q-PLAT-14~~ (answered, see above) | Was the repository (and so the Nx Cloud token in `nx.json:7`) ever public? Who rotates it, and do you want Nx Cloud at all? (Q-NIO-14) | The token has read-write scope; exposure is a credential incident, and rotation does not remove it from git history | rotate now, drop remote cache | #1362 |
| ~~Q-PLAT-02~~ (answered, see above) | Does niosys fully replace niosys-v2 for all callers, by when, and is rollback required? (Q-NIO-01) | Decides whether wire compatibility with the v2 proto, shadow traffic and cut-over are mandatory | replace, per-tenant cut-over, v2 proto stays compatible until the last caller moves | niosys Phase 2 scope, #1371, #1390 |
| ~~Q-PLAT-01~~ (answered, see above) | Which broker or brokers does production run, who operates them, and what does niosys-v2 use in production today? (Q-NIO-03, Q-NIO-06, Q-UJU-01, Q-BAR-04) Note: ujumbe is on Kafka, barua-pepe on RabbitMQ, v2's queue branch on RabbitMQ with an Azure Service Bus client present | Two brokers means two adapters and two ops models forever; the gateways' consumers are being rewritten now, so this is cheapest to settle now | REST baseline everywhere; broker bindings on each gateway's native broker | #1386, #878, #100 transport bindings |
| ~~Q-PLAT-07~~ (answered, see above) | Per traffic class (OTP, transactional, marketing), is a duplicate worse than a miss? (Q-NIO-17) | Sets the unknown-outcome, retry and fallback policy; OTP duplicate versus OTP loss is a product decision | OTP: no resend after unknown; transactional: reconcile then retry; marketing: drop | #1380, #93, BAR-008 design |

## B. Decide before the contract is frozen (Phase 1 to 2 of the plan)

| ID | Question | Why it matters | Default | Blocks |
|---|---|---|---|---|
| Q-PLAT-04 | What is the service identity mechanism (OAuth2 client credentials via an existing IdP, or mTLS)? What is a tenant: internal teams, external customers, or environments, and how many? (Q-NIO-07, Q-BAR-05, Q-UJU-02) | Shapes authn on every hop, row-level security, limits, metric label cardinality | OAuth2 client credentials if an IdP exists; internal few tenants now, designed for hundreds | #1366, #91, #888 |
| Q-PLAT-05 | Who owns consent, opt-out and suppression, and which jurisdictions and regimes apply (Kenya DPA, GDPR, CAN-SPAM, TCPA, DLT)? Which countries, sender types and traffic classes must launch? (Q-NIO-08, Q-UJU-04, Q-UJU-05, Q-BAR-03, Q-BAR-11) | Legal exposure; decides whether gateways need their own suppression stores and inbound handling in Phase 3 | split ownership (niosys preferences and consent; gateways delivery-driven suppression); Kenya plus one East African market; OTP and transactional only; no marketing or US traffic until settled | #98, #104, #886, #887, #1372 |
| Q-PLAT-06 | Real numbers: peak and daily volume per channel, latency per priority, availability, RPO/RTO, and provider throughput limits (carrier MPS, SMTP/API limits). v2 production telemetry would be the best source. (Q-NIO-10, Q-UJU-06, Q-BAR-12) | Sizing, partitioning, load-test gates, whether Postgres alone suffices | 200 accepted/s peak, 5M/day, 90-day retention; SMS 100/s sustained 1k burst; email 300/s sustained 2k burst | all load gates, #1388, #108, #892 |
| Q-PLAT-08 | May message bodies be stored, for how long, and may OTP bodies be stored at all? Field-level encryption, KMS, and data residency? (Q-NIO-11, Q-UJU-09, Q-BAR-13) | Schema, encryption, DSAR handling, legal exposure | encrypt at rest; OTP bodies purged on terminal plus 1 h; others 30 days; metadata 13 months | #106, #889, schema design in all three |
| Q-PLAT-09 | Events carry `recipient_ref` (HMAC of the address) instead of the raw address. Acceptable to all consumers, and who manages the keying? | barua-pepe's design carries the raw address; the contract needs one answer | hash with a per-tenant key | contract v1 freeze (#1370, #100, #874) |
| Q-PLAT-10 | Where does the schema repository live (`notification-contracts`), who owns it, who approves breaking changes? | Without an owner the three dialects re-diverge | new repository under the same organisation; platform owner approves | #1370, #100, #874 |
| Q-PLAT-11 | Stack confirmations: niosys on NestJS + Prisma + Postgres (dropping Express, TypeORM, Mongo)? Python 3.12 on both gateways and FastAPI kept? PostgreSQL as the platform database including for barua-pepe? Package manager and Node version? (Q-NIO-02, Q-NIO-16, Q-UJU-08, Q-BAR-04, Q-BAR-10) | Largest effort multiplier in the niosys plan; sizes every Phase 0 and Phase 2 | yes to all; pnpm or npm with Node 22 LTS | #1361, #1369, #107, #873, #876 |

## C. Scope and product (can be answered while engineering proceeds on earlier phases)

| ID | Question | Default | Notes |
|---|---|---|---|
| Q-PLAT-12 | Template ownership (niosys renders, or the email gateway?), marketing mail in scope, WhatsApp and push in scope? (Q-BAR-02, Q-BAR-11, Q-NIO-09, Q-NIO-13) | niosys renders; transactional now with marketing in the contract; WhatsApp and push out of the first release | `feat/whatsapp-integration` in v2 contains no code |
| Q-PLAT-15 | Where does this run (cloud, orchestration, existing observability stack, secrets manager, CI platform)? v2 has Azure pipelines and an Azure Service Bus client; the other repos use GitHub Actions. | unknown; deployment design stays platform-neutral | needed for runbooks, image policy, autoscaling signals |
| Q-PLAT-16 | v2 data and history: migrate, archive, or ignore? Can we get an anonymised v2 snapshot, recorded gRPC traffic, and the real record of the September duplicate-delivery work, for the characterisation suite? (Q-NIO-12) | none migrated; read-only archive if audit requires; request an anonymised sample | #1371 depends on it |
| Q-PLAT-13 | Process: should bot-authored PRs require a human review and green CI? Who may merge dependabot PRs? Is `develop` protected, and what is the release flow (niosys `.releaserc` says `main`; default is `develop`)? (Q-UJU-11, Q-NIO-15, Q-BAR-14) | one human review plus green CI; protect `develop`; trunk-based with tags | PR #74, #75 |
| Q-PLAT-17 | Capacity and ownership: how many engineers per service, who is the platform owner, and what is the target date for the first integrated end-to-end? | assumed one engineer per service plus a platform lead | the roadmap's elapsed time scales with this |

## D. Service-specific questions with real consequences (full lists in the per-service files)

- ujumbe: Q-UJU-07 which providers beyond Twilio; Q-UJU-12 shared event library versus in-repo kit (PR #11 depended on a private package index).
- barua-pepe: Q-BAR-07 is the 5 s queue TTL deliberate (it dead-letters accepted mail under backlog; a test pins it, and commit `963bf07` calls it a "deployed contract"); Q-BAR-06 dedicated sending IPs or shared pools; Q-BAR-08 attachment policy; Q-BAR-09 how results reach callers.
- niosys: Q-NIO-05 what `priority`, `schedule` and `expiry` contractually mean (v2 stores priority and does not act on it); Q-NIO-06 is the Azure Service Bus client used in production; Q-NIO-12 CarDuka templates and tenant-specific seeds in v2.

## E. Corrections to premises

- Q-NIO-03 in the niosys log assumes the siblings ship RabbitMQ. Only barua-pepe does; ujumbe runs Kafka (see Q-PLAT-01).
- The September "duplicate-delivery incident" in v2 is inferred from commit history; Q-PLAT-16 asks for the real record.
- ~~The default for Q-UJU-02 and Q-BAR-01 (not public, low traffic) is an assumption.~~ Answered 2026-10-07: ujumbe is internal-only and barua-pepe is not on default credentials. Whether either carries real traffic is still unknown.
