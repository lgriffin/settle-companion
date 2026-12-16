// Tests for Listing 10.1. The baseline is the one Chapter 10 gives: a stable
// p99 of 138 ms. The thresholds are the constants in the listing.
import { describe, expect, it } from "vitest";
import { canaryVerdict } from "./verdict";
import type { Sample } from "./verdict";

const stable: Sample = { payouts: 5000, errorRate: 0.002, p99LatencyMs: 138, memoryMb: 400, dbCallsPerPayout: 10 };
const healthy: Sample = { payouts: 300, errorRate: 0.002, p99LatencyMs: 140, memoryMb: 410, dbCallsPerPayout: 10 };

describe("canaryVerdict", () => {
  it("promotes a canary inside every threshold", () => {
    expect(canaryVerdict(healthy, stable)).toBe("promote");
  });

  it("holds when fewer than 300 payouts were seen: a quiet window is not a healthy one", () => {
    expect(canaryVerdict({ ...healthy, payouts: 299 }, stable)).toBe("hold");
  });

  it("holds on too little traffic even when what was seen looks bad", () => {
    expect(canaryVerdict({ ...healthy, payouts: 12, errorRate: 0.5 }, stable)).toBe("hold");
  });

  it("rolls back when the error rate is above 1.0 percent", () => {
    expect(canaryVerdict({ ...healthy, errorRate: 0.011 }, stable)).toBe("rollback");
  });

  it("does not roll back at an error rate of exactly 1.0 percent", () => {
    expect(canaryVerdict({ ...healthy, errorRate: 0.01 }, stable)).toBe("promote");
  });

  it("rolls back when p99 latency is more than 25 percent above stable", () => {
    // 138 ms x 1.25 = 172.5 ms. 172 is inside, 173 is outside.
    expect(canaryVerdict({ ...healthy, p99LatencyMs: 172 }, stable)).toBe("promote");
    expect(canaryVerdict({ ...healthy, p99LatencyMs: 173 }, stable)).toBe("rollback");
  });

  it("rolls back when memory is more than 20 percent above stable", () => {
    // 400 MB x 1.2 = 480 MB.
    expect(canaryVerdict({ ...healthy, memoryMb: 481 }, stable)).toBe("rollback");
  });

  it("rolls back when database calls per payout are more than 10 percent above stable", () => {
    // 10 calls x 1.1 = 11 calls.
    expect(canaryVerdict({ ...healthy, dbCallsPerPayout: 12 }, stable)).toBe("rollback");
  });
});
