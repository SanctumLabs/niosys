> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Cross-service roadmap and gates

Indicative only. Elapsed time assumes one engineer per service plus a platform lead (Q-PLAT-17); sizes come from the
per-service plans (S <= 3 days, M <= 2 weeks, L > 2 weeks). ujumbe's own plan sums to roughly 24 to 33 engineer-weeks; the niosys
and barua-pepe plans are of the same order. Treat the totals as a range to be re-estimated after the Phase 0 baselines exist, not a commitment.

## 0. Dates, milestones and what fits (decided 2026-10-07; reading to confirm, Q-PLAT-18)

Decisions: **consolidate first (option A).** niosys becomes the v2 baseline and the v2 repository is retired by **2026-10-31 (M1)**; the incremental port and cleanup of all three code bases targets **2026-12-31 (M3)**.
The core is rebuilt, and **nothing ships to production from niosys until the lock/lease core is built** (release gate, niosys #1400). "Retire" means the repository: production keeps running the v2 build until niosys passes the gates in section 4. A consequence the maintainer accepted: v2's lock hazards (including the likely cause of the September duplicate storms) stay in production until then.

Assumption (unconfirmed, Q-PLAT-17): one engineer per service plus a platform lead. Sizes are the per-service plan bands (S <= 3 days, M <= 2 weeks, L > 2 weeks). About 12 weeks remain to M3; 3.5 weeks to M1.

| Milestone | Date | Expected to be in | Not expected by then |
|---|---|---|---|
| **M1** | 2026-10-31 | **niosys:** Phase 0a (#1396): v2 `develop` imported with history, prototype removed, pipeline ported and green, v2 tagged and archived, release gate in place, hazard register and duplicate-race test started. **ujumbe:** Phase 0 baseline plus the small P0 fixes (#86, #89, #75 merged, #74 after changes). **barua-pepe:** Phase 0 hotfixes (#865 guard, #866, #867 to #872). **Platform:** open decisions closed, contract v0 drafted | niosys security foundations, durable accept, gateway integration |
| **M2** | 2026-11-30 | **niosys:** Phase 1 security foundations; Phase 3 started (lease relay, state machine, chaos harness #1379, #1380, #1382). **ujumbe:** Phase 1 complete; Phase 2 started (#70 split, broker port #111). **barua-pepe:** Phase 0 complete, Phase 1 started (contract, state store). **Platform:** contract v1 frozen; fake gateway and conformance kit | any gateway passing the conformance kit |
| **M3** | 2026-12-31 | **niosys:** lease core, state machine and chaos suite passing, which is what **unlocks shipping** (#1400); tenant-aware schema changes (#1369 remainder); REST adapters against the fake gateway; validity/expiry rule implemented. **ujumbe:** Phase 2 done (outbox, claim and lease, idempotent accept, state machine, broker port). **barua-pepe:** Phase 1 done (contract, idempotent accept, state, outbox), Phase 2 started | see next paragraph |

**What does not fit before 2026-12-31 (estimate, not a commitment).** ujumbe's own plan sums to roughly 24 to 33 engineer-weeks; Phases 0 to 2 are about 9 to 13 of them, so they fit only at the optimistic end and Phases 3 to 5 do not. barua-pepe Phases 0 and 1 are realistic, Phase 2 is partial. niosys needs about 3.5 weeks for Phase 0a, leaving about 8.5 weeks for security, the lease core and the chaos suite, which is tight but plausible; Phase 4 (preferences, routing, fallback, gateway results) and Phase 5 (limits, templates, observability, load, cut-over) are 2027 work. Also **not** in the end-of-December scope: the integrated three-service end-to-end, 2 weeks of shadow traffic, and per-tenant cut-over from the v2 deployment to niosys, which I expect in Q1 2027.

So end of December is enough for the port-and-cleanup foundations and the lock, and it is **not** enough for a verified, integrated platform with preferences and routing. It is also only as good as the staffing assumption. Options to pull more into M3, in order of cost to scope: drop marketing, push and WhatsApp from the first release; keep one provider per gateway (provider failover later); REST adapters only (broker bindings later; v2 callers need none); defer per-tenant quotas to Phase 5. Not recommended: skipping Phase 0a's release gate, or shipping before the chaos suite passes.

Risks specific to this plan: the v2 pipeline (Azure Pipelines) has not been analysed in depth; the freeze/hotfix path is undefined (Q-PLAT-22); the end-of-October milestone leaves production on the hazardous baseline for 2 more months; nothing in the plan reduces that exposure.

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
before the first tenant cut-over. This is a planning range derived from the agents' size bands; I would not quote it externally. Section 0 states what fits before 2026-12-31.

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
