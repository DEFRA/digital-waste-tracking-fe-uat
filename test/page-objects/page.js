import { browser, $ } from '@wdio/globals'
import { HEADINGS } from '../data/headings.js'

// Shared across all Page subclasses (each page object is its own singleton)
let sharedUsersLanguagePreference = null

const waitforTimeoutOverride = 60000

class Page {
  resetUsersLanguagePreference(lang = null) {
    sharedUsersLanguagePreference = lang
  }

  set usersLanguagePreference(lang) {
    sharedUsersLanguagePreference = lang === 'Welsh' ? 'cy' : 'en'
  }

  /**
   * @returns {ReturnType<typeof $>}
   */
  get paymentBanner() {
    return $('.govuk-notification-banner')
  }

  get usersLanguagePreference() {
    return sharedUsersLanguagePreference
  }

  get cookieBanner() {
    return $('.govuk-cookie-banner')
  }

  get cookieBannerHeading() {
    return $('.govuk-cookie-banner__heading')
  }

  get cookieBannerContent() {
    return $('.govuk-cookie-banner__content')
  }

  get visibleCookieBannerContent() {
    return $(
      '.govuk-cookie-banner__message:not([hidden]) .govuk-cookie-banner__content'
    )
  }

  get visibleCookiesLinkInBanner() {
    return $(
      '.govuk-cookie-banner__message:not([hidden]) .govuk-cookie-banner__content>p>a'
    )
  }

  get acceptCookiesButton() {
    return $("button[data-cookie-banner-action='accept']")
  }

  get rejectCookiesButton() {
    return $("button[data-cookie-banner-action='reject']")
  }

  get hideCookieMessageButton() {
    return $(
      ".govuk-cookie-banner__message:not([hidden]) button[data-cookie-banner-action='hide']"
    )
  }

  get viewCookiesLink() {
    return $('div.govuk-button-group>a.govuk-link')
  }

  // Subclasses override when the visible heading is not the first h1.
  get heading() {
    return $('h1')
  }

  get reportReceiptOfWasteBanner() {
    return $('.govuk-service-navigation__link')
  }

  get betaBanner() {
    return $('.govuk-phase-banner')
  }

  get feedbackLink() {
    return $('.govuk-phase-banner .govuk-link')
  }

  get footer() {
    return $('footer')
  }

  get backLink() {
    return $('.govuk-back-link')
  }

  get signOutLink() {
    return $('a[href="/sign-out"]')
  }

  get errorMessage() {
    return $('.govuk-error-summary')
  }

  get inlineErrorMessage() {
    return $('.govuk-error-message')
  }

  get languageSwitchLink() {
    return $('.app-language-toggle__list-item>a')
  }

  open(path) {
    return browser.url(path)
  }

  refreshPage() {
    return browser.refresh()
  }

  async click(element) {
    await element.waitForDisplayed()
    return await element.click()
  }

  async clickJavascriptByPass(elementMatcher) {
    const element = await elementMatcher
    await element.waitForExist({ timeout: waitforTimeoutOverride })
    await element.scrollIntoView()
    // Wait until element is clickable before attempting JavaScript click
    // Bail out gracefully for devices that do not support that method
    try {
      await element.waitForClickable({ timeout: waitforTimeoutOverride })
    } catch (error) {
      if (
        !error.message.includes(
          'The `waitForClickable` command is only available for desktop and mobile browsers.'
        )
      ) {
        throw error
      } else {
        await element.waitForDisplayed({ timeout: waitforTimeoutOverride })
      }
    }
    await browser.execute('arguments[0].click();', element)
  }

