> **Status: Proposed. Discovery output; this log records maintainer decisions and their consequences.**

# Decision log

Maintainer answers received 2026-10-07, after the discovery review, with what each one changes. Where an answer conflicts with
something else in the plan, the conflict is stated rather than resolved silently.

| # | Decision (maintainer, 2026-10-07) | Changes | Status |
|---|---|---|---|
| D1 | ujumbe's REST API is not reachable outside the cluster. In future it should be deployable as a **single unit**: a system that needs SMS deploys ujumbe, supplies configuration, and uses it | Authentication on ujumbe (#91) stays P1, not P0; adds ADR P-16 and ujumbe issue #112 (self-contained deployable unit); answers Q-PLAT-03 (first part) and Q-UJU-02 | Decided |
| D2 | barua-pepe is not running on its default credentials; the defaults are for local development and testing only | BAR-001 / #865 lowered P0 to P1 (misconfiguration risk, not live exposure; the inert production guard remains a defect); epic #858 lowered to P1; the review's P0 count is 9; answers Q-BAR-01 (partly: whether it carries real traffic is still unanswered) | Decided |
| D3 | niosys was never public, so the Nx token was never exposed | NIO-014 / #1362 lowered P1 to P2; rotation becomes hygiene (move to a CI secret, add a secret scanner); answers Q-PLAT-14 and Q-NIO-14 | Decided |
| D4 | niosys fully replaces niosys-v2, originally planned for end of October 2026 | **Superseded by D8 and D9 (the date moved and the meaning of "replace" was split into two milestones).** Resolved by agreeing the consolidate-first option | Resolved |
| D5 | The production broker is **Kafka**. All three services must be able to use RabbitMQ, Kafka, or another broker, by configuration. Start with Kafka | ADR P-4 decided (broker port in every service, Kafka first binding, conformance suite, in-memory binding); ujumbe issue #111; niosys #1386 and barua-pepe #878 retitled and rescoped; **barua-pepe moves from RabbitMQ to a Kafka-first port**; resolves D-1 in the system design. Note: niosys-v2 has no Kafka dependency on any branch (its queue branch uses RabbitMQ and Azure Service Bus) | Decided |
| D6 | A **missed message is worse than a duplicate** | **Reverses** the unknown-outcome default (ADR P-9): no more "hold after unknown" for OTP or "drop" for marketing. Reconcile, then **resend after a deadline**, capped, counted and alerted. Fallback may trigger on `UNKNOWN`. Test invariants P-I3 and P-I12 rewritten. Comments added on #93, #1380, #881. See the caution below | Decided |
| D7 | The September duplicate-delivery problem in v2 is real (duplicate notifications "constantly" sent), undocumented, and most likely lock contention | Upgrades my earlier inference from commit history to a confirmed event; the cause is still unverified. Consistent with hazards H-01 and H-02 (non-transactional `SKIP LOCKED`, session-level advisory locks over a pool) but not proven by this review. Q-PLAT-16 remains: the real record would let the characterisation suite reproduce it | Cause open |
| D8 | Agreed the recommended option: **retire niosys-v2 by end of October and use niosys as the new baseline** (consolidation first). niosys-v2's production code is imported into niosys, behaviour unchanged, and the v2 repository is retired | Milestone **M1 = 2026-10-31**. New epic niosys #1396 (Phase 0a) with children #1397 to #1401. "Retire" refers to the **repository**; production keeps running the v2 build until niosys passes the release gate (D10). Existing niosys issues re-sequenced (#1354, #1369, #1378) | Decided (dates confirmed 2026-10-08, see the note below) |
| D9 | Overall target for the changes (the incremental port and cleanup of all three code bases) moved to **end of December 2026**. **Redefined by D14**: the 2026-12-31 exit criterion is that shadow traffic can be handled | Milestone **M3 = 2026-12-31**. Scope-fit in `16-roadmap.md` section 0: it fits the foundations and the lock, not the full verified, integrated platform | Decided |
| D10 | The delivery core **has to be rebuilt** (agreed). Known cost accepted: the imported baseline carries v2's lock hazards for now. **Nothing ships until the lock is properly built in** | ADR P-10 agreed; niosys #1400 makes the rule mechanical (release gate); #1401 reproduces the duplicate race and registers the hazards | Decided |
| D11 | Nothing uses the niosys prototype. v2 in production uses **no transport/broker**: external services call its API, and a worker delivers by pulling from the outbox table. Azure Service Bus was never used | Answers Q-PLAT-20, Q-PLAT-21, Q-NIO-06. Replacing v2 needs API ingest only; broker ingest (#1378) is off the critical path and Kafka is new for the niosys side. Delete the ASB client; reject the RabbitMQ transport of `feat/queue-integration`. The prototype is replaced, not migrated | Decided |
| D12 | **Cap-and-alert guard confirmed** for resends. Refinement proposed (not final, can be left out): clients state how long a notification stays valuable; **no new attempt after it expires** (e.g. an OTP valid 5 minutes is not resent after 5 minutes); the timeout is optional and defaults apply; it does not cut across all notifications. Priorities differ per notification | Added to the contract and retry rules as an **optional** validity bound (comments on #1370, #1380, ujumbe #93, barua-pepe #881); test invariant P-I13; ADR P-9 refined; open question Q-PLAT-24 on defaults | Guard decided; expiry proposed |
| D13 | Watch the three discovery PRs for the maintainer's comments | Subscribed to niosys #1395, ujumbe #110, barua-pepe #896 | Done |
| D14 | **Dates confirmed (2026-10-08).** 31 October = repository consolidation. 31 December = "shadow traffic can be handled" | Q-PLAT-18 answered. M3 is redefined: its exit criterion is shadow-traffic capability, not "port and cleanup of all three code bases". My reading of what that includes is in the roadmap section 0 and was confirmed on 2026-10-08 (D20) | Decided |
| D15 | **No hotfix path for v2 is needed for now**; leave it | Q-PLAT-22 closed as "not required". Epic #1396's acceptance line "its hotfix path is documented" is dropped, and the break-glass proposal is withdrawn. Accepted consequence: if v2 misbehaves in production again (the September pattern), there is no sanctioned code fix, only operational mitigation, until niosys passes the gate | Decided |
| D16 | **Pipelines: GitHub Actions is the platform, and each repository is mirrored to GitLab and Bitbucket, so pipelines are needed there too** | Q-PLAT-23 answered. Adds ADR P-17, niosys #1403 (multi-platform CI) and a comment on #1398 (v2's Azure Pipelines is ported to GitHub Actions, not kept). Mirrors already exist as GitHub sync workflows in niosys and barua-pepe (ADR P-17 records what they do and two weaknesses). Open: whether the mirrors must run the heavy test tiers or only the fast tier (Q-PLAT-26), and where production deploys from | Decided; scope of mirror CI to confirm |
| D17 | **Staffing: the maintainer is the only engineer for all services**, "that should not be an issue" | Q-PLAT-17 answered. This contradicts the capacity assumption behind every date in the roadmap. The arithmetic and my recommendation are in `16-roadmap.md` section 0; I have recorded the answer, not agreed that it is no issue | Recorded; schedule risk raised |
| D18 | **Validity defaults:** 24 h general default; 5 min for OTP **only when declared**; expiry optional | Q-PLAT-24 answered. D12's validity bound moves from "proposed" to "decided as an optional feature with these defaults". ADR P-9 and `11-system-design.md` section 6 updated. Still open: the resend cap and alert thresholds | Decided |
| D19 | **Self-contained deployable unit also applies to barua-pepe and to niosys's adapters** | Q-PLAT-19 answered. ADR P-16 decided for all three; new barua-pepe #897 and niosys #1402. The adapters reading was confirmed on 2026-10-08 (D22) | Decided |
| D20 | **Dec 31 reading confirmed (2026-10-08): shadow-capable niosys only, gateways held to P0/P1 fixes. Requests from v2 will be mirrored by a load balancer** | Q-PLAT-25 answered. v2 callers speak gRPC (`notification.v1.proto`), so the mirroring load balancer must mirror gRPC (HTTP/2); the mirror's responses are discarded by a load balancer, so comparison must read v2's own records. New Q-PLAT-27 (details of the mirroring, and what shadow data may be stored) | Decided; mirroring details open |
| D21 | **Mirrors run the whole test suite. Mirrors do not deploy. GitLab also packages (container registry for applications, package registry for the adapter libraries); Bitbucket only runs pipelines, no packaging. Releases on the mirrors are "similar" to GitHub's** | Q-PLAT-26 answered. Supersedes the "fast tier only on mirrors" default in ADR P-17. The release statement conflicts with a one-way mirror if each platform makes its own release decision: my recommendation (release once on GitHub, mirror pipelines build and publish from that tag) is in ADR P-17 and needs your yes (Q-PLAT-28). Issues #1403, ujumbe #113 and barua-pepe #898 rewritten; new niosys #1404 | Decided; release mechanics to confirm |
| D22 | **"niosys's adapters" in #1402 means separately packaged adapter libraries** | Q-PLAT-19 residue closed. Adapters get their own package with its own version; GitLab's package registry is a publish target (D21) | Decided |

## Note on D8, D9 and D14: the two dates (confirmed 2026-10-08)

**2026-10-31** = repository consolidation (niosys becomes the v2 baseline, the v2 repository retired, no behaviour change). **2026-12-31** = shadow traffic can be handled.
The second is narrower in one way and wider in another than my earlier wording ("port and cleanup of all three code bases"): it is narrower because it names one outcome, and wider because shadow traffic needs a working, durable, v2-compatible niosys, which my roadmap had placed in 2027. Read together with D17 (one engineer), the only version of M3 I think can be met is the one in `16-roadmap.md` section 0: niosys alone, with the gateways held to their small P0/P1 fixes. That reading was confirmed on 2026-10-08 (D20).

## Caution on D6

"Missed is worse than a duplicate" sets the direction of failure, not a licence for unbounded duplication. niosys-v2's September incident
is exactly an unbounded duplicate storm, and it was serious enough to prompt weeks of patches. The design therefore keeps duplicates
**bounded and visible**: idempotency keys on every hop (so most retries produce no duplicate at all), a capped attempt count, a counter and alert
on resends after an ambiguous outcome, and no provider failover before reconciliation. The residual duplicate window is the gateway-to-provider hop when the
provider cannot look up by client reference.

Also note that this policy fixes the direction of an earlier review finding: ujumbe PR #75 removes a duplicate publish but, until #70
lands, leaves a window where a crash after commit loses the message. Under this policy that is the wrong failure mode to leave open, so #70 should follow #75 closely.

## Consequences by document

| Document | Change |
|---|---|
| `11-system-design.md` | Section 6 rewritten for D6; section 7 for D5; D-1 resolved; new section 15 for D1 |
| `14-adr-index.md` | P-4 and P-9 decided; P-14 and P-10 annotated for D4; new P-16 |
| `15-open-questions.md` | Q-PLAT-01, 02, 03 (partly), 07, 14, 17, 18, 19, 22, 23, 24, 25, 26 answered; new Q-PLAT-27 (load-balancer mirroring and shadow data) and Q-PLAT-28 (release authority on the mirrors) |
| `16-roadmap.md` | Section 0 rewritten: milestones M1 (2026-10-31) and M3 (2026-12-31), scope fit, what "retire" means |
| `12-test-strategy.md` | P-I3 and P-I12 rewritten |
| `13-code-review-summary.md`, `00-executive-summary.md` | counts and severities corrected |
| per-service `02-findings.md`, `06-open-questions.md`, `07-issues-filed.md` | severity rows and answers noted |
| `16-roadmap.md` | Section 0 rewritten for D14 and D17: M3 = shadow-capable niosys, capacity arithmetic, gateway work held to P0/P1; section 1 and section 5 updated |
| `14-adr-index.md` | P-9 validity decided (D18); P-16 decided for all three (D19); new P-17 multi-platform CI (D16) |
| `11-system-design.md` | Section 6 step 6 and section 15 updated |
