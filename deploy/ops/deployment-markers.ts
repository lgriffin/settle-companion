// deploy/ops/deployment-markers.ts
export interface DeploymentMarker {
  service: "payout-ingestion" | "matching-engine" | "dashboard";
  version: string;
  deployedAt: Date;
  summary: string; // what changed, in the words of the pull request
}

const HOUR_MS = 60 * 60 * 1000;

// Telemetry says what moved. A marker says what the team changed.
export function latestDeployment(
  markers: DeploymentMarker[],
  service: string,
  at: Date,
  windowHours: number,
): DeploymentMarker | undefined {
  const windowStart = at.getTime() - windowHours * HOUR_MS;
  const inWindow = markers.filter(
    (m) =>
      m.service === service &&
      m.deployedAt.getTime() >= windowStart &&
      m.deployedAt.getTime() <= at.getTime(),
  );
  // Newest first: the most recent change is the first suspect.
  inWindow.sort((a, b) => b.deployedAt.getTime() - a.deployedAt.getTime());
  return inWindow[0];
}
