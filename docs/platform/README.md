> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.**

# Unified notification platform: planning documents

Platform-level documents for `niosys` (orchestrator), `ujumbe` (SMS gateway) and `barua-pepe` (email gateway), with `niosys-v2` as the
production reference being folded into `niosys`. They live here until a `notification-contracts` repository exists (see ADR P-3).

Start with [00-executive-summary.md](00-executive-summary.md).

| Document | Purpose |
|---|---|
| [00-executive-summary.md](00-executive-summary.md) | Verdict, what was done, decisions needed, limits of the review |
| [10-architecture-analysis.md](10-architecture-analysis.md) | Cross-service architecture analysis, v2 evidence, risks, options |
| [11-system-design.md](11-system-design.md) | Unified design and the reconciled Channel Gateway Contract v1 |
| [12-test-strategy.md](12-test-strategy.md) | Platform test strategy, invariants, quality gates |
| [13-code-review-summary.md](13-code-review-summary.md) | Consolidated review, independent verification, PR verdicts |
| [14-adr-index.md](14-adr-index.md) | Proposed platform-level decisions |
| [15-open-questions.md](15-open-questions.md) | Consolidated questions for humans, with defaults |
| [16-roadmap.md](16-roadmap.md) | Sequencing, critical path, entry gates for production traffic |
| [17-documentation-standards.md](17-documentation-standards.md) | Documentation standard for all repositories |
| [18-decision-log.md](18-decision-log.md) | Maintainer decisions of 2026-10-07 and 2026-10-08 and what each one changes |

Per-service documents: [niosys](../architecture/README.md),
[ujumbe](https://github.com/SanctumLabs/ujumbe/blob/claude/cool-hopper-zote46/docs/architecture/README.md),
[barua-pepe](https://github.com/SanctumLabs/barua-pepe/blob/claude/cool-hopper-zote46/docs/architecture/README.md).
