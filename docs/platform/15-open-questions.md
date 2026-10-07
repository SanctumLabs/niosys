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
| Q-PLAT-02 | niosys fully replaces niosys-v2 (D8, D9): baseline by 2026-10-31, port and cleanup target 2026-12-31 | Confirm the reading of the two dates (Q-PLAT-18) |
| Q-PLAT-01 | Production broker is Kafka; all three services must be broker-pluggable. v2 in production uses **no broker** (API in, outbox worker out); Azure Service Bus never used | Kafka client library for niosys |
| Q-PLAT-07 | A missed message is worse than a duplicate; cap-and-alert guard confirmed; optional validity bound proposed (D12) | The cap and alert thresholds; expiry defaults (Q-PLAT-24) |
| Q-PLAT-20 | Nothing uses the niosys prototype | none |
| Q-PLAT-21 | v2 in production uses no transport; Azure Service Bus never used | none |
| Q-PLAT-16 (part) | The September duplicate-delivery problem was real and probably lock contention | The record and a reproduction are still wanted |

New questions from these answers:

| ID | Question | Why it matters | Default if unanswered | Blocks |
|---|---|---|---|---|
| **Q-PLAT-18** (partly answered) | Confirm the reading of the dates: **2026-10-31** = repository consolidation (niosys becomes the v2 baseline, v2 repo retired, no behaviour change); **2026-12-31** = target for the incremental port and cleanup. The answers said both "retire v2 by end of October" and "move the October date to end of December" | If the retirement itself moves to December, epic #1396's dates change and M1 becomes optional | the two-milestone reading | epic #1396 dates |
| **Q-PLAT-19** | Should the "self-contained deployable unit" principle apply to barua-pepe and to niosys's adapters as well, or only to ujumbe? | Filed only for ujumbe (#112) because that is what was asked | apply to both gateways; niosys is the orchestrator and keeps its own dependencies | barua-pepe packaging issue (not yet filed) |

New open questions after the second round of answers (details in the decision log):

| ID | Question | Why it matters | Default if unanswered | Blocks |
|---|---|---|---|---|
| **Q-PLAT-22** | **Hotfix path during the freeze.** niosys-v2's repository is retired by 2026-10-31, but production runs the v2 build until niosys passes the release gate (around end of December or later) and "nothing ships" from niosys before then. If production needs an urgent fix in November, where is it made and who may release it? | An archived repository with no path forces either a break of the "no shipping" rule or an uncontrolled fix | emergency fixes on a branch cut from the `v2-final` tag in niosys, released only through the break-glass path with a named approver, and applied to the baseline too | niosys #1399, #1400 |
| **Q-PLAT-23** | Pipeline platform: keep Azure Pipelines (v2 uses it) or move to GitHub Actions (niosys, ujumbe, barua-pepe use it)? | Decides the pipeline port (#1398) and where secrets live | GitHub Actions for all three, Azure kept only for deployment if that is where production deploys from | #1398 |
| **Q-PLAT-24** | **Validity defaults.** If a request omits its validity, what default applies per priority and traffic class, and is expiry wanted for classes other than OTP? The proposal: callers may send `valid_for`; defaults are configurable per tenant and class (initial 24 h generally, 5 min only for declared OTP) | Expiry must not turn a missed message into a silent drop; defaults that are too short create misses, and the stated rule is that a miss is worse than a duplicate | 24 h general default; OTP 5 min only when declared; expiry optional | #1370, #1380, ujumbe #100/#93, barua-pepe #874/#881 |
| **Q-PLAT-17** (still open) | Capacity: how many engineers per service and who is the platform owner? The M2 and M3 scope in `16-roadmap.md` assumes one engineer per service plus a platform lead | The end-of-December scope scales with this | the assumption | the roadmap |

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
