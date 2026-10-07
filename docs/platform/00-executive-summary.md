> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Unified notification platform: discovery review (2026-10-07)

Status: **Proposed**. Planning, discovery and specification only. No product code was written, changed or committed.
Scope: `niosys` (orchestrator), `ujumbe` (SMS gateway), `barua-pepe` (email gateway), with `niosys-v2` (production, all
branches) as the reference to be folded into `niosys`.

## The short version

1. **The architecture is right; the implementations do not deliver it.** An orchestrator that owns preferences and
   routing, plus two provider gateways that know nothing about it, is the correct decomposition. But the platform's core promise
   (an accepted notification is durable and reaches a provable terminal state without duplicate sends) is not kept by any of
   the three services today. Review totals: 102 findings (10 P0, 46 P1, 39 P2, 7 P3), 109 GitHub issues filed.
2. **niosys-v2 stays production, and its delivery core must not be ported.** It works at scale, but its outbox claim, advisory
   locks, revert-to-PENDING and per-tick retries are patches around a design that cannot be correct (hazards H-01 to H-04).
   The fold-in is: port its domain model, schema, API and 14 production invariants; **rebuild** the delivery core on leases, a
   state machine and backoff; use a characterisation suite recorded against v2 as the safety net.
3. **Nothing should route production traffic through the new stack until the gates in `16-roadmap.md` section 4 pass.**
   Today niosys persists nothing and always replies "sent", ujumbe can lose and duplicate messages, and barua-pepe accepts default credentials.
4. **The three services speak three dialects.** Identifiers, states, events, errors and idempotency retention differ, and the brokers differ
   (ujumbe Kafka, barua-pepe RabbitMQ). The design reconciles them into one Channel Gateway Contract v1 owned in a schemas-only repository,
   with REST as the baseline binding and broker bindings per deployment (`11-system-design.md`).
5. **Several things need action this week**, independent of the larger plan (`16-roadmap.md` section 1): rotate the committed Nx token,
   establish whether ujumbe and barua-pepe are externally reachable, and land the small P0 fixes (ujumbe shared id and Twilio `date_sent=None`,
   barua-pepe default credentials).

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
| ADR index (15 proposed decisions) | `14-adr-index.md` |
| Consolidated open questions (17 platform questions, 43 per-service) | `15-open-questions.md` |
| Roadmap, critical path, entry gates | `16-roadmap.md` |
| Documentation standards | `17-documentation-standards.md` |
| GitHub issues: 109 new across three repos, 19 epics, sub-issue linked, labelled by severity, type, area and phase; none on niosys-v2 | issues in `SanctumLabs/niosys` (#1354 to #1390), `SanctumLabs/ujumbe` (#76 to #109), `SanctumLabs/barua-pepe` (#858 to #895) |

## Findings by repository

| | niosys | ujumbe | barua-pepe |
|---|---|---|---|
| Real maturity | prototype: build, test and lint fail as shipped; the consumer app does not compile (48 TypeScript errors); SMS is a stub that throws | thin prototype around Twilio; pipeline loses and duplicates | small, tidy accept-and-send service; nothing persisted, no results reported |
| Worst problems | no auth; send path persists nothing and always reports success; Kafka producer disconnects after one message; committed Nx token; 63 prod advisories | every API `Sms` shares one id; Twilio response without `date_sent` crashes after the provider accepted; double publish; Kafka auto-commit; no auth | default credentials accepted and validator blind to them; 5 s queue TTL expires accepted mail; SMTP attachments/HTML broken; no idempotency; no results |
| Epics / issues | 6 / 37 | 6 / 34 (+7 pre-existing) | 7 / 38 |

## Decisions I need from you (the full list is `15-open-questions.md`)

1. **Exposure and traffic (Q-PLAT-03).** Is ujumbe's API reachable from outside the cluster? Is barua-pepe running on default credentials? Is anything of the new stack taking real traffic? This decides whether two items are incidents rather than backlog.
2. **The committed Nx token (Q-PLAT-14).** Was the repository ever public? Who rotates it?
3. **Replace or coexist with niosys-v2 (Q-PLAT-02)**, and by when.
4. **Broker strategy (Q-PLAT-01).** What production actually runs, and do you want one platform broker? ujumbe is on Kafka, barua-pepe on RabbitMQ; this is cheapest to settle before the gateway consumer rewrites.
5. **Duplicate-versus-miss policy per traffic class (Q-PLAT-07).** In particular OTP.

## Limits of this review
- I independently verified 8 of the highest-impact claims (listed in `13-code-review-summary.md`); the other ~94 findings rest on the agents' cited evidence.
- Not run by anyone: Docker-dependent integration and e2e tests, niosys's native Kafka build, niosys-v2's own test suite, anything against real providers, and no production data or telemetry was available. Capacity numbers are assumptions.
- The `/engineering:testing-strategy`, `/engineering:code-review`, `/engineering:architecture`, `/engineering:system-design` and `/engineering:documentation` skills are not installed in this session
  (`ListSkills` and `SearchSkills` returned nothing for them). The work follows the same disciplines directly, and does not claim their output format.
- The GitLab MCP server requires authorisation and was not used.
- Not done, because they are outward-facing: comments or reviews on PRs, closing PR #11, editing the pre-existing ujumbe issues, and merging anything.
