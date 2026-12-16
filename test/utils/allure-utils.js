import allure, { addLink, addTag } from '@wdio/allure-reporter'

/** True when `npm run test:grid:smoke:admin-ui` started this process. */
export function smokeAllureRedaction() {
  return process.env.npm_lifecycle_event === 'test:grid:smoke:admin-ui'
}

/**
 * A copy of the headers with live credentials redacted.
 * Bearer tokens are always redacted. Basic auth is redacted for the admin UI smoke script.
 * @param {Object} headers - Request headers
 * @returns {Object}
 */
function redactRequestHeaders(headers) {
  const redactBasic = smokeAllureRedaction()
  return Object.fromEntries(
    Object.entries(headers ?? {}).map(([key, value]) => {
      const text = String(value)
      if (text.startsWith('Bearer ')) return [key, '[REDACTED]']
      if (redactBasic && text.startsWith('Basic ')) return [key, '[REDACTED]']
      return [key, value]
    })
  )
}

/**
 * A copy of a client list with each clientName hidden. The caller's array is left as it was.
 * @param {unknown} body
 * @returns {unknown}
 */
function redactClientNames(body) {
  if (!smokeAllureRedaction() || !Array.isArray(body)) return body
  return body.map((item) => {
    if (!item || typeof item !== 'object' || !('clientName' in item))
      return item
    return { ...item, clientName: '[REDACTED]' }
  })
}

/**
 * Log API request details to Allure report
 * @param {string} method - HTTP method (GET, POST, PUT, etc.)
 * @param {string} endpoint - API endpoint path
 * @param {string} url - Full request URL
 * @param {Object} headers - Request headers
 * @param {boolean} usingProxy - Whether the request is using a proxy
 * @param {string|Object} [data] - Request body data
 */
export async function logAllureRequest(
  method,
  endpoint,
  url,
  headers,
  httpProxy,
  data = null
) {
  allure.startStep(`${method} Request to ${endpoint}`)

  try {
    // Attach request details to Allure report
    allure.addAttachment('Request URL', url, 'text/plain')
    allure.addAttachment(
      'Request Headers',
      JSON.stringify(redactRequestHeaders(headers), null, 2),
      'application/json'
    )
    if (httpProxy) {
      allure.addAttachment('Using Proxy URL', httpProxy, 'text/plain')
    }
    if (data) {
      try {
        // Try to parse as JSON for better formatting
        const jsonData = typeof data === 'string' ? JSON.parse(data) : data
        allure.addAttachment(
          'Request Body',
          JSON.stringify(jsonData, null, 2),
          'application/json'
        )
      } catch {
        // If not JSON, attach as plain text
        allure.addAttachment('Request Body', data, 'text/plain')
      }
    }
  } finally {
    allure.endStep()
  }
}

/**
 * Log API response details to Allure report
 * @param {string} method - HTTP method (GET, POST, PUT, etc.)
 * @param {string} endpoint - API endpoint path
 * @param {number} statusCode - Response status code
 * @param {Object} headers - Response headers
 * @param {Object} body - Response body
 */
export async function logAllureResponse(
  method,
  endpoint,
  statusCode,
  headers,
  body = null
) {
  allure.startStep(`${method} Response from ${endpoint}`)

  try {
    allure.addAttachment('Response Status', `${statusCode}`, 'text/plain')
    allure.addAttachment(
      'Response Headers',
      JSON.stringify(headers, null, 2),
      'application/json'
    )
    allure.addAttachment(
      'Response Info',
      `Response received with content-type: ${headers['content-type'] || 'unknown'}`,
      'text/plain'
    )
    if (body) {
      allure.addAttachment(
        'Response Body',
        JSON.stringify(redactClientNames(body), null, 2),
        'application/json'
      )
    }
  } finally {
    allure.endStep()
  }
}

/**
 * TEMPORARY workaround: @wdio/allure-reporter maps Cucumber `@issue=KEY` to `label("issue", KEY)`
 * only; Allure shows Issues from **links** (`type: "issue"`). Remove this when the reporter uses
 * `issueLinkTemplate` for Cucumber @issue tags (see webdriverio/webdriverio wdio-allure-reporter).
 */

/** Keep in sync with `reporters[allure].issueLinkTemplate` (must contain `{}` for the issue id). */
export const ALLURE_ISSUE_LINK_TEMPLATE =
  'https://eaflood.atlassian.net/browse/{}'

/**
 * @param {{ tags?: { name: string }[] }} pickle
 * @param {string} [issueLinkTemplate]
 */
export async function addAllureIssueLinksFromPickleTags(
  pickle,
  issueLinkTemplate = ALLURE_ISSUE_LINK_TEMPLATE
) {
  if (!pickle?.tags?.length || !issueLinkTemplate.includes('{}')) return
  for (const tag of pickle.tags) {
    const m = String(tag.name).match(/^@?issue=(.+)$/i)
    if (!m) continue
    const issueId = m[1].trim()
    if (!issueId) continue
    const url = issueLinkTemplate.split('{}').join(issueId)
    await addLink(url, issueId, 'issue')
    await addTag(issueId)
  }
}
