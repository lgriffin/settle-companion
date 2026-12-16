// services/dashboard/auth/route-guard.test.ts
import { describe, expect, it } from "vitest";
import { routes } from "../routes";

// Routes anyone may call without a session. This file sits in the auth
// directory, where every change gets the team's closest review.
const PUBLIC_PATHS = ["/health", "/login"];

describe("dashboard route table", () => {
  it("runs requireSession first on every route that is not public", () => {
    const unguarded = routes
      .filter((route) => !PUBLIC_PATHS.includes(route.path))
      .filter((route) => route.middleware[0] !== "requireSession")
      .map((route) => route.path);

    // An empty list passes. A failure prints the paths that need fixing.
    expect(unguarded).toEqual([]);
  });
});