  /**
   * Click an element using JavaScript execution (bypasses visibility/interactability checks)
   * @param {string} elementId - The ID of the element to click
   * @param {string} elementName - Optional name for logging purposes
   * @returns {Promise<boolean>} - Returns true if click was successful
   */
  async clickUsingJavaScript(elementId, elementName = 'element') {
    const clicked = await browser.execute((id) => {
      const element = document.getElementById(id)
      if (element) {
        element.click()
        // Trigger click event for any listeners
        const clickEvent = new Event('click', { bubbles: true })
        element.dispatchEvent(clickEvent)
        return true
      }
      return false
    }, elementId)

    if (!clicked) {
      throw new Error(`Failed to find ${elementName} with id: ${elementId}`)
    }

    return clicked
  }

  /**
   * Select a radio button using JavaScript execution (bypasses visibility checks)
   * @param {string} radioId - The ID of the radio button to select
   * @param {string} radioName - Optional name for logging purposes
   * @returns {Promise<boolean>} - Returns true if selection was successful
   */
  async selectRadioUsingJavaScript(radioId, radioName = 'radio button') {
    const selected = await browser.execute((id) => {
      const radio = /** @type {HTMLInputElement | null} */ (
        document.getElementById(id)
      )
      if (radio) {
        radio.click()
        radio.checked = true
        // Trigger change event for any listeners
        const changeEvent = new Event('change', { bubbles: true })
        radio.dispatchEvent(changeEvent)
        return true
      }
      return false
    }, radioId)

    if (!selected) {
      throw new Error(`Failed to find ${radioName} with id: ${radioId}`)
    }

    // Verify it's selected
    const isSelected = await browser.execute((id) => {
      const radio = /** @type {HTMLInputElement | null} */ (
        document.getElementById(id)
      )
      return radio ? radio.checked : false
    }, radioId)

    return isSelected
  }

  async clickOnLinkWithText(linkText) {
    const link = await $(`=${linkText}`)
    await link.waitForClickable()
    return await link.click()
  }

  async enterText(element, text) {
    await element.waitForDisplayed()
    return await element.setValue(text)
  }

  async getTextFrom(element) {
    await element.waitForDisplayed()
    return await element.getText()
  }

  async elementIsDisplayed(element) {
    return await element.waitForDisplayed()
  }

  async getUrl() {
    return await browser.getUrl()
  }

  async waitForPageToLoad() {
    await browser.waitUntil(
      async () => {
        const readyState = await browser.execute(() => document.readyState)
        return readyState === 'complete'
      },
      {
        timeoutMsg: 'Page did not load within the expected time'
      }
    )
  }

  async verifyBetaBannerIsDisplayed() {
    await expect(this.betaBanner).toBeDisplayed()
    await expect(this.betaBanner).toHaveText(expect.stringContaining('Beta'))
    await expect(this.betaBanner).toHaveText(
      expect.stringContaining('This is a new service. Help us improve it and')
    )
  }

  async verifyFeedbackLinkIsDisplayed() {
    await expect(this.feedbackLink).toBeDisplayed()
    await expect(this.feedbackLink).toHaveAttribute(
      'href',
      'https://defragroup.eu.qualtrics.com/jfe/form/SV_1ALCrSKxbPNvlKC'
    )
    await expect(this.feedbackLink).toHaveText(
      'give your feedback (opens in new tab)'
    )
  }

  async clickFeedbackLink() {
    await this.click(this.feedbackLink)
  }

  async verifyFeedbackFormOpenedInNewTab() {
    const handles = await browser.getWindowHandles()
    expect(handles.length).toBe(2)
    await browser.switchToWindow(handles[1])
    await expect(browser).toHaveUrl(
      'https://defragroup.eu.qualtrics.com/jfe/form/SV_1ALCrSKxbPNvlKC'
    )
  }

  async clickLinkInFooter(linkText) {
    const link = await this.footer.$(`=${linkText}`)
    await link.waitForClickable()
    return await link.click()
  }

  async clickSignOutLink() {
    await this.click(this.signOutLink)
  }

