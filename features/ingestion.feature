Feature: Ingesting a payout report from the payment provider
  The provider sends a payout report in pages. When it is busy it can send a
  short page that says more is coming (a partial response, Appendix C of the
  provider's integration guide). Settle stores a payout only when it has the
  whole report, so a partly stored report can never pass for a small one.

  @REQ-ING-001 @REQ-ING-002
  Scenario: A payout report that arrives in three pages is stored whole
    Given the provider will send the report for payout "PO-7001" in pages of 2, 1 and 2 transactions
    When Settle ingests payout "PO-7001"
    Then 5 transactions are stored for payout "PO-7001"
    And the provider was asked for 3 pages

  @REQ-ING-003 @REQ-ING-002
  Scenario: A partial response with no cursor stops ingestion and stores nothing
    Given the provider will send payout "PO-7002" as one page of 2 transactions that says more are coming and gives no cursor
    When Settle ingests payout "PO-7002"
    Then ingestion stops with an error that names payout "PO-7002"
    And the provider was asked for 1 page
    And nothing is stored for payout "PO-7002"

  @REQ-ING-003
  Scenario: A cursor that goes missing on the second page still stores nothing
    Given the provider will send payout "PO-7003" as a good first page of 2 transactions, then a page of 1 transaction that says more are coming and gives no cursor
    When Settle ingests payout "PO-7003"
    Then ingestion stops with an error that names payout "PO-7003"
    And the provider was asked for 2 pages
    And nothing is stored for payout "PO-7003"

  @REQ-ING-004
  Scenario: A report that never ends is stopped after 50 pages
    Given the provider will keep sending pages for payout "PO-7004" that always say more are coming
    When Settle ingests payout "PO-7004"
    Then ingestion stops with an error that names payout "PO-7004"
    And the provider was asked for 50 pages
    And nothing is stored for payout "PO-7004"

  @REQ-RO-001
  Scenario: Ingesting a payout only ever reads from the provider
    Given the provider will send the report for payout "PO-7005" in pages of 2, 1 and 2 transactions
    When Settle ingests payout "PO-7005"
    Then the only thing Settle asked the provider for was the report for payout "PO-7005"
