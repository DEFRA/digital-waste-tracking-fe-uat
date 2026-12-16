import AllureReporter from '@wdio/allure-reporter'
import { smokeAllureRedaction } from '../utils/allure-utils.js'

/**
 * @typedef {Object} WebdriverCommand
 * @property {string} [command]
 * @property {string} [endpoint]
 * @property {{ text?: string, value?: string }} [body]
 * @property {unknown} [result]
 */

const CLIENT_SECRET_SELECTOR = '[data-testid="client-secret"]'
const ELEMENT_KEY = 'element-6066-11e4-a52e-4f735466cecf'

/**
 * Allure reporter that hides admin UI smoke secrets from the command log.
 * Other runs call through to the stock reporter.
 */
export default class SmokeAllureReporter extends AllureReporter {
  /** @type {Set<string>} */
  #secretElementIds = new Set()

  /** @param {WebdriverCommand} command */
  onBeforeCommand(command) {
    if (!smokeAllureRedaction() || command.command !== 'elementSendKeys') {
      super.onBeforeCommand(command)
      return
    }
    const text = command.body?.text
    if (typeof text !== 'string' || !adminPassword(text)) {
      super.onBeforeCommand(command)
      return
    }
    super.onBeforeCommand({
      ...command,
      body: { ...command.body, text: '[REDACTED]' }
    })
  }

  /** @param {WebdriverCommand} command */
  onAfterCommand(command) {
    if (smokeAllureRedaction() && isClientSecretFind(command)) {
      for (const id of elementIdsFrom(command.result)) {
        this.#secretElementIds.add(id)
      }
    }
    const elementId = textElementId(command)
    if (
      smokeAllureRedaction() &&
      elementId &&
      this.#secretElementIds.has(elementId)
    ) {
      super.onAfterCommand(withRedactedText(command))
      return
    }
    super.onAfterCommand(command)
  }
}

/**
 * @param {string} text
 * @returns {boolean}
 */
function adminPassword(text) {
  return [process.env.adminUiPassword, process.env.adminUiDeniedPassword]
    .filter((password) => password)
    .includes(text)
}

/**
 * @param {WebdriverCommand} command
 * @returns {boolean}
 */
function isClientSecretFind(command) {
  return (
    (command.command === 'findElement' || command.command === 'findElements') &&
    command.body?.value === CLIENT_SECRET_SELECTOR
  )
}

/**
 * @param {unknown} result
 * @returns {string[]}
 */
function elementIdsFrom(result) {
  const value =
    result && typeof result === 'object' && 'value' in result
      ? result.value
      : result
  const items = Array.isArray(value) ? value : [value]
  return items.map(elementId).filter((id) => id)
}

/**
 * @param {unknown} value
 * @returns {string|undefined}
 */
function elementId(value) {
  if (typeof value === 'string' && value) return value
  if (!value || typeof value !== 'object') return undefined
  if (typeof value[ELEMENT_KEY] === 'string') return value[ELEMENT_KEY]
  if (typeof value.ELEMENT === 'string') return value.ELEMENT
  return undefined
}

/**
 * @param {WebdriverCommand} command
 * @returns {string|undefined}
 */
function textElementId(command) {
  if (command.command !== 'getElementText') return undefined
  const match = String(command.endpoint ?? '').match(
    /\/element\/([^/]+)\/text$/
  )
  return match ? decodeURIComponent(match[1]) : undefined
}

/**
 * @param {WebdriverCommand} command
 * @returns {WebdriverCommand}
 */
function withRedactedText(command) {
  const result = command.result
  if (result && typeof result === 'object' && 'value' in result) {
    return { ...command, result: { ...result, value: '[REDACTED]' } }
  }
  if (typeof result === 'string') {
    return { ...command, result: '[REDACTED]' }
  }
  return command
}
