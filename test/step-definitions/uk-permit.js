import { Given, When, Then } from '@wdio/cucumber-framework'
import HomePage from '../page-objects/home.page.js'
import UKPermitPage from '../page-objects/uk-permit.page.js'
import LocalAuthorityGuidancePage from '../page-objects/local-authority-guidance.page.js'
import { analyseAccessibility } from '../utils/accessibility-checking.js'

Given(
  'a user is on are you a local authority page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    // Set the pageName on the world object
    this.testMemory.pageName = 'uk-permit-page'
    await UKPermitPage.open()
    await analyseAccessibility(
      this.testMemory.tags,
      this.testMemory.axeBuilder,
      this.testMemory.pageName
    )
    await UKPermitPage.verifyUserIsOnUKPermitPage()
  }
)

When(
  /^user selects the "(Yes|No)" option to indicate they are(?:| not) a local authority$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    option
  ) {
    if (option === 'Yes') {
      await UKPermitPage.selectYesOption()
    } else {
      await UKPermitPage.selectNoOption()
    }
  }
)

When(
  /^user clicks on the "[A-Za-z\s]+" button$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    if (this.testMemory.pageName === 'local-authority-guidance-page') {
      await LocalAuthorityGuidancePage.click(
        LocalAuthorityGuidancePage.continueButton
      )
      return
    }
    await UKPermitPage.click(UKPermitPage.continueButton)
  }
)

Then(
  'user should be able to see the guidance for local authorities on the page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await LocalAuthorityGuidancePage.verifyLocalAuthorityGuidanceIsDisplayed()
  }
)

Given(
  'a user has indicated that they are a permitted waste receiver',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    this.testMemory.pageName = 'uk-permit-page'
    await UKPermitPage.open()
    await UKPermitPage.verifyUserIsOnUKPermitPage()
    await UKPermitPage.selectNoOption()
    await UKPermitPage.click(UKPermitPage.continueButton)
    await HomePage.verifyUserNavigatedCorrectlyToDefraIdService(
      this.testConfig.defraIdServiceUrl
    )
  }
)

Given('a user visits the service for the first time', async function () {
  this.testMemory.pageName = 'uk-permit-page'
  await UKPermitPage.open()
  await UKPermitPage.verifyUserIsOnUKPermitPage()
})
