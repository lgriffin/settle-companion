// Checks that stories.md still matches what Chapter 4 says about the set.
// It tests the exhibit, not the product, so `npm test` does not run it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const text = readFileSync(new URL("./stories.md", import.meta.url), "utf8");
const stories = text.split(/^## Story \d+$/m).slice(1);
const ids = [...text.matchAll(/^## Story (\d+)$/gm)].map((match) => Number(match[1]));

// The ids of every story whose text matches the pattern.
function storiesAbout(pattern: RegExp): number[] {
  return ids.filter((_, index) => pattern.test(stories[index] ?? ""));
}

describe("the hundred stories", () => {
  it("holds one hundred stories, numbered in order", () => {
    expect(ids).toEqual(Array.from({ length: 100 }, (_, index) => index + 1));
  });

  it("is well formed: template, criteria, edge case, and cross-references", () => {
    for (const story of stories) {
      expect(story).toMatch(/As an? .+, I want .+, so that .+\./);
      expect(story.match(/^- /gm)?.length).toBe(3);
      expect(story).toMatch(/^Edge case: /m);
      expect(story).toMatch(/^Related: story \d+/m);
    }
  });

  it("has no two stories that want the same thing", () => {
    const wants = stories.map((story) => /I want (.+), so that/.exec(story)?.[1]);
    expect(new Set(wants).size).toBe(100);
  });

  it("never mentions chargebacks or the provider's fees", () => {
    expect(storiesAbout(/chargeback|\bfees?\b/i)).toEqual([]);
  });

  it("mentions refunds in two matching stories and one that issues a refund", () => {
    expect(storiesAbout(/refund/i)).toEqual([27, 37, 44]);
  });

  it("assumes a payout equals its invoices in three stories", () => {
    expect(storiesAbout(/I want .*(total equals the payout|equals the total|exactly the payout)/)).toEqual([1, 4, 9]);
  });

  it("handles a payout that is not fully paid in two stories that disagree", () => {
    expect(storiesAbout(/arrives short|fully matched or rejected/)).toEqual([23, 58]);
  });

  it("proposes unrequested features within the first twenty", () => {
    expect(storiesAbout(/I want .*(forecast|mobile app|offered financing|tax export)/)).toEqual([12, 14, 17, 19]);
  });

  it("has reached a referral scheme by story sixty", () => {
    expect(storiesAbout(/I want .*referral scheme/)).toEqual([60]);
  });
});
