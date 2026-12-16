// Tests for Listing 11.1, using the dates of the November 2026 incident:
// matching-engine 1.12.1 deployed Monday, November 23 at 14:32 UTC; the page
// came on Tuesday, November 24 at 2:47 AM.
import { describe, expect, it } from "vitest";
import { latestDeployment } from "./deployment-markers";
import type { DeploymentMarker } from "./deployment-markers";

const paged = new Date("2026-11-24T02:47:00Z");

const monday: DeploymentMarker = {
  service: "matching-engine",
  version: "1.12.1",
  deployedAt: new Date("2026-11-23T14:32:00Z"),
  summary: "new query path for the overnight batch",
};
const lastWeek: DeploymentMarker = {
  service: "matching-engine",
  version: "1.12.0",
  deployedAt: new Date("2026-11-17T10:00:00Z"),
  summary: "dashboard field",
};
const otherService: DeploymentMarker = {
  service: "dashboard",
  version: "2.4.0",
  deployedAt: new Date("2026-11-23T20:00:00Z"),
  summary: "new screen",
};

describe("latestDeployment", () => {
  it("finds Monday's deployment when asked what changed in the 24 hours before the page", () => {
    expect(latestDeployment([lastWeek, monday, otherService], "matching-engine", paged, 24)).toBe(monday);
  });

  it("finds nothing when the service did not change inside the window", () => {
    expect(latestDeployment([lastWeek, otherService], "matching-engine", paged, 24)).toBeUndefined();
  });

  it("returns the newest when several deployments fall inside the window", () => {
    expect(latestDeployment([lastWeek, monday], "matching-engine", paged, 24 * 14)).toBe(monday);
  });

  it("ignores a deployment made after the moment being asked about", () => {
    const later: DeploymentMarker = { ...monday, version: "1.12.2", deployedAt: new Date("2026-11-24T09:00:00Z") };
    expect(latestDeployment([later], "matching-engine", paged, 24)).toBeUndefined();
  });
});
