# Requirements: the matching engine

Requirements for `services/matching`, written in EARS. Deciding a matching rule
(what counts as a match, how to round, what to write off) is a human decision in
the book, and it is Elena's. Where a requirement below fills a gap the chapters
leave open, its source line says so.

### REQ-MAT-001
- Pattern: Ubiquitous
- Requirement: The matching engine shall account for every cent of a payout as either an allocation to an invoice or an unmatched transaction shown to a person.
- Source: Elena's rule "nothing vanishes", Chapter 8, Section 8.4 and Listing 8.3; constraint C-07 (every cent is allocated or shown); constraint C-05 (a payout is net).
- Owner: Elena

### REQ-MAT-002
- Pattern: Ubiquitous
- Requirement: The matching engine shall allocate to an invoice no more than that invoice's total.
- Source: Chapter 8, Section 8.4, candidate property 2, confirmed by Elena.
- Owner: Elena

### REQ-MAT-003
- Pattern: Ubiquitous
- Requirement: The matching engine shall produce the same result whatever the order in which the invoices are supplied.
- Source: Chapter 8, Section 8.4, candidate property 3, confirmed by Elena. Her tie-break is constraint C-08: of two equally large invoices, the one with the lowest invoice id takes the fee remainder.
- Owner: Elena

### REQ-MAT-004
- Pattern: Event-driven
- Requirement: When a payout is matched a second time against the same invoices, the matching engine shall return the same result as the first time.
- Source: Chapter 8, Section 8.4, candidate property 4, confirmed by Elena.
- Owner: Elena

### REQ-MAT-005
- Pattern: Event-driven
- Requirement: When the provider's fee is split across the matched invoices, the matching engine shall give each invoice a share in proportion to its total, rounded down, and add the whole remainder to the largest invoice.
- Source: Elena's rounding rule of April 30, 2026; Chapter 6, Section 6.4 (the prompt) and Listing 6.3. A tie between equally large invoices is settled by constraint C-08 (Chapter 8, Section 8.4): `allocate` sorts the matched invoices by id before it calls `allocateFee`.
- Owner: Elena

### REQ-MAT-006
- Pattern: Unwanted behavior
- Requirement: If a payout, one of its transactions, or an invoice a transaction names is in a different currency from the others, then the matching engine shall raise a currency mismatch error and shall not convert any amount.
- Source: Chapter 6, Section 6.4 ("A payout and its invoices share one currency. Throw CurrencyMismatchError otherwise. Fee allocation never converts."). The one conversion in Settle is the settled total of REQ-MAT-011.
- Owner: Elena

### REQ-MAT-007
- Pattern: Unwanted behavior
- Requirement: If the allocations of a payout that would be called matched do not sum to the payout amount, then the matching engine shall raise an unbalanced error and the payout shall be marked needs_review.
- Source: Chapter 6, Section 6.4 and Listing 6.4 (the invariant at the end of matching).
- Owner: Elena

### REQ-MAT-008
- Pattern: Unwanted behavior
- Requirement: If a transaction names no invoice, names an invoice that is not open, names an invoice that cannot be told apart from another, or would leave an invoice with nothing or less to allocate, then the matching engine shall show the transaction as unmatched and mark the payout needs_review.
- Source: Elena's matching story, Chapter 6, Section 6.5 (a transaction finds its invoice by the provider's invoice reference; Settle never guesses by amount); Chapter 8, Section 8.4 (Settle shows money that no invoice explains and does not force it onto an invoice).
- Owner: Elena

### REQ-MAT-009
- Pattern: Event-driven
- Requirement: When a refund or chargeback names an invoice whose sale is in the same payout, the matching engine shall reduce that invoice's allocation by the amount taken back.
- Source: Chapter 4, Section 4.4 (the worked example: "the refund is shown against its original sale"); constraint C-05.
- Owner: Elena

### REQ-MAT-010
- Pattern: Ubiquitous
- Requirement: The matching engine shall calculate the provider's expected fee on a transaction as the percentage fee rounded to the nearest cent.
- Source: The provider's fee rule; Chapter 8, Section 8.1 (the 57 and 58 cents of Listing 8.1).
- Owner: Elena

### REQ-MAT-011
- Pattern: Optional feature
- Requirement: Where a payout settles in a currency different from its transactions, the matching engine shall calculate the settled total by adding the transaction amounts, converting the sum once at the rate the provider's payout report states, and rounding once.
- Source: The provider's integration guide (conversion once per payout); Chapter 7, Section 7.4 and Listing 7.4.
- Owner: Elena