  async verifyErrorMessage(expectedMessage) {
    await expect(browser).toHaveTitle(/Error:/)
    await this.errorMessage.waitForDisplayed()
    await expect(this.errorMessage).toHaveText(
      new RegExp('There is a problem\n' + expectedMessage)
    )
    await expect(this.inlineErrorMessage).toBeDisplayed()
    await expect(this.inlineErrorMessage).toHaveText(
      new RegExp(expectedMessage)
    )
  }

  async verifyUserIsSignedOut() {
    await expect(browser).toHaveUrl(
      /\/management\/sign-out-successful|\/signed-out/
    )
  }

  getPageKey(pageKey = null) {
    if (pageKey && pageKey !== '') {
      return pageKey
    }
    const pageName = this.constructor.name.replace(/Page$/, '')
    // Normalise acronyms so UKPermit -> UkPermit, DefraIdGovUK -> DefraIdGovUk
    const normalised = pageName
      .replace(
        /([A-Z]+)([A-Z][a-z]|[0-9])/g,
        (_, a, b) => a.charAt(0) + a.slice(1).toLowerCase() + b
      )
      .replace(/([A-Z]{2,})$/g, (m) => m.charAt(0) + m.slice(1).toLowerCase())
    return normalised.charAt(0).toLowerCase() + normalised.slice(1)
  }

  /**
   * @param {string|null} [pageKey] Defaults to the key for this class name
   * @param {string} [lang]
   * @param {string|null} [title] The whole expected title. Pass one for pages
   * outside `HEADINGS`, such as the admin tool's `<page title> - <environment> - <service name>`
   */
  async verifyPageTitle(pageKey = null, lang = 'en', title = null) {
    const key = this.getPageKey(pageKey)
    const targetLang = this.usersLanguagePreference
      ? this.usersLanguagePreference
      : lang
    await expect(browser).toHaveTitle(title ?? HEADINGS[key].title[targetLang])
  }

  async verifyPageHeading(pageKey, lang = 'en') {
    const key = this.getPageKey(pageKey)
    const targetLang = this.usersLanguagePreference
      ? this.usersLanguagePreference
      : lang
    await expect(this.heading).toBeDisplayed()
    await expect(this.heading).toHaveText(HEADINGS[key][targetLang])
  }

  async switchLanguage(lang) {
    const linkText = await this.languageSwitchLink.getText()
    const targetLang = lang === 'Welsh' ? 'Cymraeg' : 'English'
    if (linkText.includes(targetLang)) {
      await this.click(this.languageSwitchLink)
    }
  }

  async verifyLanguageCookieIsSet(lang) {
    const targetCookie = lang === 'Welsh' ? 'cy' : 'en'
    const cookie = await browser.getCookies(['lang'])
    expect(cookie[0].value).toBe(targetCookie)
  }

  async setLanguageCookie(lang) {
    const targetCookie = lang === 'Welsh' ? 'cy' : 'en'
    // WebDriver only allows cookies for the current page's domain
    await browser.url('/')
    await browser.setCookies([{ name: 'lang', value: targetCookie }])
  }

  async verifyCookieBannerIsDisplayed() {
    await expect(this.cookieBanner).toBeDisplayed()
    await expect(this.cookieBannerHeading).toBeDisplayed()
    await expect(this.cookieBannerHeading).toHaveText(
      'Cookies on Report receipt of waste'
    )
    await expect(this.cookieBannerContent).toBeDisplayed()
    await expect(this.cookieBannerContent).toHaveText(
      'We use some essential cookies to make this service work.\nWe’d also like to use analytics cookies so we can understand how you use the service and make improvements.'
    )
    await expect(this.acceptCookiesButton).toBeDisplayed()
    await expect(this.rejectCookiesButton).toBeDisplayed()
    await expect(this.viewCookiesLink).toBeDisplayed()
    await expect(this.viewCookiesLink).toHaveHref('/cookies')
  }

  async verifyCookieBannerIsNotDisplayed() {
    await expect(this.cookieBanner).not.toBeDisplayed()
  }

