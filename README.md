# Settle: companion code for "The Agentic SDLC"

This repository is a minimum working version of Settle, the product that the
invented Settle team at Decies builds in *The Agentic SDLC: Governing AI Across
the Software Development Lifecycle*. Settle ingests payout reports from a
payment provider and matches each payout to the invoices it covers. It only
reads: it never moves money, and it never changes a customer's books without a
person approving.

**This repository currently covers Chapters 1 to 4.** Code for the later chapters
will be added as those chapters are finished.

Three things are here:

1. **Every TypeScript listing in Chapters 1 to 4**, at the path the listing names, with
   small real implementations of the files around it so that it compiles and runs.
2. **A working minimum product**: `packages/money`, `services/ingestion` and
   `services/matching`, wired end to end with an in-memory provider and an
   in-memory store. There is no database, no network call and no container.
3. **The evidence the book argues for**: written requirements, scenarios in the
   customer's language, unit tests whose expected values come from the
   requirement, and a check that fails
   when a requirement has nothing verifying it.

## Run it

You need Node.js 22.12 or later (it was built with Node 24 and npm 11).

```
npm install
npm run verify
```

| Command | What it does |
|---|---|
| `npm run typecheck` | Runs the TypeScript compiler in strict mode over every file. The test runner does not check types, so this is a gate of its own. |
| `npm test` | Runs the trusted unit tests with Vitest. |
| `npm run bdd` | Executes the Gherkin scenarios under `features/` with Cucumber. |
| `npm run trace` | The traceability check: every requirement has a test or a scenario, and no test cites a requirement that does not exist. |
| `npm run verify` | All four of the above, in that order. This is what CI runs. |
| `npm run first-slice` | Runs Listing 1.1 with eleven tests generated from the code (all pass) and two tests derived from the requirements (both fail). Exits 0 after explaining why. |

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

**The trace check** (`tools/requirements/trace.ts`) reads the ids from the
requirements, the unit tests and the scenario tags. It fails the build if a
requirement has no unit test and no scenario, if a test or scenario cites an id
that does not exist, or if a requirement is missing a field or does not have the
shape of the EARS pattern it claims. It prints a coverage table.

## Where each chapter's code is

Listings that are prompts, SQL, JSON or outlines are not in this repository.

| Chapter | Files | Try |
|---|---|---|
| 1 | Listing 1.1: `history/first-slice/handler.ts` | `npm run first-slice` |
| 2 | Listing 2.1: `history/stop-sketch/handler.ts`. Listing 2.4: `.github/pull_request_template.md` | `npx vitest run --config history/vitest.config.ts history/stop-sketch` |
| 3 | Listing 3.1: `governance/agents.yaml`. Listing 3.2: `governance/checks/agent-boundary.ts`. Listing 3.3: `governance/checks/seeded-failure.test.ts`. Listing 3.4: `governance/checks/dependency-route.ts` | `npx vitest run governance` |
| 4 | Listing 4.1: `governance/constraints.md`. Listing 4.2: `tools/requirements/validate-story.ts`. Listing 4.3: `tools/requirements/discovery-report.ts`. Also `requirements/*.md`, and the hundred stories of Section 4.1: `history/hundred-stories/stories.md` | `npm run trace`, `npx vitest run --config history/vitest.config.ts history/hundred-stories` |

The scenarios of Chapter 4 run against real code, so `services/` and
`packages/money` are here to support them. Later chapters build and explain that
code, and some comments and source lines name those chapters.

## Layout

```
packages/money/        amounts as whole minor units plus a currency code ("@settle/money")
services/ingestion/    the handler, the provider client and its in-memory fake, the store,
                       and the complete-report type
services/matching/     allocateFee, allocate, matchPayout and its invariants,
                       the caller that marks a payout needs_review, and approval
governance/            the policy files from the chapters, and checks/ that read them
tools/                 the requirements checks, and the runner for history/
requirements/          the EARS requirements
features/              the Gherkin scenarios and their step definitions
history/               earlier versions from the story, kept on purpose (see its README)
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

Parts of the product the book describes but does not show are this repository's
own minimal versions: `allocate`, the provider client, the fake provider, the store, the YAML
loader, the test data builders, the caller that marks a payout `needs_review`, and the approval step.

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

- Code that belongs only to Chapter 5 onward.
- No database, queue, HTTP server or deployment. `services/ingestion/db.ts` is
  an in-memory store.
- The policy files under `governance/` are copies of the book's listings. The
  checks read `agents.yaml`. `constraints.md` is there to be read by people.
