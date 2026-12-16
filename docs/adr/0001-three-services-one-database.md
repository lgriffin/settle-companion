# ADR-0001: Three services, one database, no broker
Status: Accepted, April 2, 2026. Decided by: Sarah, chair of design review.

## Context
Rebuild of Settle against a backlog of twelve stories. Design load from the
year-two plan: 200 payouts a minute sustained, 500 at the batch windows.
Three engineers build and run it. One owns the platform. One carries the pager.

## Agent input
March 30 session: six services, Kafka, CQRS, saga orchestrator, service mesh.
March 31 session: three one-page options. A: event-driven, as above.
B: three services on one PostgreSQL database. C: in-memory matching, cached.

## Human evaluation
Rejected A. Decies has no shared broker. Priya: three weeks to provision,
four hours a week to run. Marcus: 22 failure modes against 6 for B.
Rejected C. Matching state held in memory is lost on restart, and a payout
must never be dropped (C-01).
Kept from A: the handoff sits behind one module, so it can be replaced later.

## Decision
Option B. payout-ingestion writes each complete payout to a handoff table in
settle-postgres. matching-engine reads it. dashboard reads the results.
Serves REQ-ING-002: only a complete payout ever crosses the handoff.

## Consequences
Easier: one pipeline, one backup, nothing new to operate.
Harder: ingestion and matching share a schema and must migrate together.

## Review trigger
Payout-to-dashboard time above 30 seconds, or peak above 500 payouts a
minute, on 5 days in any 30. Checked by governance/checks/review-trigger.ts.
