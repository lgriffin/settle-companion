# Settle: companion code for "The Agentic SDLC"

This repository is a minimum working version of Settle, the product that the
invented Settle team at Decies builds in *The Agentic SDLC: Governing AI Across
the Software Development Lifecycle*. Settle ingests payout reports from a
payment provider and matches each payout to the invoices it covers. It only
reads: it never moves money, and it never changes a customer's books without a
person approving.

Three things are here:

1. **Every TypeScript listing in the book**, at the path the listing names, with
   small real implementations of the files around it so that it compiles and runs.
2. **A working minimum product**: `packages/money`, `services/ingestion` and
   `services/matching`, wired end to end with an in-memory provider and an
   in-memory store. There is no database, no network call and no container.
3. **The evidence the book argues for**: written requirements, scenarios in the
   customer's language, unit tests whose expected values come from the
   requirement, property-based tests, mutation testing, and a check that fails
   when a requirement has nothing verifying it.

## Run it

You need Node.js 22.12 or later (it was built with Node 24 and npm 11).

```
npm install
npm run verify
```

| Command | What it does |
|---|---|
| `npm run typecheck` | Runs the TypeScript compiler in strict mode over every file. The test runner does not check types, so this is a gate of its own (Chapter 8). |
| `npm test` | Runs the trusted unit and property tests with Vitest and fast-check. |
| `npm run bdd` | Executes the Gherkin scenarios under `features/` with Cucumber. |
| `npm run trace` | The traceability check: every requirement has a test or a scenario, and no test cites a requirement that does not exist. |
| `npm run verify` | All four of the above, in that order. This is what CI runs. |
| `npm run demo` | Ingests a three-page payout report, matches it, and shows a partial report being stopped with nothing stored. |
| `npm run first-slice` | Runs Listing 1.1 with eleven tests generated from the code (all pass) and two tests derived from the requirements (both fail). Exits 0 after explaining why. |
| `npm run mirror-test` | The same demonstration for the fee calculation of Listing 8.1. |
| `npm run mutation` | Mutation testing with Stryker over the money, ingestion and matching code. Takes about 20 seconds. Not part of `verify`. |

## How the requirements, scenarios, tests and trace check fit together

The first slice in Chapter 1 had eleven passing tests and 94% line coverage, and
it discarded every partial report for four days. Its tests were derived from the
code, so they described the code. This repository is arranged so that the
evidence comes from somewhere else.

**Requirements** live in `requirements/*.md` and are written in EARS, the Easy
Approach to Requirements Syntax. EARS gives every requirement one of five shapes:

| Pattern | Shape |
|---|---|
| Ubiquitous | The *system* shall *response*. |
| Event-driven | When *trigger*, the *system* shall *response*. |
| State-driven | While *state*, the *system* shall *response*. |
| Unwanted behavior | If *condition*, then the *system* shall *response*. |
| Optional feature | Where *feature is present*, the *system* shall *response*. |

