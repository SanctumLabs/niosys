> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Unified notification platform: discovery review (2026-10-07)

Status: **Proposed**. Planning, discovery and specification only. No product code was written, changed or committed.
Scope: `niosys` (orchestrator), `ujumbe` (SMS gateway), `barua-pepe` (email gateway), with `niosys-v2` (production, all
branches) as the reference to be folded into `niosys`.

## The short version

1. **The architecture is right; the implementations do not deliver it.** An orchestrator that owns preferences and
   routing, plus two provider gateways that know nothing about it, is the correct decomposition. But the platform's core promise
   (an accepted notification is durable and reaches a provable terminal state without duplicate sends) is not kept by any of
   the three services today. Review totals: 102 findings (9 P0, 46 P1, 40 P2, 7 P3), 122 GitHub issues filed (after the 2026-10-07 answers, see `18-decision-log.md`).
2. **niosys-v2 stays production, and its delivery core must not be ported.** It works at scale, but its outbox claim, advisory
   locks, revert-to-PENDING and per-tick retries are patches around a design that cannot be correct (hazards H-01 to H-04).
   The fold-in is: port its domain model, schema, API and 14 production invariants; **rebuild** the delivery core on leases, a
   state machine and backoff; use a characterisation suite recorded against v2 as the safety net.
3. **Nothing should route production traffic through the new stack until the gates in `16-roadmap.md` section 4 pass.**
   Today niosys persists nothing and always replies "sent", ujumbe can lose and duplicate messages, and barua-pepe's production guard is inert (it reads `ENVIRONMENT`, the app uses `ENV`) and does not check its API credentials.
**Decided (D8 to D10): niosys becomes the v2 baseline by 2026-10-31 (v2 repo retired), shadow traffic can be handled by 2026-12-31 (D14), and nothing ships from niosys until the lock/lease core is built. See `16-roadmap.md` section 0 for what fits by then.**
4. **The three services speak three dialects.** Identifiers, states, events, errors and idempotency retention differ, and the brokers differ
   (ujumbe Kafka, barua-pepe RabbitMQ). The design reconciles them into one Channel Gateway Contract v1 owned in a schemas-only repository,
   with REST as the baseline binding and broker bindings per deployment (`11-system-design.md`).
5. **Decisions recorded on 2026-10-07** (`18-decision-log.md`): Kafka is the production broker and every service must be broker-pluggable; **a missed message is worse than a duplicate**
   (this reverses my earlier OTP default); ujumbe is internal-only and should become a self-contained deployable unit; barua-pepe's defaults are dev/test only; niosys was never public.
   **Dates confirmed on 2026-10-08: baseline by 2026-10-31; shadow traffic can be handled by 2026-12-31 (D14).** The maintainer is the only engineer (D17), which does not fit the original scope: see `16-roadmap.md` section 0. A cap-and-alert guard bounds resends, and an optional validity bound has decided defaults (24 h; 5 min for declared OTP). Small P0 fixes still stand alone: ujumbe shared id (#86) and Twilio `date_sent=None` (#89).

## What was done

| Deliverable | Where |
|---|---|
| Code inspection of all four codebases by three delegated agents (one covered niosys and every niosys-v2 branch) | per-service `docs/architecture/` |
| As-is design, gap register, target design, phased cleanup plan, test strategy, question log per service | `01` to `07` in each service |
| niosys-v2 branch-by-branch analysis and the v2-to-niosys parity matrix, hazards and invariants | `docs/architecture/08`, `09` (niosys) |
| ujumbe PR review (#74, #75, #11) and assessment of issues #67 to #73 | `docs/architecture/08-pr-review.md` (ujumbe) |
| Cross-service architecture analysis | `10-architecture-analysis.md` |
| System design with the reconciled contract | `11-system-design.md` |
| Platform test strategy and standards | `12-test-strategy.md` |
| Consolidated code review and what I verified independently | `13-code-review-summary.md` |
| ADR index (17 decisions, proposed or decided) | `14-adr-index.md` |
| Consolidated open questions (17 platform questions, 43 per-service) | `15-open-questions.md` |
| Roadmap, critical path, entry gates | `16-roadmap.md` |
| Documentation standards | `17-documentation-standards.md` |
| Maintainer decisions and their consequences | `18-decision-log.md` |
| GitHub issues: 111 new across three repos, 19 epics, sub-issue linked, labelled by severity, type, area and phase; none on niosys-v2 | issues in `SanctumLabs/niosys` (#1354 to #1401), `SanctumLabs/ujumbe` (#76 to #112, plus the existing #67 to #73), `SanctumLabs/barua-pepe` (#858 to #895) |

## Findings by repository

| | niosys | ujumbe | barua-pepe |
|---|---|---|---|
| Real maturity | prototype: build, test and lint fail as shipped; the consumer app does not compile (48 TypeScript errors); SMS is a stub that throws | thin prototype around Twilio; pipeline loses and duplicates | small, tidy accept-and-send service; nothing persisted, no results reported |
| Worst problems | no auth; send path persists nothing and always reports success; Kafka producer disconnects after one message; committed Nx token; 63 prod advisories | every API `Sms` shares one id; Twilio response without `date_sent` crashes after the provider accepted; double publish; Kafka auto-commit; no auth | production guard inert (ENV/ENVIRONMENT) and API credentials unchecked (dev defaults); 5 s queue TTL expires accepted mail; SMTP attachments/HTML broken; no idempotency; no results |
| Epics / issues | 7 / 45 | 6 / 37 (+7 pre-existing, now labelled and parented) | 7 / 40 |

## Open decisions (full list `15-open-questions.md`)

1. **Shadow safety (D23).** The maintainer's design sends mirrored traffic to test accounts by swapping recipients at egress. Everything that keeps real users from getting a second message rests on that swap, so it must fail closed (invariant P-I14). The load balancer mirrors gRPC (D26), and the shadow environment keeps real recipients for a configurable window, 7 days now, with no shadow store built (D27).
2. Shadow at M3 validates the baseline's own senders, not the end-state path through ujumbe and barua-pepe, so a second shadow round is needed after Phase 4 before any cut-over.
3. **What deploys niosys to production (Q-PLAT-29).** Azure Pipelines is gone and not ported (D25), so the release gate that stops anything shipping before the lock is built has no known place to be enforced. Also open: the cap and alert thresholds for resends, and the record of the September duplicate problem (Q-PLAT-16).

Answered on 2026-10-08 (D14 to D27): dates and the shadow-capable scope, no v2 hotfix path, GitHub Actions with GitLab and Bitbucket mirrors that run the whole suite, one engineer, validity defaults, self-contained units including separately packaged adapter libraries.

## Limits of this review
- I independently verified 8 of the highest-impact claims (listed in `13-code-review-summary.md`); the other ~94 findings rest on the agents' cited evidence.
- Not run by anyone: Docker-dependent integration and e2e tests, niosys's native Kafka build, niosys-v2's own test suite, anything against real providers, and no production data or telemetry was available. Capacity numbers are assumptions.
- The `/engineering:testing-strategy`, `/engineering:code-review`, `/engineering:architecture`, `/engineering:system-design` and `/engineering:documentation` skills are not installed in this session
  (`ListSkills` and `SearchSkills` returned nothing for them). The work follows the same disciplines directly, and does not claim their output format.
- The GitLab MCP server requires authorisation and was not used.
- Done at the maintainer's request on 2026-10-07: reviews posted on ujumbe PRs #74, #75 and #11; labels and epic parents applied to ujumbe #67 to #73. Not done: closing PR #11, merging anything, splitting #70 and #72.
