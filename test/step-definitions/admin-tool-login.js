import { Given, Then, When } from '@wdio/cucumber-framework'
import AdminToolLoginPage from '../page-objects/waste-organisation-admin-tool/login.page.js'
import SoftwareProvidersPage from '../page-objects/waste-organisation-admin-tool/software-providers.page.js'
import { getDeniedAdminUiCredentials } from '../utils/admin-tool-credentials.js'
import { signInIfAsked } from '../utils/sign-in-to-admin-tool.js'

const adminPaths = {
  'the home page': '/',
  'software providers': '/software-providers',
  'waste organisations': '/reporting/waste-organisations'
}

/**
 * @param {string} page
 * @returns {string}
 */
function adminPath(page) {
  const pathname = adminPaths[page]
  if (!pathname) {
    throw new Error(`Unknown admin tool page: ${page}`)
  }
  return pathname
}

/**
 * Local Docker and the admin UI CI sign in through floci-az, which has the
 * admin role. The no-role account only exists on Entra.
 * @param {import('../types/globals.js').CucumberWorld} world
 * @returns {Promise<boolean>}
 */
async function signInWithoutARole(world) {
  const baseUrl = world.testConfig.adminUiBaseUrl
  await AdminToolLoginPage.open(baseUrl)
  await AdminToolLoginPage.waitUntilSettled(baseUrl)
  if (await AdminToolLoginPage.continueToSignInIfAsked(baseUrl)) {
    await AdminToolLoginPage.waitUntilSettled(baseUrl)
  }

  if (!(await AdminToolLoginPage.isOnEntra())) {
    if (world.testEnv.environment === 'local') {
      world.testMemory.deniedAdminSignInNotUsed = true
      await world.log(
        'ENVIRONMENT is local, so floci-az signs in and the no-role account is not used'
      )
      return false
    }
    throw new Error('Entra ID did not ask the no-role account to sign in')
  }

  const { username, password } = getDeniedAdminUiCredentials(world)
  await AdminToolLoginPage.signInWithEntra(username, password, baseUrl)
  return true
}

Given(
  'the user opens the admin tool sign-in page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await AdminToolLoginPage.open(this.testConfig.adminUiBaseUrl)
  }
)

Given(
  'the user opens the admin tool',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await AdminToolLoginPage.open(this.testConfig.adminUiBaseUrl)
    await signInIfAsked(this)
  }
)

Then(
  'the sign-in page should say what the portal is for',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await AdminToolLoginPage.verifySignInPage(
      this.testConfig.adminUiBaseUrl,
      this.testEnv.environment
    )
  }
)

Then(
  'the user should be signed in to the admin tool',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await AdminToolLoginPage.verifyUserIsSignedIn(
      this.testConfig.adminUiBaseUrl,
      this.testEnv.environment
    )
  }
)

Given(
  'the user opens the software providers page before signing in',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await SoftwareProvidersPage.open(this.testConfig.adminUiBaseUrl)
    await signInIfAsked(this)
  }
)

Then(
  'the user should be on the software providers page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await SoftwareProvidersPage.verifyPageIsDisplayed(
      this.testConfig.adminUiBaseUrl,
      this.testEnv.environment
    )
  }
)

Given(
  'the user signs in to the admin tool with an account that has no role',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await signInWithoutARole(this)
  }
)

When(
  'the user opens {string} in the admin tool',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    page
  ) {
    const pathname = adminPath(page)
    this.testMemory.adminPath = pathname
    if (this.testMemory.deniedAdminSignInNotUsed) return
    await AdminToolLoginPage.openPath(this.testConfig.adminUiBaseUrl, pathname)
  }
)

When(
  'the user opens the admin tool sign-in page for software providers',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    this.testMemory.adminPath = adminPaths['software providers']
    if (this.testMemory.deniedAdminSignInNotUsed) return
    await AdminToolLoginPage.openSignInFor(
      this.testConfig.adminUiBaseUrl,
      adminPaths['software providers']
    )
  }
)

Then(
  'the admin tool should say the user does not have access',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    if (this.testMemory.deniedAdminSignInNotUsed) return
    await AdminToolLoginPage.verifyNoAccess(
      this.testConfig.adminUiBaseUrl,
      this.testEnv.environment,
      this.testMemory.adminPath
    )
  }
)
