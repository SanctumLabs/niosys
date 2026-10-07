> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Cross-service roadmap and gates

Indicative only. Elapsed time assumes one engineer per service plus a platform lead (Q-PLAT-17); sizes come from the
per-service plans (S <= 3 days, M <= 2 weeks, L > 2 weeks). ujumbe's own plan sums to roughly 24 to 33 engineer-weeks; the niosys
and barua-pepe plans are of the same order. Treat the totals as a range to be re-estimated after the Phase 0 baselines exist, not a commitment.

## 0. Constraint from the maintainer: niosys fully replaces niosys-v2 by end of October 2026 (open conflict, Q-PLAT-18)

Today is 2026-10-07: about 3.5 weeks. The plan below needs roughly 4 to 5 months to a verified integrated platform, with 2 more weeks of shadow traffic, because the
delivery core is rebuilt (not ported), both gateways must implement the contract, and the entry gates in section 4 must pass before any traffic moves. Both cannot be true.

| Option | What October delivers | What it does not | Risk |
|---|---|---|---|
| **A. Consolidate (recommended)**: promote niosys-v2's production code (domain, schema, gRPC API, tasks) into the niosys repository as the new baseline, retire the v2 repository and pipeline, keep behaviour identical, get CI, secrets and images green; then replace the delivery core **in place** (lease claim, state machine, backoff) behind the characterisation suite and the P-I invariants, and integrate gateways and Kafka afterwards | One repository and one pipeline; no behaviour change, so no new production risk from the move itself; the broken niosys prototype is gone | Gateway integration, preferences and routing, Kafka ingest, lease-based claim: all after October | The v2 hazards (H-01 to H-04, including the likely cause of the September duplicates) move with the code until the rebuild lands; mitigate with the cheapest safe fix first (transaction-scoped claim, one relay) |
| B. Hold to the full plan, move the date | Everything in the gates, verified | The October date | Schedule |
| C. Full scope by October | A claim of completion | Verification; the gates would be waived | High: unverified code on the production path (R1) |

Option A changes the sequencing of the niosys epics: a "promote the v2 baseline" step comes first, and #1369 (Postgres schema from the v2 baseline) and #1371 (characterisation suite) become part of it or immediately follow. I have not filed or changed issues for this because it depends on your choice.

## 1. Do now (hours to days; low risk; each stands alone)

| Action | Issue | Why now |
|---|---|---|
| Move the Nx Cloud token to a CI secret (or drop remote caching), rotate it, add a secret scanner | niosys #1362 (P2: repo never public) | hygiene; the value stays in git history |
| ~~Decide whether ujumbe and barua-pepe are externally reachable~~ Answered: ujumbe internal-only; barua-pepe not on defaults. Keep authentication on ujumbe as P1 | ujumbe #91, barua-pepe #865 | latent, not live, exposure |
| Reject default credentials and fix `ENV`/`ENVIRONMENT` in barua-pepe; document that defaults are dev/test only | #865 (P1) | the production guard is inert |
| Fix shared `Sms` id and the `date_sent=None` crash in ujumbe, each with its own unit test | #86, #89 | P0, hour-scale fixes; the first loses messages |
| Fix PR #75's test and merge it; apply the #74 changes and merge it | PRs #75, #74 | #75 stops duplicate provider sends and charges |
| Close PR #11 as superseded by #71 (keep ideas in #71) | PR #11, #71 | stale, unmergeable |
| Merge the safe dependabot bump; do not merge v2's nx bump | niosys #1353; v2 PR 1 | |
| Add labels and an epic to ujumbe #67 to #73; split #70 and #72 | #67 to #73 | triage hygiene |

Done on 2026-10-07 at the maintainer's request: reviews posted on PRs #74, #75 and #11; labels and epic parents applied to ujumbe #67 to #73. Not done: closing PR #11, merging anything, splitting #70 and #72.

## 2. Tracks

```
Track P  Platform:     decisions (Q-PLAT-01..11) ─► contracts v0 ─► conformance kit + fake-gateway ─► contracts v1 freeze
Track N  niosys:       P0 baseline ─► P1 security ─► P2 contract/persist/ingest ─► P3 relay+state machine ─► P4 adapters/prefs/routing ─► P5 limits/templates/obs/cut-over
Track U  ujumbe:       P0 baseline ─► P1 stop loss (hotfixes) ─► P2 reliable pipeline ─► P3 lifecycle + contract v1 ─► P4 providers/compliance ─► P5 hardening
Track B  barua-pepe:   P0 stop-the-bleeding ─► P1 contract + state ─► P2 provider model + pipeline ─► P3 feedback/suppression ─► P4 security/tenancy ─► P5 ops ─► P6 tests/debt
Track V  v2 characterisation (parallel, needs only v2 + Docker): recorded fixtures ─► parity suite ─► shadow traffic
```

