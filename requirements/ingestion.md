# Requirements: payout ingestion

Requirements for `services/ingestion`, written in EARS (the Easy Approach to
Requirements Syntax). Each one has a stable ID, its EARS pattern, its source and
its owner in the story. `npm run trace` reads this file and fails if any ID here
is not referenced by at least one unit test or one scenario.

### REQ-ING-001
- Pattern: Event-driven
- Requirement: When a payout report is requested, the ingestion service shall fetch every page of the report until the provider indicates that no more pages remain.
- Source: Appendix C of the provider's integration guide (the report is paginated); constraint C-01; Chapter 1, Listing 1.1 (the defect) and Chapter 2, Listing 2.1 (the fix).
- Owner: Elena

### REQ-ING-002
- Pattern: Ubiquitous
- Requirement: The ingestion service shall store a payout's transactions only as a complete report.
- Source: Constraint C-01 ("No transaction is ever discarded"); the incident of February 9, 2026; Chapter 2, Section 2.3; Chapter 8, Section 8.3 (from the April 2026 rebuild the store's one write accepts only a `CompleteReport`).
- Owner: Elena

### REQ-ING-003
- Pattern: Unwanted behavior
- Requirement: If the provider returns a page that indicates more pages and carries no cursor, then the ingestion service shall stop, store nothing for that payout, and raise an error that names the payout.
- Source: Appendix C of the provider's integration guide (partial responses); Chapter 2, Listing 2.1.
- Owner: Elena

### REQ-ING-004
- Pattern: Unwanted behavior
- Requirement: If a payout report is still incomplete after 50 pages, then the ingestion service shall stop, store nothing for that payout, and raise an error that names the payout.
- Source: Chapter 2, Listing 2.1 ("a report that never ends is abnormal too").
- Owner: Elena

### REQ-ING-005
- Pattern: Unwanted behavior
- Requirement: If a set of provider pages is empty or its last page indicates more pages, then the ingestion service shall refuse to build a complete report from it.
- Source: Chapter 8, Section 8.3 and Listing 8.2 (the type that cannot hold a partial report); constraint C-01.
- Owner: Elena

### REQ-ING-006
- Pattern: Ubiquitous
- Requirement: The ingestion service shall keep every transaction of a complete report, in the order the provider sent them.
- Source: Constraint C-01 ("No transaction is ever discarded"); Chapter 8, Listing 8.2.
- Owner: Elena

### REQ-ING-007
- Pattern: Unwanted behavior
- Requirement: If a payout amount or a transaction amount has no currency code or is not a whole number of minor units, then the ingestion service shall refuse the payout and raise an error that names the payout.
- Source: Chapter 8, Section 8.3 (`normalizePayout()` is the one place a missing currency is detected and refused); Chapter 9, opening (the defect that filled a missing currency in from the payout).
- Owner: Elena