  async acceptOrRejectCookies(cookieAction) {
    if (cookieAction.trim() === 'accept') {
      await this.click(this.acceptCookiesButton)
    } else {
      await this.click(this.rejectCookiesButton)
    }
  }

  async hideCookieMessage() {
    await this.click(this.hideCookieMessageButton)
  }

  async verifyAcceptedOrRejectedCookiesBannerIsDisplayed(cookieAction) {
    await expect(this.cookieBanner).toBeDisplayed()
    await expect(this.visibleCookieBannerContent).toBeDisplayed()
    await expect(this.visibleCookieBannerContent).toHaveText(
      `You’ve ${cookieAction} analytics cookies. You can change your cookie settings at any time.`
    )
    await expect(this.visibleCookiesLinkInBanner).toBeDisplayed()
    await expect(this.visibleCookiesLinkInBanner).toHaveHref('/cookies')
    await expect(this.hideCookieMessageButton).toBeDisplayed()
  }

  async verifyCookiePreferencesSetCookieIsSet(value) {
    const cookie = await browser.getCookies(['cookie_preferences_set'])
    expect(cookie[0].value).toBe(value)
    const expiryDay = new Date(cookie[0].expiry * 1000)
      .toISOString()
      .slice(0, 10)
    const oneYearDay = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
    expect(expiryDay).toBe(oneYearDay)
  }

  async verifyGACookiesAreSet() {
    let recordedCookies = []
    let gaCookie
    let gaContainerCookie
    await browser.waitUntil(
      async () => {
        recordedCookies = await browser.getCookies()
        gaCookie = recordedCookies.find((cookie) => cookie.name === '_ga')
        gaContainerCookie = recordedCookies.find((cookie) =>
          /^_ga_[A-Z0-9]+$/.test(cookie.name)
        )
        return gaCookie !== undefined && gaContainerCookie !== undefined
      },
      {
        timeout: 500,
        interval: 100,
        timeoutMsg: 'Analytics cookies were not set within 500ms'
      }
    )
    expect(gaCookie).toBeDefined()
    expect(gaContainerCookie).toBeDefined()

    // though it should be 2 years, most browsers only allow for 400 days
    const expectedExpiryDay = new Date(Date.now() + 400 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
    for (const cookie of [gaCookie, gaContainerCookie]) {
      if (cookie?.expiry === undefined) {
        throw new Error('Analytics cookie has no expiry')
      }
      const expiryDay = new Date(cookie.expiry * 1000)
        .toISOString()
        .slice(0, 10)
      expect(expiryDay).toBe(expectedExpiryDay)
    }
  }

  async verifyGACookiesAreNotSet() {
    const allCookies = await browser.getCookies()
    const gaCookie = allCookies.find((cookie) => cookie.name === '_ga')
    const gaContainerCookie = allCookies.find((cookie) =>
      /^_ga_[A-Z0-9]+$/.test(cookie.name)
    )
    expect(gaCookie).toBeUndefined()
    expect(gaContainerCookie).toBeUndefined()
  }

  async verifyPaymentApproachingBannerIsDisplayed(dueByDate, organisationName) {
    const dueBy = new Date(dueByDate).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    })
    await expect(this.paymentBanner).toBeDisplayed()
    await expect(this.paymentBanner).toHaveText(
      [
        'Important',
        `Pay your annual service charge for ${organisationName} by ${dueBy} so you can keep reporting waste movements.`,
        'If you need help or have a question about the service charge, call 03000 203 781.'
      ].join('\n')
    )
  }

  async verifyPaymentOverdueBannerIsDisplayed(organisationName) {
    await expect(this.paymentBanner).toBeDisplayed()
    await expect(this.paymentBanner).toHaveText(
      [
        'Important',
        `Pay your annual service charge for ${organisationName} so you can report waste movements.`,
        'If you need help or have a question about service charge, call 03000 203 781'
      ].join('\n')
    )
  }
}

export { Page }
