@issue=DWT-1610 @debug
Feature: Access cookies information for authenticated or unauthenticated users
  As an authenticated or unauthenticated user of the RoW service
  I want to access information about cookies used by the RoW service
  So that I can understand how cookies are used.

  @accessibility @defra-id-real
  Scenario: Authenticated Gov UK user should be able to see the Access cookies information via the cookies link
    Given a user is logged in to the waste receiver registration portal using a "Gov UK" account
    And the user navigates to any page on the portal
    When the user clicks on the "Cookies" link in the footer
    Then the user should be able to see information about how cookies are used

  @defra-id-stub @defra-id-real @debug
  Scenario: Unauthenticated user should be able to see the Access cookies information via the cookies link
    Given a user is not logged in to the waste receiver registration portal
    And the user navigates to any page on the portal
    When the user clicks on the "Cookies" link in the footer
    Then the user should be able to see information about how cookies are used

  @defra-id-stub
  Scenario: Authenticated Defra ID user should be able to see the Access cookies information via the cookies link
    Given a user is logged in to the waste receiver registration portal
    And the user navigates to any page on the portal
    When the user clicks on the "Cookies" link in the footer
    Then the user should be able to see information about how cookies are used

  @defra-id-stub @issue=DR-153 @defra-id-real
  Scenario Outline: User should be able to change his preference to <cookiePreference> when logged in
    Given a user is logged in to the waste receiver registration portal
    And the user navigates to any page on the portal
    And the user clicks on the "Cookies" link in the footer
    When the user changes his preference to <cookiePreference>
    Then the users preference should be saved as <value>

    Examples:
      | cookiePreference   | value    |
      | use cookies        | accepted |
      | do not use cookies | rejected |
  
  @defra-id-stub @issue=DR-153 @defra-id-real
  Scenario Outline: User should be able to change his preference to <cookiePreference> when not logged in
    Given a user is not logged in to the waste receiver registration portal
    And the user navigates to any page on the portal
    And the user clicks on the "Cookies" link in the footer
    When the user changes his preference to <cookiePreference>
    Then the users preference should be saved as <value>

    Examples:
      | cookiePreference   | value    |
      | use cookies        | accepted |
      | do not use cookies | rejected |
