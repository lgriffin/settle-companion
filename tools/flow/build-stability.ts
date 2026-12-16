// tools/flow/build-stability.ts
export interface BuildResult {
  finishedAt: Date;
  passed: boolean;
}

export interface StabilityDecision {
  pauseAgents: boolean;
  reason: string;
}

export function checkBuildStability(
  mainBuilds: BuildResult[],
  now: Date,
  minSuccessRate: number, // 0.90, from governance/scope.yaml
  windowHours: number, // 48, from the same file
): StabilityDecision {
  const windowStart = now.getTime() - windowHours * 60 * 60 * 1000;
  const recent = mainBuilds.filter((b) => b.finishedAt.getTime() >= windowStart);

  // No builds means no evidence of instability, and no division by zero.
  if (recent.length === 0) {
    return { pauseAgents: false, reason: "no builds on main in the window" };
  }

  const passed = recent.filter((b) => b.passed).length;
  if (passed / recent.length < minSuccessRate) {
    return {
      pauseAgents: true,
      reason: `main passed ${passed} of ${recent.length} builds in ${windowHours} hours`,
    };
  }
  return { pauseAgents: false, reason: "main is stable" };
}
