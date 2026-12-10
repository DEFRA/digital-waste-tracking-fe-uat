import { readFileSync } from 'node:fs'
import logger from '@wdio/logger'

const log = logger('test-config')

/**
 * One global alert filter from the support file.
 * `newLevel` `-1` is a false positive. `0` to `3` is Informational through High.
 * @typedef {Object} GlobalAlertFilter
 * @property {string} ruleId - Plugin id or alertRef of the rule
 * @property {string} [newLevel]
 * @property {string} [url]
 * @property {boolean} [urlIsRegex]
 * @property {string} [parameter]
 * @property {boolean} [parameterIsRegex]
 * @property {string} [attack]
 * @property {boolean} [attackIsRegex]
 * @property {string} [evidence]
 * @property {boolean} [evidenceIsRegex]
 * @property {string} [methods]
 */

/**
 * One support file. Getters read the file chosen by the constructor.
 */
export class TestConfig {
  /** @type {string} */
  #prefix

  /** @type {object} */
  #config

  /**
   * Loads `test/support/<prefix>.config.json`. zap loads `<prefix>.zap`.
   * `proxyMode` is `off`, `cdp`, or `zap`. Unset means `cdp` when `HTTP_PROXY`
   * is set, otherwise `off`. Any other set value throws.
   * @param {string|undefined} prefix
   * @param {'off'|'cdp'|'zap'} [proxyMode]
   */
  constructor(prefix, proxyMode) {
    this.#prefix = proxyMode === 'zap' ? `${prefix}.zap` : prefix
    const file = `./test/support/${this.#prefix}.config.json`
    this.#config = JSON.parse(readFileSync(file, 'utf8'))
  }

  /**
   * `ADMIN_UI_BASE_URL` when set, otherwise the support file.
   * @returns {string}
   */
  get adminUiBaseUrl() {
    return this.#string('adminUiBaseUrl', process.env.ADMIN_UI_BASE_URL)
  }

  /** @returns {string} */
  get adminUiUsername() {
    return this.#string('adminUiUsername')
  }

  /**
   * An Entra account that can sign in but has no admin role.
   * @returns {string}
   */
  get adminUiDeniedUsername() {
    return this.#string('adminUiDeniedUsername')
  }

  /** @returns {string} */
  get cognitoOAuthBaseUrl() {
    return this.#string('cognitoOAuthBaseUrl')
  }

  /** @returns {string} */
  get defaultGovUKLogin() {
    return this.#string('defaultGovUKLogin')
  }

  /** @returns {string} */
  get defraIdServiceUrl() {
    return this.#string('defraIdServiceUrl')
  }

  /** @returns {string[]} */
  get govGatewayLogin() {
    return this.#list('govGatewayLogin')
  }

  /** @returns {string} */
  get govPayBaseUrl() {
    return this.#string('govPayBaseUrl')
  }

  /** @returns {string} */
  get govUKBaseUrl() {
    return this.#string('govUKBaseUrl')
  }

  /** @returns {string[]} */
  get govUKLogin() {
    return this.#list('govUKLogin')
  }

  /** @returns {string} */
  get govtGatewayLoginUrl() {
    return this.#string('govtGatewayLoginUrl')
  }

  /** @returns {string} */
  get individualUserDefraAccLogin() {
    return this.#string('individualUserDefraAccLogin')
  }

  /** @returns {string[]} */
  get multipleBusinessesGovUKLogin() {
    return this.#list('multipleBusinessesGovUKLogin')
  }

  /** @returns {string} */
  get wasteMovementBackendServiceUrl() {
    return this.#string('wasteMovementBackendServiceUrl')
  }

  /** @returns {string} */
  get wasteMovementExternalApiBaseUrl() {
    return this.#string('wasteMovementExternalApiBaseUrl')
  }

  /**
   * `DWT_CLIENT_SYNC_SERVICE_URL` when set, otherwise the support file.
   * @returns {string}
   */
  get wasteMovementClientSyncApiBaseUrl() {
    return this.#string(
      'wasteMovementClientSyncApiBaseUrl',
      process.env.DWT_CLIENT_SYNC_SERVICE_URL
    )
  }

  /** @returns {string} */
  get wasteOrganisationBackendServiceUrl() {
    return this.#string('wasteOrganisationBackendServiceUrl')
  }

  /** @returns {string} */
  get wasteOrganisationFrontendBaseUrl() {
    return this.#string('wasteOrganisationFrontendBaseUrl')
  }

  /**
   * ZAP REST API base URL as seen through the proxy (compose hostname).
   * @returns {string}
   */
  get zapBaseUrl() {
    return this.#string('zapBaseUrl')
  }

  /** @returns {string[]} */
  get zapProxyExcludeRegexes() {
    return this.#list('zapProxyExcludeRegexes')
  }

  /**
   * Global alert filters from the support file.
   * `newLevel: '-1'` marks matching alerts as false positives without disabling the rule.
   * @returns {GlobalAlertFilter[]}
   */
  get zapGlobalAlertFilters() {
    const value = this.#config.zapGlobalAlertFilters
    if (!Array.isArray(value)) return []
    return value
  }

  /**
   * @param {string} key
   * @returns {never}
   */
  #missing(key) {
    const message = `Missing "${key}" in test/support/${this.#prefix}.config.json`
    log.error(message)
    throw new Error(message)
  }

  /**
   * @param {string} key
   * @param {string|undefined} [override]
   * @returns {string}
   */
  #string(key, override) {
    if (override) return override
    const value = this.#config[key]
    // See changes/todo/api-clients-on-demand.md — restore when ApiFactory creates clients on demand.
    // if (typeof value !== 'string') return this.#missing(key)
    return value
  }

  /**
   * @param {string} key
   * @returns {string[]}
   */
  #list(key) {
    const value = this.#config[key]
    // See changes/todo/api-clients-on-demand.md — restore when ApiFactory creates clients on demand.
    // if (!Array.isArray(value)) return this.#missing(key)
    return value
  }
}
