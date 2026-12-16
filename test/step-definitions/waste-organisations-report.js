import { Given, When, Then } from '@wdio/cucumber-framework'
import WasteOrganisationsReportPage from '../page-objects/waste-organisation-admin-tool/waste-organisations-report.page.js'
import { analyseAccessibility } from '../utils/accessibility-checking.js'
import {
  DATE_RANGE_FIXTURES,
  FRONTEND_VALIDATION_FIXTURES,
  buildExpectedCsvFilenameRegex,
  formatLocalAuthorityForDisplay,
  formatRegisteredDateForDisplay,
  formatSearchDateForDisplay,
  mapExpectedCsvRows,
  parseIsoDateToFormFields,
  registrationPeriodEndingToday,
  sortOrganisationsForReport
} from '../data/expected-organisations-by-date-range.js'
import {
  assertWasteOrganisationsCsvMatches,
  parseWasteOrganisationsCsv
} from '../utils/csv-parser.js'
import { signInIfAsked } from '../utils/sign-in-to-admin-tool.js'

function getDateRangeFixture(fixtureKey, world) {
  // The last month is not seeded data. The search step stores its dates.
  if (fixtureKey === 'last_month') {
    return recentRegistrationPeriod(world)
  }

  const fixture = DATE_RANGE_FIXTURES[fixtureKey]
  if (!fixture) {
    throw new Error(`Unknown date range fixture: ${fixtureKey}`)
  }
  return fixture
}

function getFrontendValidationFixture(fixtureKey) {
  const fixture = FRONTEND_VALIDATION_FIXTURES[fixtureKey]
  if (!fixture) {
    throw new Error(`Unknown frontend validation fixture: ${fixtureKey}`)
  }
  return fixture
}

/** @param {import('../types/globals.js').CucumberWorld} world */
function recentRegistrationPeriod(world) {
  const period = world.testMemory.recentRegistrationPeriod
  if (!period) {
    throw new Error(
      'Search for organisations registered in the last month before checking the report'
    )
  }
  return period
}

function mapExpectedRows(expectedOrganisations) {
  return sortOrganisationsForReport(expectedOrganisations).map((org) => ({
    name: org.name,
    organisationId: org.organisationId,
    localAuthority: formatLocalAuthorityForDisplay(org.isLocalAuthority),
    registered: formatRegisteredDateForDisplay(org.dateRegistered),
    activeApiCodeCount: org.activeApiCodeCount
  }))
}

Given(
  'the user navigates to the waste organisations report page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    const baseUrl = this.testConfig.adminUiBaseUrl

    // Signs in with Entra ID when the browser is sent there (see the login page)
    await WasteOrganisationsReportPage.open(baseUrl)
    await signInIfAsked(this)
    this.testMemory.pageName = 'waste-organisations-report-page'
    await WasteOrganisationsReportPage.verifyPageIsDisplayed(
      baseUrl,
      this.testEnv.environment
    )
  }
)

When(
  'the user searches for organisations in the {string} date range',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getDateRangeFixture(fixtureKey)
    this.testMemory.dateRangeFixtureKey = fixtureKey

    await WasteOrganisationsReportPage.enterFromDate(
      parseIsoDateToFormFields(fixture.startDate)
    )
    await WasteOrganisationsReportPage.enterToDate(
      parseIsoDateToFormFields(fixture.endDate)
    )
    await WasteOrganisationsReportPage.clickSearch()
  }
)

When(
  'the user enters invalid dates for {string}',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getFrontendValidationFixture(fixtureKey)
    this.testMemory.frontendValidationFixtureKey = fixtureKey

    await WasteOrganisationsReportPage.enterFromDate(fixture.fromDate)
    await WasteOrganisationsReportPage.enterToDate(fixture.toDate)
    await WasteOrganisationsReportPage.clickSearch()
  }
)

When(
  'the user selects Clear on the waste organisations report page',
  async function () {
    await WasteOrganisationsReportPage.clickClear()
  }
)

