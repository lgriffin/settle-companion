// history/first-slice/db.ts
// Listing 1.1 imports "./db". This file points that import at the store as it
// was before the April 2026 rebuild, so the listing can stay unchanged. The
// live store no longer has a write that accepts a bare list of transactions.
export { db } from "../store-before-rebuild";
