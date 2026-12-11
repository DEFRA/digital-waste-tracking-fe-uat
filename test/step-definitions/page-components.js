import { Given, Then, When } from '@wdio/cucumber-framework'
import TermsPage from '../page-objects/terms.page.js'
import MyAccountHomePage from '../page-objects/my-account-home.page.js'
import CookiesPage from '../page-objects/cookies.page.js'
import UKPermitPage from '../page-objects/uk-permit.page.js'
import { getRandomPage } from '../utils/page.js'

/**
 * @param {string} cookiePreference
 */
async function verifyRecordedCookiePreference(cookiePreference) {
  await CookiesPage.verifyCookiePreferencesSetCookieIsSet(cookiePreference)
  if (cookiePreference === 'accepted') {
    await CookiesPage.verifyGACookiesAreSet()
  } else {
    await CookiesPage.verifyGACookiesAreNotSet()
  }
  await CookiesPage.clickLinkInFooter('Cookies')
  await CookiesPage.verifyUsersCookiePreferencesAreCorrectlySet(
    cookiePreference
  )
}

Then(
  'the user should see a beta banner and a feedback survey link',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await this.testMemory.currentPage.verifyBetaBannerIsDisplayed()
    await this.testMemory.currentPage.verifyFeedbackLinkIsDisplayed()
  }
)

When(
  'the user clicks on the feedback survey link on the beta banner',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await this.testMemory.currentPage.clickFeedbackLink()
  }
)

Then(
  'the feedback form should open in a new tab',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await this.testMemory.currentPage.verifyFeedbackFormOpenedInNewTab()
  }
)

When(
  'the user clicks on the {string} link in the footer',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    footerLinkText
  ) {
    await this.testMemory.currentPage.clickLinkInFooter(footerLinkText)
  }
)

Then(
  'the user should be able to see the Access declaration in T&Cs',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await TermsPage.verifyAccessDeclarationInTAndCs()
  }
)

Given(
  'the user signs out of his existing session',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await MyAccountHomePage.clickSignOutLink()
    await MyAccountHomePage.verifyUserIsSignedOut()
  }
)

Then(
  'the user should be able to see information about how cookies are used',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await CookiesPage.verifyCookiesInformationIsDisplayed(
      this.testEnv.isGoogleAnalyticsEnabled
    )
  }
)

Then(
  'the user is asked whether analytics cookies may be stored',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await UKPermitPage.verifyCookieBannerIsDisplayed()
  }
)

Then(
  /^the user is told analytics cookies were (accepted|rejected)$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    cookieAction
  ) {
    await UKPermitPage.verifyAcceptedOrRejectedCookiesBannerIsDisplayed(
      cookieAction
    )
  }
)

When(
  /^the user (accepts|rejects) analytics cookies$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    cookieAction
  ) {
    const action = cookieAction === 'accepts' ? 'accept' : 'reject'
    await UKPermitPage.acceptOrRejectCookies(action)
  }
)

Then(
  /^the cookie preference is recorded as (accepted|rejected)$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    cookiePreference
  ) {
    if (this.testMemory.pageName === 'cookies-page')
      await CookiesPage.verifyNotificationBannerIsDisplayed()
    await verifyRecordedCookiePreference(cookiePreference)
  }
)

Then(
  'the cookie banner is no longer shown',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await UKPermitPage.verifyCookieBannerIsNotDisplayed()
  }
)

When(
  'the user dismisses the cookie banner',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await UKPermitPage.hideCookieMessage()
  }
)

When(
  /^the signed-in user chooses to (use analytics cookies|refuse analytics cookies)$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    cookieChoice
  ) {
    await MyAccountHomePage.verifyUserIsOnMyAccountHomePage()
    this.testMemory.currentPage = await getRandomPage()
    await this.testMemory.currentPage.open()
    await this.testMemory.currentPage.clickLinkInFooter('Cookies')
    this.testMemory.pageName = 'cookies-page'
    await CookiesPage.changeCookiePreference(cookieChoice)
  }
)

When(
  /^the user who is not signed in chooses to (use analytics cookies|refuse analytics cookies)$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    cookieChoice
  ) {
    this.testMemory.currentPage = UKPermitPage
    this.testMemory.pageName = 'uk-permit-page'
    await UKPermitPage.open()
    await UKPermitPage.verifyUserIsOnUKPermitPage()
    await UKPermitPage.clickLinkInFooter('Cookies')
    await CookiesPage.changeCookiePreference(cookieChoice)
  }
)

When(
  'the user chooses to return to where they were',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await CookiesPage.returnToTheOriginalPage()
  }
)

Then(
  'the user is back where they were before choosing a cookie preference',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    const originalPage = this.testMemory.currentPage
    await originalPage.verifyPageTitle()
    await originalPage.verifyPageHeading()
  }
)
