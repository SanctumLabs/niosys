> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Cross-service roadmap and gates

Indicative only. Elapsed time in sections 2 and 3 was written assuming one engineer per service plus a platform lead; the maintainer is the only engineer (D17), so those totals are lower bounds on calendar time and section 0 states what fits. Sizes come from the
per-service plans (S <= 3 days, M <= 2 weeks, L > 2 weeks). ujumbe's own plan sums to roughly 24 to 33 engineer-weeks; the niosys
and barua-pepe plans are of the same order. Treat the totals as a range to be re-estimated after the Phase 0 baselines exist, not a commitment.

## 0. Dates, milestones and what fits (confirmed 2026-10-08)

Decisions: **consolidate first (option A).** niosys becomes the v2 baseline and the v2 repository is retired by **2026-10-31 (M1)**. **2026-12-31 (M3) means shadow traffic can be handled** (D14). Staffing is **one engineer for all services** (D17). The core is rebuilt, and **nothing ships to production from niosys until the lock/lease core is built** (release gate, niosys #1400). "Retire" means the repository: production keeps running the v2 build until niosys passes the gates in section 4, with no hotfix path for v2 for now (D15). A consequence the maintainer accepted: v2's lock hazards (including the likely cause of the September duplicate storms) stay in production until then.

### 0.1 Capacity arithmetic (why I do not think the earlier scope fits)

The plan sizes are S <= 3 days, M <= 2 weeks, L > 2 weeks. ujumbe's own plan sums to roughly 24 to 33 engineer-weeks, and the niosys and barua-pepe plans are of the same order, so the full three-service plan is roughly 70 to 100 engineer-weeks. From 2026-10-08 to 2026-12-31 there are 12 calendar weeks, of which about 3.5 go to M1 (Phase 0a). One engineer therefore has about **8 working weeks after M1**, against a plan that is six to eight times larger. The earlier version of this section assumed one engineer per service plus a platform lead; that assumption is gone, so the earlier M2 and M3 scopes are withdrawn, not merely delayed.

On top of that, D16 and D21 add pipelines on GitLab and Bitbucket in all three repositories, **each running the whole test suite**, with GitLab also packaging (container and package registries) and publishing from the GitHub release tag (ADR P-17); small to write if they are thin wrappers over shared task targets, but running every suite three times multiplies CI time, cost and flaky-test noise, and D19 adds the self-contained-unit constraint to barua-pepe and the adapters (design rule from day one; packaging in Phase 5).

### 0.2 What M3 can mean for one engineer: shadow-capable niosys, gateways held back

Shadow traffic means copies of real v2 requests are processed by niosys, durably and idempotently, with the outcome compared against v2. At egress the recipient data is swapped for test accounts and the notification is really sent there (D23), so the shadow deployment needs working senders and provider credentials. For M3 those senders are the **baseline's own in-process ones** (the imported v2 code sends SMTP through nodemailer and SMS through an HTTP vendor client, `docs/architecture/09-v2-to-niosys-fold-in.md` rows 11 and 12), which means M3 does **not** need ujumbe or barua-pepe to be rebuilt, and the gateways join at Phase 4. (I have read the fold-in analysis, not v2's running configuration.) My reading of M3, **confirmed on 2026-10-08 (D20)**:

