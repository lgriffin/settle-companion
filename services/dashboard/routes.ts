// services/dashboard/routes.ts
// The dashboard's route table. Each entry names its path and the middleware
// that runs before its handler, in order. The test in auth/route-guard.test.ts
// (Listing 7.1) reads this table. Only the table exists in this repository;
// the dashboard itself is not built here.
export interface Route {
  path: string;
  middleware: string[];
}

export const routes: Route[] = [
  { path: "/health", middleware: [] },
  { path: "/login", middleware: ["rateLimit"] },
  { path: "/payouts", middleware: ["requireSession"] },
  { path: "/payouts/:id", middleware: ["requireSession"] },
  { path: "/payouts/:id/approve", middleware: ["requireSession", "requireApprover"] },
  { path: "/invoices", middleware: ["requireSession"] },
  { path: "/review", middleware: ["requireSession"] },
];
