@issue=DWT-1610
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

  @defra-id-stub @defra-id-real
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
  Scenario Outline: A signed-in user records the cookie preference "<recordedPreference>"
    Given a user is logged in to the waste receiver registration portal
    When the signed-in user chooses to <cookieChoice>
    Then the cookie preference is recorded as <recordedPreference>

    Examples:
      | cookieChoice             | recordedPreference |
      | use analytics cookies    | accepted           |
      | refuse analytics cookies | rejected           |

  @defra-id-stub @issue=DR-153 @defra-id-real 
  Scenario Outline: A user who is not signed in records the cookie preference "<recordedPreference>"
    Given a user is not logged in to the waste receiver registration portal
    When the user who is not signed in chooses to <cookieChoice>
    Then the cookie preference is recorded as <recordedPreference>

    Examples:
      | cookieChoice             | recordedPreference |
      | use analytics cookies    | accepted           |
      | refuse analytics cookies | rejected           |

  @defra-id-stub @issue=DR-154 @defra-id-real
  Scenario Outline: A user who is not signed in chooses to return to where they were after choosing to <cookieChoice>
    Given a user is not logged in to the waste receiver registration portal
    And the user who is not signed in chooses to <cookieChoice>
    When the user chooses to return to where they were
    Then the user is back where they were before choosing a cookie preference

    Examples:
      | cookieChoice             |
      | use analytics cookies    |
      | refuse analytics cookies |

  @defra-id-stub @issue=DR-154 @defra-id-real
  Scenario Outline: A signed-in user chooses to return to where they were after choosing to <cookieChoice>
    Given a user is logged in to the waste receiver registration portal
    And the signed-in user chooses to <cookieChoice>
    When the user chooses to return to where they were
    Then the user is back where they were before choosing a cookie preference

    Examples:
      | cookieChoice             |
      | use analytics cookies    |
      | refuse analytics cookies |
