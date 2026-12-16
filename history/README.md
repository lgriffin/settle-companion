# history/

Earlier versions from the story, kept on purpose. Nothing here is part of the
product, and `npm test` does not run it. Each folder is an exhibit: defective
code as the book shows it, the tests that were generated from that code, and
tests derived from the requirement.

| Folder | From | What it holds |
|---|---|---|
| `first-slice/` | Chapter 1, Listing 1.1 | `handler.ts` is the ingestion handler exactly as the agent generated it on Tuesday, February 3, 2026. It fetches one page, stores it, and never reads `hasMore`. The live path it names, `services/ingestion/handler.ts`, now holds the April 2026 rebuild. |
| `stop-sketch/` | Chapter 2, Listing 2.1 | `handler.ts` is Sarah's sketch of Friday, February 13, 2026, unchanged: the same handler rewritten so that it stops instead of saving a partial report. It was never switched on. The April rebuild at `services/ingestion/handler.ts` fetches pages the same way and stores a `CompleteReport` (Listing 8.2) through the store's one write. |
| `hundred-stories/` | Chapter 4, Section 4.1 | `stories.md` is the set of one hundred user stories the requirements agent drafted from a single sentence. Its `README.md` lists the 22 Marcus marked as valuable and what is wrong with the set. It holds text, not code. |
| `mirror-test/` | Chapter 8, Listing 8.1 | `fees.ts` is the fee calculation that rounds down, and `fees.test.ts` is the generated test that asserts 57 because the function returned 57. The listing shows both files in one block; here they are two files. The corrected function is `services/matching/fees.ts`. |

`stop-sketch/` is not an exhibit of a failure, so it has no command of its own.
Its three tests pass:

```
npx vitest run --config history/vitest.config.ts history/stop-sketch
```

## Running an exhibit

```
npm run first-slice
npm run mirror-test
```

Each command runs two kinds of test and prints them side by side:

- `*.test.ts`: tests generated from the code. They all pass.
- `*.requirement.test.ts`: tests derived from a written requirement. They fail.

The command exits 0 when that is what happened, because the failure is the
demonstration. It exits 1 if the exhibit stops showing it, for example if
someone "fixes" the handler in this folder.

## Files that are not listings

- `store-before-rebuild.ts` is the store as Listings 1.1 and 2.1 knew it, with
  a write that accepts any list of transactions. The live store's one write
  accepts only a `CompleteReport`, so neither listing could compile against it.
- `first-slice/db.ts` and `first-slice/provider/client.ts` forward Listing 1.1's
  two imports to that earlier store and to the live provider client, so the
  listing itself needs no change. `stop-sketch/db.ts` and
  `stop-sketch/provider/client.ts` do the same for Listing 2.1.
- `stop-sketch/handler.test.ts` holds one test each for REQ-ING-001,
  REQ-ING-003 and REQ-ING-004, written from the requirements. The sketch
  passes all three.
- `first-slice/handler.test.ts` holds eleven tests in the spirit of the eleven
  the book describes. The book does not show them. They are written the way
  Chapter 8 says the originals were: a tidy fixture, a stand-in provider that
  always sends one complete page, and expected values that restate the code.
- `first-slice/handler.requirement.test.ts` holds one test for REQ-ING-003 and
  one for REQ-ING-001.
- `mirror-test/fees.ts` and `mirror-test/fees.test.ts` are the two halves of
  Listing 8.1, which shows both files in one block.
- `mirror-test/fees.requirement.test.ts` holds one test for REQ-MAT-010.
- `vitest.config.ts` is the test runner configuration for this folder.
