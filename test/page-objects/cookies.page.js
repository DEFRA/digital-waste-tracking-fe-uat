import { Page } from 'page-objects/page'

class CookiesPage extends Page {
  get cookiesDescription() {
    return $('h1 + p.govuk-body')
  }

  get essentialCookiesHeading() {
    return $('h2.govuk-heading-m')
  }

  get essentialCookiesDescription() {
    return $('h2 + p.govuk-body')
  }

  get essentialCookiesHeadingWithGA() {
    return $('h2.govuk-heading-m:nth-child(4)')
  }

  get essentialCookiesDescriptionWithGA() {
    return $('h2.govuk-heading-m:nth-child(4) + p.govuk-body')
  }

  get gaCookiesHeading() {
    return $('h2.govuk-heading-m:nth-child(7)')
  }

  get gaCookiesDescription() {
    return $('h2.govuk-heading-m:nth-child(7) + p.govuk-body')
  }

  get gaCookiesHeadingWithGA() {
    return $('h2.govuk-heading-m:nth-child(7)')
  }

  get gaCookiesTable() {
    return $('h2.govuk-heading-m:nth-child(7) + p + p + table')
  }

  get cookiesTable() {
    return $('table.govuk-table')
  }

  get useCookiesRadio() {
    return $('input[id="cookies[analytics]"]')
  }

  get doNotUseCookiesRadio() {
    return $('input[id="cookies[analytics]-2"]')
  }

  get saveCookiePreferencesButton() {
    return $(".govuk-button[type='submit']")
  }

  get notificationBanner() {
    return $('.govuk-notification-banner')
  }

  get notificationBannerReturnToOriginalPageLink() {
    return $('.govuk-notification-banner__link')
  }

  async verifyCookiesInformationIsDisplayed(isGoogleAnalyticsEnabled) {
    await this.verifyPageTitle()
    await this.verifyPageHeading()
    await expect(this.cookiesDescription).toBeDisplayed()
    await expect(this.cookiesDescription).toHaveText(
      'This service puts small files (known as cookies) onto your computer. These cookies are used to make the service work and to collect and store information about how you use the service.'
    )
    const essentialCookiesHeading = isGoogleAnalyticsEnabled
      ? this.essentialCookiesHeadingWithGA
      : this.essentialCookiesHeading
    const essentialCookiesDescription = isGoogleAnalyticsEnabled
      ? this.essentialCookiesDescriptionWithGA
      : this.essentialCookiesDescription
    await expect(essentialCookiesHeading).toBeDisplayed()
    await expect(essentialCookiesHeading).toHaveText('Essential cookies')
    await expect(essentialCookiesDescription).toBeDisplayed()
    await expect(essentialCookiesDescription).toHaveText(
      'Essential cookies keep your information secure while you use this service. We do not need to ask permission to use them.'
    )
    await this.verifyCookiesTable(
      this.cookiesTable,
      ['Name', 'Purpose', 'Expires'],
      [
        ['userSession', 'Keeps you signed in', '4 hours'],
        ['session', 'Stores session data', '4 hours'],
        [
          'bell-defraId',
          'Used to sign in with Defra ID',
          'When you close your browser'
        ],
        [
          'authenticity_token',
          'Validates that the request is from our site',
          'When you close your browser'
        ],
        ['lang', 'Remembers your language choice', '400 days'],
        [
          'cookie_preferences_set',
          'Saves your cookie consent settings',
          '1 year'
        ]
      ]
    )
    if (isGoogleAnalyticsEnabled) {
      await expect(this.gaCookiesHeading).toBeDisplayed()
      await expect(this.gaCookiesHeading).toHaveText(
        'Cookies that measure how you use this service'
      )
      await expect(this.gaCookiesDescription).toBeDisplayed()
      await expect(this.gaCookiesDescription).toHaveText(
        'We use Google Analytics, loaded via Google Tag Manager, to collect anonymised information about how you use this service, for example what pages you visit and what you click on.'
      )
      await this.verifyCookiesTable(
        this.gaCookiesTable,
        ['Name', 'Purpose', 'Expires'],
        [
          [
            '_ga',
            'Checks if you’ve visited this service before. This helps us count how many people visit the service.',
            '2 years'
          ],
          [
            '_ga_[random ID]',
            'Used by Google Analytics to find and track an individual session with your device.',
            '2 years'
          ]
        ]
      )

      await this.useCookiesRadio.scrollIntoView({
        block: 'center',
        behavior: 'smooth'
      })
      await expect(this.useCookiesRadio).not.toBeChecked()
      await this.doNotUseCookiesRadio.scrollIntoView({
        block: 'center',
        behavior: 'smooth'
      })
      await expect(this.doNotUseCookiesRadio).not.toBeChecked()
    }
  }

  /**
   * @param {import('webdriverio').ChainablePromiseElement} table
   * @param {string[]} expectedHeaders
   * @param {string[][]} data
   */
  async verifyCookiesTable(table, expectedHeaders, data) {
    await expect(table).toBeDisplayed()
    const tableHeaders = await table.$$('thead th')
    for (let i = 0; i < expectedHeaders.length; i++) {
      await expect(tableHeaders[i]).toBeDisplayed()
      await expect(tableHeaders[i]).toHaveText(expectedHeaders[i])
    }
    const tableRows = await table.$$('tbody tr')
    for (let i = 0; i < data.length; i++) {
      const tableData = await tableRows[i].$$('td')
      for (let j = 0; j < data[i].length; j++) {
        await expect(tableData[j]).toBeDisplayed()
        await expect(tableData[j]).toHaveText(data[i][j])
      }
    }
  }

  async verifyUsersCookiePreferencesAreCorrectlySet(cookiePreference) {
    if (cookiePreference === 'accepted') {
      await expect(this.useCookiesRadio).toBeChecked()
      await expect(this.doNotUseCookiesRadio).not.toBeChecked()
    } else {
      await expect(this.useCookiesRadio).not.toBeChecked()
      await expect(this.doNotUseCookiesRadio).toBeChecked()
    }
  }

  async changeCookiePreference(cookieChoice) {
    const radio =
      cookieChoice === 'use analytics cookies'
        ? this.useCookiesRadio
        : this.doNotUseCookiesRadio
    await radio.scrollIntoView({ block: 'center' })
    await radio.click()
    expect(radio).toBeChecked()
    await this.click(this.saveCookiePreferencesButton)
  }

  async returnToTheOriginalPage() {
    await this.click(this.notificationBannerReturnToOriginalPageLink)
  }

  async verifyNotificationBannerIsDisplayed() {
    await this.notificationBanner.scrollIntoView({
      block: 'center',
      behavior: 'smooth'
    })
    await expect(this.notificationBanner).toBeDisplayed()
    await expect(this.notificationBanner).toHaveText(
      [
        'Success',
        'Your cookie settings were saved',
        'Other government services may set additional cookies and, if so, will have their own cookie policy and banner.',
        'Go back to the page you were looking at'
      ].join('\n')
    )
    await expect(
      this.notificationBannerReturnToOriginalPageLink
    ).toBeDisplayed()
    await expect(this.notificationBannerReturnToOriginalPageLink).toHaveText(
      'Go back to the page you were looking at'
    )
  }
}

export default new CookiesPage()
