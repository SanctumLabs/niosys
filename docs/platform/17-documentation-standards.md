> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Documentation standards for the platform

The `/engineering:documentation` skill is not installed in this session; this follows the same intent: docs are
code, owned, tested, and short enough to stay true. The failure we are correcting is documentation drift: barua-pepe's README
describes things that do not exist (BAR-038), ujumbe's README, Makefile and Dockerfile are stale (UJU-027), niosys's docs folder holds only assets.

## 1. What every repository must contain

| Artefact | Location | Standard |
|---|---|---|
| README | `README.md` | What it is, how to run it locally in one command, how to run tests, links to the rest. Every command in it is executed by a docs test in CI |
| Architecture overview | `docs/architecture/overview.md` | Context diagram, components, data model, main flows, failure behaviour, trade-offs. Updated in the same PR as the code that changes it |
| Decision records | `docs/adr/NNNN-title.md` | MADR format: context, options, decision, consequences, status. Immutable once accepted; superseded by a new record |
| Contract documentation | generated from `notification-contracts` (OpenAPI, AsyncAPI, protobuf) | Never hand-written; published per version with examples |
| Operations runbooks | `docs/runbooks/` | One per alert: symptom, impact, diagnosis queries, mitigation, escalation, rollback. Linked from the alert |
| Configuration reference | `docs/configuration.md`, generated from the config schema | Every variable, default, whether secret, whether required in production |
| Security notes | `docs/security.md` | Threat model summary, trust boundaries, authn/authz, data classification, retention, key rotation |
| Test strategy | `docs/testing.md` | Pyramid, how to run each layer, invariants and where they are tested, fixtures policy |
| Contributing | `CONTRIBUTING.md` | Branching, commit convention, review bar (human review, green CI, tests that fail without the change), definition of done |
| Changelog | generated from conventional commits | semantic-release, declared explicitly |
| LICENSE | root | barua-pepe has none (BAR-038) |

## 2. Code-level documentation
- Public interfaces and ports (channel adapter, provider port, repository ports, state machine) carry doc comments stating
  the contract: preconditions, idempotency, error classes, thread-safety, whether they may block.
- State machines are documented by the transition table in code and a generated diagram; the CHECK constraint and the table are tested to agree.
- Comments explain why, not what. A comment that restates the next line is deleted (ujumbe PR #75's helper docstring is an example).
- Every non-obvious production decision links an ADR or an issue (for example the lease length, the retry budget per traffic class).
- No TODO without an issue number.

## 3. Docs as code
- Diagrams are text (Mermaid or PlantUML) in the repository, rendered in CI.
- Link check, spell check, and a docs test (referenced files, make targets, and environment variables exist) run on every PR.
- A change to behaviour, configuration, a contract, or a runbook-relevant metric fails review without the matching doc change.
- Generated docs (OpenAPI, AsyncAPI, config reference, changelog) are build artefacts, not edited by hand.

## 4. Ownership and lifecycle
- Each document names an owner (a team or role), has a "last verified" date, and is re-verified at each phase exit in `16-roadmap.md`.
- Planning documents (like this set) are marked **Proposed** until the decisions in `14-adr-index.md` are made; accepted decisions are copied
  into `docs/adr/` and the planning copy is marked superseded.
- Before the first production cut-over, runbooks are rehearsed in a game-day (broker down, provider down, worker kill, DLQ replay, key rotation, rollback to v2).

## 5. Where this review's documents live
- Platform-level documents: `docs/platform/` in niosys (the orchestrator is the natural home until `notification-contracts` exists; move them there when it does).
- Per-service documents: `docs/architecture/` in each repository (as-is design, findings, target design, cleanup plan, test strategy, open questions, issue index).
- These are discovery outputs. They describe a proposal and the state of the code on 2026-10-07; they are not accepted architecture.