| Phase | niosys | ujumbe | barua-pepe | Output |
|---|---|---|---|---|
| 0 Baseline | #1354 (M): green CI, build, test, lint, secrets, image | #76 (M): CI, red tests, Dockerfile, dead code | #858 (M): credentials, TTL, SMTP/MIME, logging, image, CI, lock | every PR is gated and verifiable |
| 1 Safety | #1355: authn/z, config, health, logging | #77: ids, Kafka ack/TLS, provider mapping, stub default, auth | (in #858) | nothing unauthenticated, no known loss or double-publish |
| 2 Foundations | #1356 (L): Postgres, contract, durable accept, ingest | #78 (L): outbox, claim and lease, state machine, resilience | #859 (L): contract, idempotency, Postgres, outbox, native intake | accepted means durable, in every service |
| 3 Core | #1357 (L): lease relay, state machine, DLQ, chaos harness | #79 (L): callbacks, contract v1, STOP, E.164 | #860 (L): provider registry, attempt journal, attachments | each service passes the conformance kit |
| 4 Integration | #1358 (L): adapters, results, preferences, fallback | #80: providers, compliance, limits | #861/#862: feedback, suppression, tenancy | end-to-end in compose |
| 5 Hardening | #1359 (L): limits, templates, observability, load, cut-over | #81: PII, runtime upgrade, load | #863/#864: ops, tests, debt | SLOs, soak, shadow, cut-over |

## 3. Critical path
1. Decisions Q-PLAT-01, 04, 05, 07, 10 (days to weeks; owner time, not engineering time).
2. Phase 0 in all three repositories (parallel), because nothing else can be verified without CI.
3. Contract v0 (schemas, examples, fake-gateway, conformance kit): about 2 weeks of platform work, parallel with Phase 0.
4. niosys Phases 2 and 3 against the fake gateway; ujumbe Phases 2 and 3 and barua-pepe Phases 1 and 2 to pass the conformance kit (these are the long poles).
5. niosys Phase 4 adapters, then the integrated end-to-end, soak and chaos, then shadow traffic and cut-over.
Rough elapsed time with one engineer per service: about 4 to 5 months to an integrated end-to-end, then at least 2 weeks of shadow traffic
before the first tenant cut-over. This is a planning range derived from the agents' size bands; I would not quote it externally.

Shortening options, in order of cost to scope: drop marketing, push, and WhatsApp from the first release; defer provider failover (keep one provider per gateway
with the port in place); defer per-tenant quotas to Phase 5; build REST adapters only and defer the broker bindings (this depends on Q-PLAT-01).
Not recommended: skipping Phase 0, skipping the chaos harness, or routing traffic before the gates in section 4.

## 4. Entry gates for routing production traffic through the new stack

All must hold, per tenant and channel:
1. CI green and required on all three default branches; no critical or high production dependency advisories; no committed secrets.
2. Authentication on every endpoint; default credentials refused at start-up in production; stub providers refused.
3. P-I1 to P-I12 (`12-test-strategy.md` section 3) automated and green, including the 10 relays x 100k events test and the kill -9 test.
4. Each gateway passes the Channel Gateway Conformance Kit; niosys passes its consumer contract tests against both gateways.
5. v2 characterisation parity green except documented differences; shadow traffic clean for 2 weeks.
6. Soak (8 to 24 h) and load (2x expected peak) pass with zero loss and zero duplicates; the accepted-minus-terminal reconciliation query is zero.
7. Runbooks, dashboards, alerts, and a rehearsed rollback to v2.

## 5. Risks to the schedule
- Decisions not made (section 2 of `15-open-questions.md`): the broker and tenancy decisions gate the contract freeze.
- The delivery-core rebuild is larger than "port v2" implies (ADR P-10).
- barua-pepe gains a database it never had; ujumbe's consumer rewrite touches every worker.
- Compliance work (sender registration, DLT, 10DLC) has external lead times that engineering cannot shorten.
- Re-estimation after Phase 0: the as-shipped state of niosys (build and tests do not run) may hide further work until the baseline is green.
