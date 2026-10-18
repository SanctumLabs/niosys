> **Status: Proposed. Discovery output dated 2026-10-07; not accepted architecture.** Describes the code as inspected on that date and a proposal for its replacement. Decisions are tracked in the ADR index and open-question log.

# Consolidated code review

Method: three read-only inspections (one per repository group), each producing a gap register with `path:line`
evidence; I then re-verified the highest-impact claims directly. Nothing was committed, no PR or pre-existing issue
was commented on, edited, or reviewed on GitHub. The `/engineering:code-review` skill is not installed in this session,
so the review follows the brief's checklist (correctness under failure, idempotency, ack ordering, security, tenancy,
PII, dependency health, tests that can actually fail) rather than that skill's template.

## 1. Totals

| Repo | Findings | P0 | P1 | P2 | P3 | Issues filed | Epics |
|---|---|---|---|---|---|---|---|
| niosys | 29 | 3 | 11 | 12 | 3 | 43 (37 from the review, 6 for the consolidation plan, #1396 to #1401) | #1354 to #1359, #1396 |
| ujumbe | 35 | 6 | 16 | 11 | 2 | 36 (+7 pre-existing, #67 to #73, now labelled and parented) | #76 to #81 |
| barua-pepe | 38 | 0 | 19 | 17 | 2 | 38 | #858 to #864 |
| **Total** | **102** | **9** | **46** | **40** | **7** | **117 new** | 20 |
| niosys-v2 (reference, no issues by instruction) | 17 hazards (H-01 to H-17), 14 invariants (I-1 to I-14) | | | | | 0 | |

Severity changes on 2026-10-07 from maintainer answers: BAR-001 P0 to P1 (default credentials are dev/test only, D2) and NIO-014 P1 to P2 (repository never public, D3). New issues from the answers: ujumbe #111 (broker port) and #112 (self-contained deployable unit); niosys epic #1396 (Phase 0a) with #1397 to #1401 for the consolidation. The new niosys issues are plan items, not review findings, so the finding counts are unchanged.

Browse by label: `is:issue label:"type:epic"`, `label:"severity:P0"`, `label:"phase:1"` in each repository.

## 2. What I re-verified myself

The agents marked every finding "Verified". I did not re-verify all 102. I checked these directly against the code:

| Claim | Result |
|---|---|
| BAR-001: default API credentials accepted; production validator checks only SMTP credentials | Confirmed (`app/config.py:63-64`, `:66-95`; `auth_service.py`) |
| BAR-002: validator reads `ENVIRONMENT`, the rest of the app reads `ENV` | Confirmed (`config.py` field `environment`; `logger.py:57,64,67`, `asgi_server.py:6`) |
| BAR-007: 5 s queue TTL with dead-lettering, pinned by a test | Confirmed (`queues.py:52`, `tests/tasks/test_queues_dlx.py`) |
| UJU-008: every `Sms` shares one id | Confirmed (`sms.py:20`: unannotated class attribute `id = Entity.next_id()` on a pydantic model, evaluated once) |
| NIO-003: Kafka producer disconnects after each produce | Confirmed (`KafkaProducerClient.ts` flush callback calls `disconnect()`) |
| NIO-014: read-write Nx Cloud token committed | Confirmed present (`nx.json:7`); value not copied anywhere; `keys/` holds only a README and `.gitignore` |
| v2 H-01: `FOR UPDATE SKIP LOCKED` run through `$queryRaw` with OFFSET paging | Confirmed at the call site (`outbox.read-repo.adapter.ts`), not shown to be transaction-scoped |
| Issue counts on GitHub | ujumbe 41 open = 7 existing + 34 new; matches |
| Broker facts | Confirmed from compose files (see section 6); this **corrects** the niosys agent's premise in Q-NIO-03 |

Everything else (about 94 findings) rests on the agents' evidence. Each cites `path:line`, so each can be checked
cheaply, and the P0/P1 issues are written with acceptance criteria that would fail if the claim were wrong.
Not run by anyone: Docker-dependent integration and e2e tests, niosys's native Kafka build, v2's own suite, anything
against real providers (Twilio, SendGrid).

## 3. The nine P0 findings

BAR-001 (default credentials accepted; production guard inert) was P0 in the first pass and is now **P1** (D2: defaults are for local development and tests only, no deployment runs on them; the defect stands as a misconfiguration risk, #865).

| ID | Repo | Finding | Issue |
|---|---|---|---|
| NIO-001 | niosys | No authentication or authorisation on any endpoint | #1366 |
| NIO-002 | niosys | Send path is fire-and-forget, persists nothing, always reports success | #1377 |
| NIO-003 | niosys | Kafka producer disconnects after the first message; no confirmation; no outbox | #1379 |
| UJU-002 | ujumbe | Every received message publishes `SmsSubmitted` twice (double provider send) | #68, PR #75 |
| UJU-003 | ujumbe | Kafka auto-commit on; the explicit commit path is broken | #69 |
| UJU-004 | ujumbe | Dual write; content unique constraint used as "idempotency" | #70 |
| UJU-008 | ujumbe | All API-created `Sms` share one id; only the first per process persists | #86 |
| UJU-009 | ujumbe | Realistic Twilio response (`date_sent=None`) crashes after the provider accepted; redelivery re-sends | #89 |
| UJU-035 | ujumbe | Provider call is non-transactional: no claim, lease, or reconcile | #93 |

## 4. Themes (by how many repos they hit)

| Theme | niosys | ujumbe | barua-pepe | Representative issues |
|---|---|---|---|---|
| No durable accept / no outbox | yes | partial | yes | #1377, #93, #876/#877 |
| No idempotency | yes | wrong (content constraint) | yes | #1377, #70, #875 |
| Retry and unknown-outcome handling absent or unsafe | yes | yes | yes | #1380, #93/#94, #881 |
| No service authentication or tenant model | yes | yes | shared Basic + defaults | #1366, #91, #865/#888 |
| No outbound result contract; no delivery-state reporting | n/a | partial | yes | #1384, #100, #874 |
| PII in logs or results | yes | yes (incl. DB audit trigger) | yes | #1376, #106, #889 |
| CI red or never ran | yes | yes | yes | #1360, #82, #871 |
| Build or image cannot be reproduced | yes (node:14, wrong presets) | stale Dockerfile | `pipenv lock -r` removed; lock does not resolve | #1361/#1364, #84, #870/#873 |
| Dependency advisories, end-of-life runtimes | 63 prod advisories (3 critical) | Python 3.10/3.14 mismatch | `ecdsa`, urllib3, werkzeug | #1363, #107, #873 |
| Tests that cannot fail, or pin a bug | `expect(true)` | PR #75's test | 5 s TTL test | #1361, #83, #893 |
| Compliance (STOP, unsubscribe, sender registration) absent | n/a | yes | yes | #98/#104, #886/#887 |

## 5. Assessment of the existing ujumbe issues and PRs

The seven pre-existing issues (#67 to #73) are well evidenced (the ujumbe agent verified each against the code). They had
no labels, assignees, milestone, comments, or epic; **labels and epic parents were applied on 2026-10-07** (not split or edited otherwise). Several are scoped wrongly, as below.

| # | Assessment | Where it sits now |
|---|---|---|
| #67 sender optional | AC1-3 are done by PR #74; the "provider-neutral originator policy" half belongs with #72 | Phase 1 |
| #68 single publish | Correct and P0; PR #75 fixes the publish, not the retry criterion, which needs #70 | Phase 1 |
| #69 Kafka ack | Insufficient as written: also needs TLS/SASL wiring (#87), producer delivery visibility (#88), rebalance commit | Phase 1 |
| #70 atomic intent, idempotent retries | Too big; split into idempotency key, outbox and relay, and dispatch claim (the last is #93) | Phase 2 |
| #71 callbacks | Good; absorbs PR #11's ideas; needs signature verification and monotonic projection | Phase 3 |
| #72 provider-neutral lifecycle | Over-scoped; decompose into canonical model, port, Twilio adapter, second adapter | Phase 4 |
| #73 test environment | Insufficient: the cause is not only Python 3.14; `poetry install` fails on every `develop` push, gevent fails on 3.13, psycopg2 needs headers on 3.11 | Phase 0 |

| PR | Verdict | Why |
|---|---|---|
| #74 senderless (fixes #67) | **Merge after changes** | Right layer and real behaviour tests; silently drops the only duplicate guard for NULL-sender rows (resolve explicitly, do not add a partial index, since that would re-impose #70's bug); no check that the messaging-service SID is configured; downgrade raises `NotImplementedError`; five copy-pasted dict blocks should be one mapper; needs a rollout order (migration, consumers, producers) |
| #75 single submission event (fixes #68) | **Merge soon, after small changes** | The production fix is correct and is a duplicate-charge fix; its test calls a pass-through helper with a mock and cannot fail if the bug returns; it deleted the old skipped worker test; retry safety still depends on #70, so do not close #68 as "exactly once" |
| #11 delivery status (draft, 2023) | **Close**, superseded by #71 | 140 files, base 2.5 years old, replaces the Kafka stack with a private package, unauthenticated JSON webhook (Twilio posts form-encoded), consumer is a copy of the wrong worker, status can regress; salvage ideas into #71 |
| niosys #1353 dependabot `fast-uri` | **Safe to merge** | 3-line transitive dev-dependency lock change; red checks come from deprecated Actions, not the change |
| niosys-v2 #1 dependabot nx 22.7.10 | **Do not merge** | one-line bump on the stale `main`; would break the toolchain |

#74 and #75 merge cleanly together (disjoint files). Neither changes the 10 pre-existing unit failures. Both fail only
the repo-wide Lint check, which fails on every `develop` push.
Both PRs were authored by automation (`codex/*` branches) with ticked checklists that are not true and no human
review; the review bar needs to be written down (Q-UJU-11).
Full detail is in `https://github.com/SanctumLabs/ujumbe/blob/claude/cool-hopper-zote46/docs/architecture/08-pr-review.md`. Reviews were posted on PRs #74, #75 and #11 on 2026-10-07 at the maintainer's request, as `COMMENT` reviews (own-PR rule: no request-changes). Nothing was closed or merged. The #75 review additionally notes that, under the maintainer's policy that a missed message is worse than a duplicate, the loss window #75 leaves open until #70 makes #70 more urgent.

## 6. Corrections to agent output

- The niosys agent's Q-NIO-03 says "siblings already ship RabbitMQ in their compose files". True of barua-pepe only.
  ujumbe's compose runs Kafka, Zookeeper, a schema registry and Kafka UI; its only Celery/RabbitMQ references are dead code
  (issue #85). niosys has RabbitMQ, Kafka and Redis clients and a Cockroach/Redis-cluster compose. niosys-v2's queue branch uses RabbitMQ (and has an
  Azure Service Bus client). The broker is therefore an open decision (Q-PLAT-01), not a settled one.
- The v2 "incident" in September is inferred from commit messages (dates 2025-09-24 to 2025-09-29), not from an incident record.
- The v2 cron-config bug on `feat/queue-integration` was not reproduced by my search and should be re-checked before the branch is rejected on that basis.

## 7. Recommended order of attack (detail in `16-roadmap.md`)

Hours to days: move the Nx token to a CI secret and add a secret scanner (#1362, now P2); land #86 and #89 (ujumbe P0 one-liners behind unit tests); land #865 (barua-pepe production guard; now P1); merge #1353 and PR #75
(after its test fix); close PR #11.
Then restore CI and builds in all three repositories in parallel, because nothing else can be verified without it.
