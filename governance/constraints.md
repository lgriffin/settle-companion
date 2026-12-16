# governance/constraints.md
Owner: Elena. Changed only by a pull request that James approves.

C-01  Complete reports. The provider's payout report is paginated and can
      return a short page with hasMore: true. That is a documented state, not
      a surprise: follow the cursor, and with no cursor stop and store
      nothing. No transaction is ever discarded.
      Source: Appendix C of the provider's integration guide; incident of
      Feb 9, 2026.
C-02  Read-only for money. Settle never moves funds: no refunds, transfers,
      or holds start from Settle.
      Source: product brief.
C-03  No change to a customer's books without a person approving it.
      No automatic write-offs, whatever the amount.
      Source: Decies compliance, February 2026.
C-04  No card numbers. Settle stores only the provider's transaction references.
      Source: Decies compliance, February 2026.
C-05  A payout is net. The provider deducts its fees and subtracts refunds and
      chargebacks before paying. Never assume a payout equals its invoices.
      Source: provider integration team; pilot payout reports.
C-06  Out of scope for the pilot: forecasting, invoice financing, tax filing,
      mobile apps, referral schemes.
      Source: product brief.

Added by Elena in June 2026 (Chapter 8, Section 8.4). Listing 4.1 shows the
entries above, as the document stood in March.

C-07  Every cent is allocated or shown. A payout's amount equals its
      allocations plus the unmatched transactions shown to a person.
      Source: Elena, June 2026; requirement REQ-MAT-001.
C-08  Fee remainder tie-break. When two invoices are equally the largest, the
      remainder of the fee goes to the one with the lowest invoice id.
      Source: Elena, June 2026; requirements REQ-MAT-003 and REQ-MAT-005.
