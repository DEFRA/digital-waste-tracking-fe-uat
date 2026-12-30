@issue=DR-363 @serviceCharge
Feature: Service charge due reminder banners
  As a waste operator who hasn't yet paid for my next service charge period
  I want a reminder before the payment is due
  so that I can pay in time and keep reporting waste movements.

  @defra-id-stub
  Scenario Outline: Display 'payment approaching banner' on <page> when due date is soon
    Given a user is logged in to the waste receiver registration portal using a "Government Gateway" account
    When the service charge is due in 1 month for the organisation
    Then the user should see a 'payment approaching banner' on "<page>"

    Examples:
      | page              |
      | account home page |
      | next action page  |
      | download page     |
      | upload page       |
      | update page       |
      | api code page     |
      # |upload successful page|--need to confirm if this is requirement

  @defra-id-stub
  Scenario Outline: Display 'payment overdue banner' on <page> when due date has passed
    Given a user is logged in to the waste receiver registration portal using a "Government Gateway" account
    When the service charge is overdue for the organisation
    Then the user should see a 'payment overdue banner' on "<page>"

    Examples:
      | page              |
      | account home page |
      | next action page  |
      | download page     |
  
  @defra-id-stub
  Scenario: Display "Payment due" on service charge tile when payment is overdue
    Given a user is logged in to the waste receiver registration portal using a "Government Gateway" account
    When the service charge is overdue for the organisation
    Then the account page should reflect that the service charge is pending

