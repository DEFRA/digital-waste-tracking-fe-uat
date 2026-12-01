import { BaseAPI } from './base-api.js'

/**
 * @typedef {Object} GlobalAlertFilter
 * @property {string|number} ruleId - Plugin id or alertRef of the rule
 * @property {string} [newLevel] - `-1` false positive, `0`-`3` Informational-Low/Medium/High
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
 * Client for the ZAP REST API.
 * `baseUrl` is `TestConfig.zapBaseUrl` (compose hostname). Requests go through
 * `HTTP_PROXY` so Node on the host can reach that hostname via ZAP.
 */
export class ZapApi extends BaseAPI {
  /**
   * @param {string} baseUrl - `zapBaseUrl` from the support file
   * @param {string|undefined} httpProxy - `HTTP_PROXY`
   * @param {string|undefined} apiKey - `ZAP_API_KEY`
   */
  constructor(baseUrl, httpProxy, apiKey) {
    super(baseUrl, httpProxy)
    this.apiKey = apiKey
  }

  /**
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async newSession() {
    return this.get(
      this.#endpoint('/JSON/core/action/newSession/', {
        name: 'digital-waste-tracking-uat',
        overwrite: 'true'
      })
    )
  }

  /**
   * @returns {Promise<import('./base-api.js').TextResponse>}
   */
  async htmlReport() {
    return this.getText(this.#endpoint('/OTHER/core/other/htmlreport/'))
  }

  /**
   * @returns {Promise<import('./base-api.js').TextResponse>}
   */
  async jsonReport() {
    return this.getText(this.#endpoint('/OTHER/core/other/jsonreport/'))
  }

  /**
   * Gets number of alerts grouped by each risk level.
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async alertsSummary() {
    return this.get(this.#endpoint('/JSON/alert/view/alertsSummary/'))
  }

  /**
   * Disable a passive scan rule (omit from scan; alertThreshold OFF).
   * @param {string} scannerId - Passive scan rule id (plugin id)
   * @param {'OFF'|'DEFAULT'|'LOW'|'MEDIUM'|'HIGH'} [alertThreshold='OFF']
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async setPassiveScannerAlertThreshold(scannerId, alertThreshold = 'OFF') {
    return this.get(
      this.#endpoint('/JSON/pscan/action/setScannerAlertThreshold/', {
        id: scannerId,
        alertThreshold
      })
    )
  }

  /**
   * Add a global alert filter (Options > Global Alert Filters). Filters are persisted in the
   * ZAP config and applied to every alert raised for a matching rule, so the matching
   * instance is dropped from the reports without disabling the rule.
   * @param {Object} filter
   * @param {string|number} filter.ruleId - Plugin id or alertRef of the rule
   * @param {string} [filter.newLevel='-1'] - `-1` marks the alert as a false positive;
   * `0`-`3` reclassify to Informational-Low/Medium/High
   * @param {string} [filter.url] - URL to match
   * @param {boolean} [filter.urlIsRegex=false]
   * @param {string} [filter.parameter]
   * @param {boolean} [filter.parameterIsRegex=false]
   * @param {string} [filter.attack]
   * @param {boolean} [filter.attackIsRegex=false]
   * @param {string} [filter.evidence]
   * @param {boolean} [filter.evidenceIsRegex=false]
   * @param {string} [filter.methods] - Comma separated HTTP methods
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async addGlobalAlertFilter({
    ruleId,
    newLevel = '-1',
    url,
    urlIsRegex = false,
    parameter,
    parameterIsRegex = false,
    attack,
    attackIsRegex = false,
    evidence,
    evidenceIsRegex = false,
    methods
  }) {
    return this.get(
      this.#endpoint('/JSON/alertFilter/action/addGlobalAlertFilter/', {
        ruleId: String(ruleId),
        newLevel: String(newLevel),
        url,
        urlIsRegex: String(urlIsRegex),
        parameter,
        parameterIsRegex: String(parameterIsRegex),
        attack,
        attackIsRegex: String(attackIsRegex),
        evidence,
        evidenceIsRegex: String(evidenceIsRegex),
        methods
      })
    )
  }

  /**
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async globalAlertFilterList() {
    return this.get(
      this.#endpoint('/JSON/alertFilter/view/globalAlertFilterList/')
    )
  }

  /**
   * Exclude URLs matching the regex from the proxy (not stored in Sites/History, not scanned).
   * Regex syntax is Java regex as used by ZAP.
   * Note: ZAP 2.17 does not expose pscan/action/excludeFromScan — use this instead.
   * @param {string} regex
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async excludeFromProxy(regex) {
    return this.get(
      this.#endpoint('/JSON/core/action/excludeFromProxy/', { regex })
    )
  }

  /**
   * @returns {Promise<import('./base-api.js').JsonResponse>}
   */
  async getExcludedFromProxy() {
    return this.get(this.#endpoint('/JSON/core/view/excludedFromProxy/'))
  }

  /**
   * Apply multiple proxy URL exclude regexes (Global Exclude URL).
   * @param {string[]} regexes
   * @returns {Promise<string[]>} the excludes registered in ZAP after applying
   */
  async excludeUrlsFromProxy(regexes = []) {
    for (const regex of regexes) {
      const response = await this.excludeFromProxy(regex)
      if (response.statusCode !== 200 || response.json?.Result !== 'OK') {
        throw new Error(
          `ZAP excludeFromProxy failed for regex "${regex}": status=${response.statusCode} body=${JSON.stringify(response.json)}`
        )
      }
    }

    const listed = await this.getExcludedFromProxy()
    return listed.json?.excludedFromProxy ?? []
  }

  /**
   * @param {string} path - API path
   * @param {Record<string, string>} [queryParams={}]
   * @returns {string}
   */
  #endpoint(path, queryParams = {}) {
    const search = new URLSearchParams({ apikey: this.apiKey })

    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== null) {
        search.set(key, value)
      }
    }

    return `${path}?${search}`
  }
}
