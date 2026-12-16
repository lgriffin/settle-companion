# Requirements: the read-only rule

Settle is read-only for customers' money: it never moves funds and never changes
a customer's books without a person approving. These requirements are written in
EARS and come from constraints C-02 and C-03 in `governance/constraints.md`.

### REQ-RO-001
- Pattern: Ubiquitous
- Requirement: The ingestion service shall ask the payment provider for nothing except payout reports.
- Source: Constraint C-02 ("Settle never moves funds: no refunds, transfers, or holds start from Settle"); product brief.
- Owner: Elena

### REQ-RO-002
- Pattern: Ubiquitous
- Requirement: The matching engine shall leave every invoice and every payout it is given unchanged.
- Source: Constraint C-03 (a match is a proposal until a person approves it).
- Owner: Elena

### REQ-RO-003
- Pattern: State-driven
- Requirement: While a match has not been approved by a named person, the matching engine shall leave the status of every invoice unchanged.
- Source: Constraint C-03 ("No change to a customer's books without a person approving it"); Decies compliance, February 2026.
- Owner: Elena

### REQ-RO-004
- Pattern: Unwanted behavior
- Requirement: If a payout contains an amount that no invoice explains, then the matching engine shall show that amount as unmatched and shall not write it off, whatever the amount.
- Source: Constraint C-03 ("No automatic write-offs, whatever the amount").
- Owner: Elena