When(
  'the user downloads the waste organisations report CSV for the {string} date range',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getDateRangeFixture(fixtureKey, this)
    this.testMemory.downloadedCsv =
      await WasteOrganisationsReportPage.downloadCsvReport({
        startDate: fixture.startDate,
        endDate: fixture.endDate
      })
  }
)

Then(
  'the waste organisations report search form should be displayed',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await WasteOrganisationsReportPage.verifySearchFormIsDisplayed()
  }
)

Then(
  'the waste organisations report results should match the {string} fixture',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getDateRangeFixture(fixtureKey)
    const expectedRows = mapExpectedRows(fixture.expectedOrganisations)
    const expectedTimeframe =
      `Waste organisations registered from ${formatSearchDateForDisplay(fixture.startDate)} ` +
      `to ${formatSearchDateForDisplay(fixture.endDate)}`

    await WasteOrganisationsReportPage.verifySearchTimeframe(expectedTimeframe)
    await WasteOrganisationsReportPage.verifyResultsCount(expectedRows.length)
    await WasteOrganisationsReportPage.verifyTableRows(expectedRows)
    await WasteOrganisationsReportPage.verifyResultsActionsAreDisplayed()
  }
)

Then(
  'no waste organisations should be displayed',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await WasteOrganisationsReportPage.verifyNoResultsDisplayed()
  }
)

Then(
  'the waste organisations report should show no results section',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await WasteOrganisationsReportPage.verifyNoResultsSectionDisplayed()
  }
)

Then(
  'the download CSV link should not be displayed',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await WasteOrganisationsReportPage.verifyDownloadCsvLinkIsNotDisplayed()
  }
)

Then(
  'the downloaded CSV filename should match the {string} fixture',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getDateRangeFixture(fixtureKey, this)
    const filenamePattern = buildExpectedCsvFilenameRegex(
      fixture.startDate,
      fixture.endDate
    )

    expect(this.testMemory.downloadedCsv).toBeDefined()
    expect(this.testMemory.downloadedCsv.fileName).toMatch(filenamePattern)
  }
)

Then(
  'the downloaded CSV contents should match the {string} fixture',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getDateRangeFixture(fixtureKey)
    const expectedRows = mapExpectedCsvRows(fixture.expectedOrganisations)
    const actualRows = parseWasteOrganisationsCsv(
      this.testMemory.downloadedCsv.content
    )

    assertWasteOrganisationsCsvMatches(actualRows, expectedRows)
  }
)

When(
  'the user searches for organisations registered in the last month',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    const period = registrationPeriodEndingToday()
    this.testMemory.recentRegistrationPeriod = period

    await WasteOrganisationsReportPage.enterFromDate(
      parseIsoDateToFormFields(period.startDate)
    )
    await WasteOrganisationsReportPage.enterToDate(
      parseIsoDateToFormFields(period.endDate)
    )
    await WasteOrganisationsReportPage.clickSearch()
  }
)

Then(
  'the waste organisations report results for that period should be displayed',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    const { startDate, endDate } = recentRegistrationPeriod(this)
    const expectedTimeframe =
      `Waste organisations registered from ${formatSearchDateForDisplay(startDate)} ` +
      `to ${formatSearchDateForDisplay(endDate)}`

    await WasteOrganisationsReportPage.verifySearchTimeframe(expectedTimeframe)

    const rows = await WasteOrganisationsReportPage.rowElements
    if (rows.length === 0) {
      throw new Error(
        'Expected organisations registered in the last month, and the report showed none'
      )
    }

    await WasteOrganisationsReportPage.verifyResultsCount(rows.length)
    await WasteOrganisationsReportPage.verifyTableHeaders()
    await WasteOrganisationsReportPage.verifyResultsActionsAreDisplayed()
  }
)

Then(
  'a date validation error should be displayed for {string}',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    fixtureKey
  ) {
    const fixture = getFrontendValidationFixture(fixtureKey)
    await WasteOrganisationsReportPage.verifyValidationErrors(
      fixture.expectedErrors
    )
  }
)

Then(
  'the waste organisations report page should generate accessibility tests',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await analyseAccessibility(
      this.testMemory.tags,
      this.testMemory.axeBuilder,
      this.testMemory.pageName
    )
  }
)
