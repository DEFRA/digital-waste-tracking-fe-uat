@feature=AdminUiLogin @issue=DWTSPI-531
Feature: Sign in to the DWT Admin Portal
  As an internal user of the DWT Admin Portal
  I want to sign in with my Microsoft Entra ID account
  So that I can access admin reporting features.

  @issue=DWTSPI-532
  Scenario: the sign-in page says what the portal is for
    Given the user opens the admin tool sign-in page
    Then the sign-in page should say what the portal is for

  @browserstack-admin-ui @admin-ui-smoke
  Scenario: user is signed in with Entra ID
    Given the user opens the admin tool
    Then the user should be signed in to the admin tool

  Scenario: user is redirected back to the url they requested in the admin-ui after signing in
    Given the user opens the software providers page before signing in
    Then the user should be on the software providers page

  @ci-incompatible
  Scenario Outline: a user without the admin role is told they have no access
    Given the user signs in to the admin tool with an account that has no role
    When the user opens "<page>" in the admin tool
    Then the admin tool should say the user does not have access

    Examples:
      | page                |
      | the home page       |
      | software providers  |
      | waste organisations |

  @ci-incompatible @admin-ui-smoke
  Scenario: a user without the admin role is not sent through sign-in again
    Given the user signs in to the admin tool with an account that has no role
    When the user opens the admin tool sign-in page for software providers
    Then the admin tool should say the user does not have access
