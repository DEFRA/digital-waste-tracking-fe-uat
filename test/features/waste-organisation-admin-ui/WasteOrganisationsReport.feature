@feature=AdminUiOrganisationReporting @issue=DWTA-241 @issue=DWTA-242 @issue=DWTA-248 @issue=DWTSPI-480
Feature: Waste organisations report
  As an internal user of the DWT Admin Portal
  I want to search waste organisations by registration date
  So that I can view organisations, their names and active API code counts in a given period.

  @accessibility
  Scenario: waste organisations report page generates accessibility tests
    Given the user navigates to the waste organisations report page
    Then the waste organisations report search form should be displayed
    Then the waste organisations report page should generate accessibility tests

  @browserstack-admin-ui
  Scenario: organisations are displayed for a wide date range
    Given the user navigates to the waste organisations report page
    When the user searches for organisations in the "full_range" date range
    Then the waste organisations report results should match the "full_range" fixture

  Scenario: organisations on a single day are displayed when start and end dates are the same
    Given the user navigates to the waste organisations report page
    When the user searches for organisations in the "single_day" date range
    Then the waste organisations report results should match the "single_day" fixture

  Scenario: no organisations are displayed when there are no matches in the date range
    Given the user navigates to the waste organisations report page
    When the user searches for organisations in the "empty_range" date range
    Then no waste organisations should be displayed
    And the download CSV link should not be displayed

  Scenario: selecting Clear returns the page to its initial state
    Given the user navigates to the waste organisations report page
    When the user searches for organisations in the "full_range" date range
    And the user selects Clear on the waste organisations report page
    Then the waste organisations report search form should be displayed
    And the waste organisations report should show no results section

  @browserstack-admin-ui
  Scenario: the downloaded CSV matches the report for a wide date range
    Given the user navigates to the waste organisations report page
    When the user searches for organisations in the "full_range" date range
    And the user downloads the waste organisations report CSV for the "full_range" date range
    Then the downloaded CSV filename should match the "full_range" fixture
    And the downloaded CSV contents should match the "full_range" fixture

  # production smoke test, but can also be run other CDP environments. 
  # organisations are always registered in the last month, so the
  # search returns results. It is not run in CI.
  @ci-incompatible @admin-ui-smoke
  Scenario: organisations registered in the last month are displayed and can be downloaded
    Given the user navigates to the waste organisations report page
    When the user searches for organisations registered in the last month
    Then the waste organisations report results for that period should be displayed
    And the user downloads the waste organisations report CSV for the "last_month" date range
    Then the downloaded CSV filename should match the "last_month" fixture

  Scenario Outline: invalid date input displays a validation error
    Given the user navigates to the waste organisations report page
    When the user enters invalid dates for "<fixture>"
    Then a date validation error should be displayed for "<fixture>"

    Examples:
      | fixture                     |
      | nothing_entered             |
      | missing_day                 |
      | missing_month               |
      | missing_year                |
      | more_than_one_part_missing  |
      | invalid_to_date_non_numeric |
      | two_digit_year              |
      | invalid_from_date           |
      | invalid_calendar_from_date  |
      | future_to_date              |
      | from_date_after_to_date     |
      | both_dates_invalid          |