Each requirement has a stable id such as `REQ-ING-003`, its pattern, its source
(a chapter, a constraint in `governance/constraints.md`, or Appendix C of the
provider's integration guide) and its owner in the story.

**Scenarios** live in `features/*.feature`. They are written in Gherkin, in the
words a bookkeeper would use, and each is tagged with the requirement ids it
exercises (`@REQ-MAT-005`). The step definitions in `features/steps/` drive the
real code.

**Unit tests** sit beside the code as `*.test.ts`. Each is named for a behavior
and cites the requirement it verifies. On money paths, every expected value is
written out by hand from the requirement or from a worked example in the book,
with a comment that shows the arithmetic. No expected value is produced by
calling the code under test.

**Property tests** state a rule that must hold for every valid input and let
fast-check hunt for a counterexample. `services/matching/matcher.properties.test.ts`
is Listing 8.3, Elena's rule that nothing vanishes.

**The trace check** (`tools/requirements/trace.ts`) reads the ids from the
requirements, the unit tests and the scenario tags. It fails the build if a
requirement has no unit test and no scenario, if a test or scenario cites an id
that does not exist, or if a requirement is missing a field or does not have the
shape of the EARS pattern it claims. It prints a coverage table.

**Mutation testing** asks the opposite question: would the tests notice if the
code were broken? The first run here found that a mutant which deleted the
"no cursor" stop in the ingestion handler survived, because the tests only
checked that an error named the payout. The tests now also check that ingestion
stops asking for pages. `services/matching/matcher.survivors.test.ts` holds the
other tests written for survivors that mattered.

## Where each chapter's code is

Listings that are prompts, SQL, JSON or outlines are not in this repository.

| Chapter | Files | Try |
|---|---|---|
| 1 | Listing 1.1: `history/first-slice/handler.ts` | `npm run first-slice` |
| 2 | Listing 2.1: `history/stop-sketch/handler.ts`. Listing 2.4: `.github/pull_request_template.md` | `npx vitest run --config history/vitest.config.ts history/stop-sketch` |
| 3 | Listing 3.1: `governance/agents.yaml`. Listing 3.2: `governance/checks/agent-boundary.ts`. Listing 3.3: `governance/checks/seeded-failure.test.ts`. Listing 3.4: `governance/checks/dependency-route.ts` | `npx vitest run governance` |
| 4 | Listing 4.1: `governance/constraints.md`. Listing 4.2: `tools/requirements/validate-story.ts`. Listing 4.3: `tools/requirements/discovery-report.ts`. Also `requirements/*.md`, and the hundred stories of Section 4.1: `history/hundred-stories/stories.md` | `npm run trace`, `npx vitest run --config history/vitest.config.ts history/hundred-stories` |
| 5 | Listing 5.1: `docs/adr/0001-three-services-one-database.md`. Listing 5.2: `governance/design-constraints.yaml`. Listing 5.3: `governance/checks/design-gate.ts`. Listing 5.4: `governance/checks/review-trigger.ts` | `npx vitest run governance` |
| 6 | Listing 6.3: `services/matching/allocate.ts`. Listing 6.4: `services/matching/matcher.ts` | `npx vitest run services/matching` |
| 7 | Listing 7.1: `services/dashboard/auth/route-guard.test.ts`. Listing 7.2: `governance/review-tiers.yaml`. Listing 7.3: `governance/checks/classify.ts`. Listing 7.4: `services/matching/settled-total.ts` | `npx vitest run services/dashboard governance` |
| 8 | Listing 8.1: `history/mirror-test/`. Listing 8.2: `services/ingestion/provider/complete-report.ts`. Listing 8.3: `services/matching/matcher.properties.test.ts`. Listing 8.5: `tools/test-value.ts`. The April rebuild that Section 8.3 describes: `services/ingestion/handler.ts` and `services/ingestion/db.ts` | `npm run mirror-test`, `npm run demo`, `npm run bdd`, `npm run mutation` |
| 9 | Listing 9.1: `tools/flow/wip-limit.ts`. Listing 9.3: `tools/flow/build-stability.ts`. Listing 9.4: `governance/scope.yaml`. Listing 9.5: `tools/flow/measure-flow.ts` | `npx vitest run tools/flow` |
| 10 | Listing 10.1: `deploy/canary/verdict.ts`. Listing 10.5: `deploy/checks/config-ownership.ts` | `npx vitest run deploy` |
| 11 | Listing 11.1: `deploy/ops/deployment-markers.ts`. Listing 11.3: `deploy/ops/remediation-gate.ts`. Listing 11.5: `deploy/ops/investigation-rule.ts` | `npx vitest run deploy/ops` |
| 12 | Listing 12.2: `tools/sweep/orphaned-tests.ts`. Listing 12.3: `services/matching/posting/shadow-compare.ts`. Listing 12.4: `governance/checks/dependency-justification.ts` | `npx vitest run tools/sweep` |
| 13 | Listing 13.1: `tools/metrics/survival.ts`. Listing 13.3: `tools/metrics/attention.ts` | `npx vitest run tools/metrics` |
| 14 | Listing 14.2: `tools/provenance/check.ts` | `npx vitest run tools/provenance` |
| 15 | Listing 15.1: `governance/checks/handoff-gate.ts`. Listing 15.2: `governance/trust-gradients.yaml`. Listing 15.3: `tools/metrics/boundary-signal.ts` | `npx vitest run governance tools/metrics` |

## Layout

```
packages/money/        amounts as whole minor units plus a currency code ("@settle/money")
services/ingestion/    the handler, the provider client and its in-memory fake, the store,
                       the complete-report type, and normalizePayout
services/matching/     allocateFee, allocate, matchPayout and its invariants, fees,
                       the caller that marks a payout needs_review, and approval
services/dashboard/    the route table and the test that guards it (nothing else)
governance/            the policy files from the chapters, and checks/ that read them
deploy/                the canary rule, the config ownership check, the operations gates
tools/                 requirements, flow, metrics, sweep and provenance scripts
requirements/          the EARS requirements
features/              the Gherkin scenarios and their step definitions
history/               earlier versions from the story, kept on purpose (see its README)
demo/                  the runnable walk-through
```

## Where this repository differs from the book's listings

The listings are copied unchanged, with these exceptions. Each is the smallest
change that lets the listing work inside one repository.

- **Listing 1.1** names `services/ingestion/handler.ts`, and so does Listing 2.1.
  The live path holds neither. It holds the handler as rebuilt in April 2026,
  which Chapter 8 describes in Section 8.3 and does not show: it fetches pages
  as Listing 2.1 does, builds a `CompleteReport` with `fromPages` (Listing 8.2),
  and stores it through the store's one write, which accepts only that type.
  Listing 1.1 is unchanged in `history/first-slice/handler.ts` and Listing 2.1
  is unchanged in `history/stop-sketch/handler.ts`. Both compile against
  `history/store-before-rebuild.ts`, the store with the write they call.
- **Listing 6.3** (`services/matching/allocate.ts`) is unchanged, and the file
  continues below it with `allocate`, which Listing 6.4 imports and the book
  describes without showing.
- **Listing 8.1** shows two files in one block. They are split, with no other
  change, into `history/mirror-test/fees.ts` and
  `history/mirror-test/fees.test.ts`. The live `services/matching/fees.ts` is
  the corrected function, which rounds to the nearest cent.

Parts of the product the book describes but does not show are this repository's
own minimal versions: `allocate`, `normalizePayout`, the provider client, the fake provider, the
store, the dashboard route table, the YAML loader, the test data generators, the
caller that marks a payout `needs_review`, and the approval step.

Two matching rules that the listings do not show are stated in the chapters
and implemented in `allocate`:

- A transaction is matched to an invoice by the provider's invoice reference
  only, never by amount. A transaction that names no invoice, an unknown one,
  or one that is not open is shown as unmatched (Chapter 6, Section 6.5;
  REQ-MAT-008).
- When two invoices are equally the largest, the rounding remainder of the fee
  goes to the one with the lowest invoice id. Elena decides this in Chapter 8,
  Section 8.4, and it is constraint C-08. `allocate` sorts the matched invoices
  by id before it calls `allocateFee` (Listing 6.3), which keeps the first of
  equals.

## What is not here

- No database, queue, HTTP server or deployment. `services/ingestion/db.ts` is
  an in-memory store.
- No dashboard beyond its route table.
- `packages/retry`, migrations and the provenance manifests are not built.
- The policy files under `governance/` are copies of the book's listings. The
  checks read `agents.yaml`, `design-constraints.yaml`, `review-tiers.yaml` and
  `scope.yaml`. `trust-gradients.yaml` and `constraints.md` are there to be read
  by people.
