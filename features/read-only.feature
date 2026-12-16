Feature: Settle never changes a customer's books without a person approving
  Settle is read-only for customers' money. A match is a proposal. Invoices
  change status only when a named person approves the match (constraint C-03).

  Background:
    Given these open invoices:
      | invoice | total  |
      | INV-1   | 100.00 |
      | INV-2   | 50.00  |
    And the provider paid out 97.10 USD as payout "PO-4001" for:
      | kind   | gross  | fee  | invoice |
      | charge | 100.00 | 2.90 | INV-1   |
    And the bookkeeper matches the payout

  @REQ-RO-002 @REQ-RO-003
  Scenario: A proposed match changes nothing in the books
    Then every invoice is still open

  @REQ-RO-003
  Scenario: The books change once a named person approves the match
    When "marcus" approves the match
    Then invoice "INV-1" is marked "matched"
    And invoice "INV-2" is marked "open"

  @REQ-RO-003
  Scenario: An agent cannot approve a match
    When "settle-coding-agent" tries to approve the match
    Then the approval is refused
    And every invoice is still open
