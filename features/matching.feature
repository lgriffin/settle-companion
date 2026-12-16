Feature: Matching a payout to the invoices it covers
  As a bookkeeper for a small business
  I want each payout from the payment provider matched to my open invoices
  So that I can see where every cent of it went, and what still needs my attention

  A payout is net: the provider has already taken its fees, and any refunds
  and chargebacks, out of what it pays.

  @REQ-MAT-001 @REQ-MAT-009
  Scenario: A payout with fees and a refund is matched to its invoices
    # The worked example of Chapter 4: sales of 4,120.00, fees of 119.48, one refund of 85.00.
    Given these open invoices:
      | invoice  | total    |
      | INV-1001 | 2,500.00 |
      | INV-1002 | 1,620.00 |
    And the provider paid out 3,915.52 USD as payout "PO-2001" for:
      | kind   | gross    | fee   | invoice  |
      | charge | 2,500.00 | 72.50 | INV-1001 |
      | charge | 1,620.00 | 46.98 | INV-1002 |
      | refund | 85.00    | 0.00  | INV-1002 |
    When the bookkeeper matches the payout
    Then the payout is matched in full
    And the payout is allocated like this:
      | invoice  | amount   |
      | INV-1001 | 2,427.50 |
      | INV-1002 | 1,488.02 |
    And nothing is left for the bookkeeper to review

  @REQ-MAT-005
  Scenario: The cent lost to rounding the fee goes to the largest invoice
    # Fees of 1.01 split 50.5, 30.3 and 20.2 cents; rounded down that is 1.00.
    Given these open invoices:
      | invoice | total |
      | INV-A   | 50.00 |
      | INV-B   | 30.00 |
      | INV-C   | 20.00 |
    And the provider paid out 98.99 USD as payout "PO-2002" for:
      | kind   | gross | fee  | invoice |
      | charge | 50.00 | 0.50 | INV-A   |
      | charge | 30.00 | 0.30 | INV-B   |
      | charge | 20.00 | 0.21 | INV-C   |
    When the bookkeeper matches the payout
    Then the payout is matched in full
    And the payout is allocated like this:
      | invoice | amount |
      | INV-A   | 49.49  |
      | INV-B   | 29.70  |
      | INV-C   | 19.80  |

  @REQ-MAT-008 @REQ-MAT-001 @REQ-RO-004
  Scenario: A sale that names no invoice is shown to the bookkeeper, not forced onto an invoice
    Given these open invoices:
      | invoice | total  |
      | INV-1   | 100.00 |
    And the provider paid out 135.94 USD as payout "PO-2004" for:
      | kind   | gross  | fee  | invoice |
      | charge | 100.00 | 2.90 | INV-1   |
      | charge | 40.00  | 1.16 |         |
    When the bookkeeper matches the payout
    Then the payout needs review
    And the payout is allocated like this:
      | invoice | amount |
      | INV-1   | 97.10  |
    And 1 transaction worth 38.84 is left for the bookkeeper to review

  @REQ-MAT-008
  Scenario: A refund whose sale was in an earlier payout is shown to the bookkeeper
    Given these open invoices:
      | invoice | total  |
      | INV-1   | 100.00 |
      | INV-2   | 50.00  |
    And the provider paid out 77.10 USD as payout "PO-2008" for:
      | kind   | gross  | fee  | invoice |
      | charge | 100.00 | 2.90 | INV-1   |
      | refund | 20.00  | 0.00 | INV-2   |
    When the bookkeeper matches the payout
    Then the payout needs review
    And the payout is allocated like this:
      | invoice | amount |
      | INV-1   | 97.10  |
    And 1 transaction worth -20.00 is left for the bookkeeper to review

  @REQ-MAT-003
  Scenario: The answer does not depend on the order of the invoice list
    Given these open invoices:
      | invoice | total |
      | INV-B   | 50.00 |
      | INV-A   | 50.00 |
    And the provider paid out 98.99 USD as payout "PO-2010" for:
      | kind   | gross | fee  | invoice |
      | charge | 50.00 | 0.50 | INV-A   |
      | charge | 50.00 | 0.51 | INV-B   |
    When the bookkeeper matches the payout
    And the bookkeeper matches the payout again with the invoice list reversed
    Then both answers are the same

  @REQ-MAT-007
  Scenario: A payout that is one cent more than its transactions is not called matched
    Given these open invoices:
      | invoice | total  |
      | INV-1   | 100.00 |
    And the provider paid out 97.11 USD as payout "PO-2016" for:
      | kind   | gross  | fee  | invoice |
      | charge | 100.00 | 2.90 | INV-1   |
    When the bookkeeper matches the payout
    Then the payout needs review
    And nothing is allocated

  @REQ-MAT-006
  Scenario: A payout in dollars is not matched to an invoice in euros
    Given these open invoices in EUR:
      | invoice | total  |
      | INV-1   | 100.00 |
    And the provider paid out 97.10 USD as payout "PO-2015" for:
      | kind   | gross  | fee  | invoice |
      | charge | 100.00 | 2.90 | INV-1   |
    When the bookkeeper matches the payout
    Then the payout needs review
    And nothing is allocated
