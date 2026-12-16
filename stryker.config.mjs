// Mutation testing (Chapter 8, Section 8.4), run by `npm run mutation`.
// It is slow compared with the test suite, so it is not part of `npm run verify`.
// It covers only the critical paths: money, ingestion and matching.
export default {
  testRunner: "vitest",
  vitest: { configFile: "vitest.config.ts" },
  mutate: [
    "packages/money/index.ts",
    "services/ingestion/handler.ts",
    "services/ingestion/normalize.ts",
    "services/ingestion/provider/complete-report.ts",
    "services/matching/allocate.ts",
    "services/matching/matcher.ts",
    "services/matching/fees.ts",
    "services/matching/settled-total.ts",
    "services/matching/review.ts",
    "services/matching/approval.ts",
  ],
  coverageAnalysis: "perTest",
  reporters: ["clear-text", "progress"],
  tempDirName: ".stryker-tmp",
  // The mutation tool rewrites tsconfig.json for its sandbox using a compiler
  // interface that the installed TypeScript version does not offer. This
  // repository's tsconfig.json needs no rewriting, so the tool is pointed at a
  // file name that does not exist, which makes it skip that step.
  tsconfigFile: "tsconfig.not-rewritten.json",
};
