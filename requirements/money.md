# Requirements: money

Requirements for `packages/money`, written in EARS. In the book this package is
human-only: no agent may write to `packages/money/**`.

### REQ-MON-001
- Pattern: Ubiquitous
- Requirement: The money package shall represent every amount as a whole number of minor units together with an ISO 4217 currency code.
- Source: Chapter 6, Section 6.4 ("Every amount is the Money type ... an integer amountMinor plus a currency code. No floating point"); Chapter 8, Section 8.1.
- Owner: Elena

### REQ-MON-002
- Pattern: Unwanted behavior
- Requirement: If an amount is not a whole number of minor units or its currency code is missing or malformed, then the money package shall refuse to create it.
- Source: Chapter 8, Section 8.3 ("an amount with no currency" is a value that should never exist).
- Owner: Elena

### REQ-MON-003
- Pattern: Unwanted behavior
- Requirement: If two amounts are in different currencies, then the money package shall refuse to add them.
- Source: Chapter 6, Section 6.4 ("Fee allocation never converts"); Chapter 7, Section 7.4 (conversion is the provider's rule, applied once per payout, and never a side effect of arithmetic).
- Owner: Elena