| Milestone | Date | Expected to be in | Not in |
|---|---|---|---|
| **M1** | 2026-10-31 | **niosys:** Phase 0a (#1396): v2 `develop` imported with history, prototype removed, GitHub Actions build, test and image pipeline green (#1398; no deployment pipeline is ported, D25), v2 tagged and archived, release gate (#1400), hazard register and duplicate-race test (#1401). Nothing else | gateway work, mirror pipelines (#1403), anything on ujumbe or barua-pepe beyond what costs hours |
| **M2** | 2026-11-30 | **niosys:** Phase 1 minimum (auth, validated config, health/readiness) and the start of Phase 2 (contract v0, Postgres schema from v2, durable accept, v2 characterisation suite #1371). **ujumbe / barua-pepe:** only the small stand-alone P0 fixes already listed in section 1 (ujumbe #86, #89, PRs #75 and #74; barua-pepe #865) | gateway phases 1 to 5 |
| **M3** | 2026-12-31 (confirmed, D20) | **niosys:** v2-compatible ingest, lease-based relay and delivery state machine with the chaos suite passing (so the release gate can open), an egress swap to test accounts that fails closed (P-I14), and the tooling to compare shadow results with v2. **Capability** to handle shadow traffic, not two weeks of it | Gateways' reliable pipelines; real adapters; preferences and routing; per-tenant cut-over; mirror-pipeline tier 2 |

**What shadow at M3 does and does not validate.** It exercises ingest, durability, the lease relay, the state machine and the swap, using the baseline's direct senders. It does **not** exercise the end-state delivery path (niosys to ujumbe or barua-pepe to the provider), which is Phase 4 and later. Cutting over tenants on the strength of an M3 shadow would put an unshadowed path into production, so a second shadow round after the adapters exist is part of the cut-over plan (#1390).

**Even this is at the limit.** niosys Phases 1, 2 and 3 are sized M, L and L, i.e. more than 6 weeks before the characterisation suite, the sink and the comparison tooling, against about 8 working weeks after M1, with a bus factor of one, no second reviewer, and no slack for the hazards the import will uncover (Phase 0a is itself estimated at 3.5 weeks without having built the pipeline). I would plan on shadow capability in **January to February 2027** and treat 31 December as a stretch target for the niosys-only slice. I will not state a probability; the evidence is the size bands, which are estimates from the agents' inspection, not measurements.

### 0.3 Things that follow from one engineer

- **No second reviewer.** ADR P-15 asks for one human review on every PR. With one engineer, bots (CodeRabbit, Danger) and CI are the only independent check, so the **release gate (#1400) must be mechanical and not waivable by the person who owns the date.** That is the main reason to keep it as a CI-enforced check rather than a convention.
- **Bus factor of one on a production replacement.** The runbooks (`17-documentation-standards.md`) are the mitigation, and they are cheap to write while the knowledge is fresh.
- **Gateways stay as they are.** ujumbe and barua-pepe get no restructuring before M3. Their P0/P1 safety fixes (section 1) are cheap and stand alone; the reliable-pipeline rebuilds (ujumbe #78, barua-pepe #859) are 2027 work.

### 0.4 How shadow traffic reaches niosys and leaves it (decided D20 and D23)

Callers talk to v2, which is frozen with no hotfix path (D15), so v2 itself cannot tee requests. **The load balancer in front of v2 mirrors requests to niosys**, and the mirrored traffic is exactly v2's (maintainer, 2026-10-08). At egress the recipient data is swapped for test accounts and the notifications are sent there, to validate that everything works. Points that remain:
- v2 callers speak gRPC (`notification.v1.proto`), and the load balancer mirrors gRPC (confirmed, D26).
- A load balancer discards the mirror's response, and niosys never sees v2's response. Comparison therefore reads v2's own records (its notification and outbox rows, keyed by the request's identifiers) and niosys's recorded outcome, not the two responses.
- **"No duplicate will ever reach a real user" depends entirely on the egress swap.** Duplicate notifications are exactly the failure v2 had in September, so the swap is safety-critical code and has to fail closed: an allowlist of test recipients enforced at the last hop before the provider (not only where the swap is applied), a start-up refusal in shadow mode without the allowlist, coverage of every path that can carry a recipient (fallback channels, cc/bcc, reply-to, recipients inside templates and payloads), and a test that a real-looking recipient never reaches a provider (invariant P-I14). The shadow environment should use its own provider credentials and sender identities so its traffic is distinguishable and revocable.
- Sending production volume to a few test accounts has real costs: SMS fees at production volume, sender reputation and throttling for email (a separate sending domain is safer), and provider rate limits. These are residuals to size, not blockers.
- The shadow environment keeps real recipients for a configurable window, 7 days at present, and **no dedicated shadow store will be built** (D27). Retention for shadow data is therefore not worked on; it would be throwaway. (Q-PLAT-08 still governs the production design.)
- Mirroring must be fire-and-forget: niosys being slow or down must not affect v2.

Risks specific to this plan: Azure Pipelines is not ported (D25) and what deploys niosys to production is not stated (Q-PLAT-29), so the release gate has no known enforcement point; the end-of-October milestone leaves production on the hazardous baseline for two more months and there is no sanctioned fix path in that time (D15); one engineer is a single point of failure for both the date and the review.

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
- One engineer for all three services (D17): the section 3 range is calendar time with a team; for one person it is a multiple of that, and there is no second reviewer.
- Three CI platforms (D16): without the shared-task-target rule (ADR P-17) the pipelines drift and cost more than they protect.
- Re-estimation after Phase 0: the as-shipped state of niosys (build and tests do not run) may hide further work until the baseline is green.
