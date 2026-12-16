// Tests for Listing 10.5. The passing entries are the four values of
// Listing 10.4 (deploy/config/payout-ingestion/resilience.yaml).
import { describe, expect, it } from "vitest";
import { ownershipProblems } from "./config-ownership";
import type { ConfigEntry } from "./config-ownership";

const today = new Date("2026-08-24T00:00:00Z");

const resilience: ConfigEntry[] = [
  {
    key: "circuit_breaker_failure_threshold",
    owner: "priya",
    rationale: "Five failed calls in 60 s means the provider is degraded",
    setBy: "human",
    reviewBy: "2026-11-20",
  },
  {
    key: "retry_max_attempts",
    owner: "priya",
    rationale: "Report fetch is safe to repeat; more than 3 hides an outage",
    setBy: "human",
    reviewBy: "2026-11-20",
  },
  {
    key: "retry_backoff_max_ms",
    owner: "sarah",
    rationale: "Agent's value, kept after checking against August traffic",
    setBy: "agent",
    reviewBy: "2026-09-22",
  },
  {
    key: "read_timeout_ms",
    owner: "priya",
    rationale: "Provider p99 for a payout report is 4 s; replaces 3847",
    setBy: "human",
    reviewBy: "2026-11-20",
  },
];

describe("ownershipProblems", () => {
  it("finds no problem with the resilience config of Listing 10.4", () => {
    // August 24 to November 20 is 88 days (limit 90 for a person's value);
    // August 24 to September 22 is 29 days (limit 30 for an agent's value).
    expect(ownershipProblems(resilience, today)).toEqual([]);
  });

  it("reports a value with no owner, no rationale and no review date", () => {
    const bare: ConfigEntry = { key: "read_timeout_ms", setBy: "agent" };
    expect(ownershipProblems([bare], today)).toEqual([
      "read_timeout_ms: no named owner",
      "read_timeout_ms: no rationale",
      "read_timeout_ms: no review date",
    ]);
  });

  it("does not accept a team or an agent as an owner", () => {
    const entry: ConfigEntry = { ...resilience[0], owner: "platform-team" };
    expect(ownershipProblems([entry], today)).toEqual(["circuit_breaker_failure_threshold: no named owner"]);
  });

  it("reports a review date that has passed", () => {
    const entry: ConfigEntry = { ...resilience[0], reviewBy: "2026-08-20" };
    expect(ownershipProblems([entry], today)).toEqual(["circuit_breaker_failure_threshold: review overdue"]);
  });

  it("gives an agent-set value 30 days at most, where a person's value gets 90", () => {
    // October 8 is 45 days after August 24.
    const byAgent: ConfigEntry = { ...resilience[2], reviewBy: "2026-10-08" };
    const byPerson: ConfigEntry = { ...resilience[0], reviewBy: "2026-10-08" };
    expect(ownershipProblems([byAgent], today)).toEqual(["retry_backoff_max_ms: review date too far out"]);
    expect(ownershipProblems([byPerson], today)).toEqual([]);
  });
});
