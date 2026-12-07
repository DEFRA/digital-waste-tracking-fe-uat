import { Given, Then, When } from '@cucumber/cucumber'
import TermsPage from '../page-objects/terms.page.js'
import MyAccountHomePage from '../page-objects/my-account-home.page.js'
import CookiesPage from '../page-objects/cookies.page.js'
import UKPermitPage from '../page-objects/uk-permit.page.js'
import { Page } from '../page-objects/page.js'

const page = new Page()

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
  /^the( accepted | rejected | )cookie banner should be displayed on the page$/,
  async function (bannerType) {
    if (bannerType.trim() === 'accepted') {
      await page.verifyAcceptedOrRejectedCookiesBannerIsDisplayed('accepted')
    } else if (bannerType.trim() === 'rejected') {
      await page.verifyAcceptedOrRejectedCookiesBannerIsDisplayed('rejected')
    } else {
      await page.verifyCookieBannerIsDisplayed()
    }
  }
)

When(/^the user (accepts|rejects) the cookies$/, async function (cookieAction) {
  if (cookieAction.trim() === 'accepts') {
    await page.acceptOrRejectCookies('accept')
  } else {
    await page.acceptOrRejectCookies('reject')
  }
})

Then(
  /^Cookies page must reflect the user's cookie preferences as (accepted|rejected)$/,
  async function (cookiePreference) {
    await page.verifyCookiePreferencesSetCookieIsSet(cookiePreference)
    if (cookiePreference === 'accepted') {
      await page.verifyGACookiesAreSet()
    } else {
      await page.verifyGACookiesAreNotSet()
    }
    await UKPermitPage.clickLinkInFooter('Cookies')
    await CookiesPage.verifyUssersCookiePreferencesAreCorrectlySet(
      cookiePreference
    )
  }
)

Then(
  'the cookie banner should not be displayed on the page',
  async function () {
    await page.verifyCookieBannerIsNotDisplayed()
  }
)

When('the user hides the cookie message', async function () {
  await page.hideCookieMessage()
})

When(
  /^the user changes his preference to (use cookies|do not use cookies)$/,
  async function (cookiePreference) {
    await CookiesPage.changeCookiePreference(cookiePreference)
  }
)

Then(
  /^the users preference should be saved as (accepted|rejected)$/,
  async function (cookiePreference) {
    await page.verifyCookiePreferencesSetCookieIsSet(cookiePreference)
    if (cookiePreference === 'accepted') {
      await page.verifyGACookiesAreSet()
    } else {
      await page.verifyGACookiesAreNotSet()
    }
  }
)
