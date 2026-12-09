@issue=DR-154 
Feature: Choose analytics cookies
  As a user of the service
  I want to choose whether analytics cookies are stored
  So that I control what is saved on my computer

  @defra-id-stub @defra-id-real
  Scenario: A first visit asks about analytics cookies
    When a user visits the service for the first time
    Then the user is asked whether analytics cookies may be stored

  @defra-id-stub @defra-id-real
  Scenario: Analytics cookies are accepted
    Given a user visits the service for the first time
    When the user accepts analytics cookies
    Then the user is told analytics cookies were accepted
    And the cookie preference is recorded as accepted

  @defra-id-stub @defra-id-real
  Scenario: Analytics cookies are rejected
    Given a user visits the service for the first time
    When the user rejects analytics cookies
    Then the user is told analytics cookies were rejected
    And the cookie preference is recorded as rejected

  @defra-id-stub @defra-id-real
  Scenario Outline: The cookie banner is dismissed after the user <cookieAction> analytics cookies
    Given a user visits the service for the first time
    And the user <cookieAction> analytics cookies
    When the user dismisses the cookie banner
    Then the cookie banner is no longer shown

    Examples:
      | cookieAction |
      | accepts      |
      | rejects      |

  @defra-id-stub
  Scenario: A signed-in user is still asked about analytics cookies
    When a user is logged in to the waste receiver registration portal
    Then the user is asked whether analytics cookies may be stored

  @defra-id-stub
  Scenario: A signed-in user accepts analytics cookies
    Given a user is logged in to the waste receiver registration portal
    When the user accepts analytics cookies
    Then the user is told analytics cookies were accepted
    And the cookie preference is recorded as accepted
