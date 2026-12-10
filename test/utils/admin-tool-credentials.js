/**
 * @param {import('../types/globals.js').CucumberWorld} world
 */
export function getAdminUiCredentials(world) {
  const username = world.testConfig.adminUiUsername
  const password = world.testEnv.adminUiPassword

  if (!username) {
    throw new Error('adminUiUsername is not set in the environment config file')
  }

  if (!password) {
    throw new Error(
      'adminUiPassword is not set. Add export adminUiPassword=<value> to env.sh'
    )
  }

  return { username, password }
}

/**
 * An Entra account that authenticates and is then refused by the admin tool.
 * @param {import('../types/globals.js').CucumberWorld} world
 */
export function getDeniedAdminUiCredentials(world) {
  const username = world.testConfig.adminUiDeniedUsername
  const password = world.testEnv.adminUiDeniedPassword

  if (!username) {
    throw new Error(
      'adminUiDeniedUsername is not set in the environment config file'
    )
  }

  if (!password) {
    throw new Error(
      'adminUiDeniedPassword is not set. Add export adminUiDeniedPassword=<value> to env.sh'
    )
  }

  return { username, password }
}
