import { Page } from 'page-objects/page'

class UserNotAuthenticatedPage extends Page {
  // locators
  get signInButton() {
    return $('a.govuk-button[href="/signin-oidc"]')
  }

  // assertions
  async verifyUserIsOnUserNotAuthenticatedPage() {
    await this.verifyPageTitle()
    await this.verifyPageHeading()
    await expect(this.signInButton).toBeDisplayed()
  }
}

export default new UserNotAuthenticatedPage()
