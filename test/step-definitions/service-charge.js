import PayServiceChargePage from '../page-objects/pay-service-charge.page.js'
import ReviewServiceChargePage from '../page-objects/review-service-charge.page.js'
import { When, Then } from '@wdio/cucumber-framework'
import GovPayPage from '../page-objects/gov-pay.page.js'
import MyAccountHomePage from '../page-objects/my-account-home.page.js'
import ServiceChargePaymentDetailsPage from '../page-objects/service-charge-payment-details.page.js'
import NextActionPage from '../page-objects/next-action.page.js'
import DownloadSpreadsheetPage from '../page-objects/download-spreadsheet.page.js'
import UploadSpreadsheetPage from '../page-objects/upload-spreadsheet.page.js'
import UploadSuccessfulPage from '../page-objects/upload-successful.page.js'
import ManageApiCodePage from '../page-objects/manage-api-code.page.js'

When(
  'the user continues to pay the service charge',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.continueToPayServiceCharge()
  }
)

When(
  'user cancels the pay service charge',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.cancelPayServiceCharge()
  }
)

When(
  'the user allowed to review the service charge details',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await ReviewServiceChargePage.verifyUserIsOnReviewServiceChargePage(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
  }
)

When(
  'user cancels the review service charge',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await ReviewServiceChargePage.cancelReviewServiceCharge()
  }
)

When(
  'a service charge payment is already in progress for the organisation',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await MyAccountHomePage.verifyUserIsOnMyAccountHomePage()
    await PayServiceChargePage.open()
    await PayServiceChargePage.continueToGovPay(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )

    this.testMemory.uniquePaymentReference =
      await GovPayPage.verifyUserIsOnGovPayPage()
    expect(this.testMemory.uniquePaymentReference).toBeDefined()
  }
)

When(
  'the user re-attempts to pay service charge through GOV.UK Pay',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.open()
    await PayServiceChargePage.continueToGovPay(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
  }
)

When(
  'user opens a new tab and navigates to pay service charge',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.openInNewTab()
    await PayServiceChargePage.continueToGovPay(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
  }
)

Then(
  'same payment session should be resumed and user should be redirected to GOV.UK Pay',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    const uniquePaymentReference = await GovPayPage.verifyUserIsOnGovPayPage()
    expect(uniquePaymentReference).toBe(this.testMemory.uniquePaymentReference)
  }
)

When(
  /^the service charge is( not)? (due|overdue)( in (\d+) month)?( for the organisation)?$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    notDue,
    dueState,
    dueInMonths,
    forTheOrganisation
  ) {
    if (!this.testMemory.tags.includes('@defra-id-real')) {
      const disableAfterDate = new Date()
      if (notDue) {
        disableAfterDate.setFullYear(disableAfterDate.getFullYear() + 1)
      } else if (dueState === 'overdue') {
        // disableAfterDate.setFullYear(disableAfterDate.getFullYear() - 1)
        disableAfterDate.setUTCMonth(disableAfterDate.getUTCMonth() - 2)
        disableAfterDate.setUTCHours(0, 0, 0, 0)
        this.testMemory.dueByDate = disableAfterDate.toISOString()
      } else if (dueInMonths) {
        disableAfterDate.setUTCMonth(
          disableAfterDate.getUTCMonth() + Number(dueInMonths)
        )
        disableAfterDate.setUTCHours(0, 0, 0, 0)
        this.testMemory.dueByDate = disableAfterDate.toISOString()
      } else {
        disableAfterDate.setUTCMonth(disableAfterDate.getUTCMonth() + 2)
        disableAfterDate.setUTCHours(0, 0, 0, 0)
        this.testMemory.dueByDate = disableAfterDate.toISOString()
      }
      const response =
        await this.testMemory.apis.wasteOrganisationBackendAPI.updateOrganisationDetails(
          this.testMemory.organisationId,
          {
            organisation: {
              disableAfter: disableAfterDate.toISOString()
            }
          }
        )
      expect(response.statusCode).toBe(200)
      this.testMemory.organisationDisableAfter = disableAfterDate.toISOString()
    }
  }
)

When(
  'the service charge has already been paid',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    dataTable
  ) {
    const paymentDetails = dataTable.rowsHash()

    await MyAccountHomePage.verifyUserIsOnMyAccountHomePage()

    await PayServiceChargePage.open()
    await PayServiceChargePage.verifyUserIsOnPayServiceChargePage()
    await PayServiceChargePage.continueToPayServiceCharge()
    await ReviewServiceChargePage.verifyUserIsOnReviewServiceChargePage(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
    await ReviewServiceChargePage.continueToMakePayment()

    const uniquePaymentReference = await GovPayPage.verifyUserIsOnGovPayPage()
    this.testMemory.uniquePaymentReference = uniquePaymentReference
    await GovPayPage.submitCardDetails(paymentDetails.card_number)
    await GovPayPage.verifyUserIsOnGovPayConfirmPage(uniquePaymentReference)
    await GovPayPage.confirmPayment()

    await ServiceChargePaymentDetailsPage.verifyUserIsOnServiceChargePaymentDetailsPage()

    await GovPayPage.waitForPaymentStatus(
      this.testMemory.apis.govPayAPI,
      uniquePaymentReference
    )

    await MyAccountHomePage.open()
    await MyAccountHomePage.verifyUserIsOnMyAccountHomePage()
  }
)

When(
  /user pays the service charge using (a valid |)"([A-Za-z ]+)" "([A-Za-z ]+)" card "([0-9]+)"/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    isValid,
    cardBrand,
    cardType,
    cardNumber
  ) {
    await MyAccountHomePage.navigateToPayServiceChargePage()
    await PayServiceChargePage.verifyUserIsOnPayServiceChargePage()
    await PayServiceChargePage.continueToPayServiceCharge()
    await ReviewServiceChargePage.verifyUserIsOnReviewServiceChargePage(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
    await ReviewServiceChargePage.continueToMakePayment()

    const uniquePaymentReference = await GovPayPage.verifyUserIsOnGovPayPage()
    this.testMemory.uniquePaymentReference = uniquePaymentReference
    await GovPayPage.submitCardDetails(cardNumber)

    if (isValid.trim() === 'a valid') {
      await GovPayPage.verifyUserIsOnGovPayConfirmPage(uniquePaymentReference)
      await GovPayPage.confirmPayment()
    }
  }
)

Then(
  /^the payment should be "(successful|unsuccessful)"$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    status
  ) {
    const json = await GovPayPage.waitForPaymentStatus(
      this.testMemory.apis.govPayAPI,
      this.testMemory.uniquePaymentReference
    )
    this.testMemory.paymentStatus = json

    if (status === 'unsuccessful') {
      expect(json.state.status).toMatch(/^(failed|error)$/)
    } else {
      const paymentReference =
        await ServiceChargePaymentDetailsPage.getPaymentReference()
      expect(json.state.status).toBe('success')
      expect(json.reference).toBe(paymentReference)
      expect(json.metadata.organisationId).toBe(this.testMemory.organisationId)
      this.testMemory.paymentId = json.payment_id
      this.testMemory.paymentReference = json.reference
      this.testMemory.paymentOrganisationId = json.metadata.organisationId
      this.testMemory.paymentServicePeriodStart =
        json.metadata.servicePeriodStart
      this.testMemory.paymentServicePeriodEnd = json.metadata.servicePeriodEnd
      this.testMemory.refundSummary = json.refund_summary
      expect(this.testMemory.refundSummary?.status).toBe('available')
      expect(this.testMemory.refundSummary.amount_available).toBeDefined()
      // disableAfter flag on the organisation must reflect the future date
      const organisationDetails =
        await this.testMemory.apis.wasteOrganisationBackendAPI.getOrganisationDetails(
          this.testMemory.organisationId,
          this.testMemory.defraIdMockUserId
        )
      const endDate = new Date(
        this.testMemory.organisationDisableAfter
          ? this.testMemory.organisationDisableAfter
          : this.testEnv.govPayServiceFreePeriodEnd
      )
      endDate.setFullYear(endDate.getFullYear() + 1)
      expect(organisationDetails.json.organisation.disableAfter).toBe(
        endDate.toISOString()
      )
      const locale =
        ServiceChargePaymentDetailsPage.usersLanguagePreference === 'cy'
          ? 'cy-GB'
          : 'en-GB'
      const month = endDate.toLocaleDateString(locale, { month: 'long' })
      const year = endDate.getFullYear()
      this.testMemory.nextPaymentDueDate = `${month} ${year}`
    }
    expect(json.state.finished).toBe(true)
  }
)

Then(
  'the user should see an error message {string}',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    expectedErrorMessage
  ) {
    await GovPayPage.verifyUserIsOnGovPayErrorPage(expectedErrorMessage)
    await GovPayPage.continueAfterPaymentError()
    await ServiceChargePaymentDetailsPage.verifyUserIsOnServiceChargeFailedPaymentDetailsPage()
  }
)

Then(
  'the user should see the service charge notification banner',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    dataTable
  ) {
    const expectedMessages = dataTable.rowsHash()
    await MyAccountHomePage.verifyServiceChargeNotificationBanner(
      expectedMessages.heading,
      expectedMessages.body
    )
  }
)

When(
  'user attempts to re-try the payment after the error',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    // await GovPayPage.continueAfterPaymentError()
    // await ServiceChargePaymentDetailsPage.verifyUserIsOnServiceChargeFailedPaymentDetailsPage()
    await ServiceChargePaymentDetailsPage.retryPayment()
  }
)

Then(
  'the user is redirected to intiate payment page',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.verifyUserIsOnPayServiceChargePage()
    await PayServiceChargePage.continueToPayServiceCharge()
    await ReviewServiceChargePage.verifyUserIsOnReviewServiceChargePage(
      this.testMemory.organisationDisableAfter
        ? this.testMemory.organisationDisableAfter
        : this.testEnv.govPayServiceFreePeriodEnd
    )
    await ReviewServiceChargePage.continueToMakePayment()
    const uniquePaymentReference = await GovPayPage.verifyUserIsOnGovPayPage()
    expect(uniquePaymentReference).not.toBe(
      this.testMemory.uniquePaymentReference
    )
  }
)

When(
  'the user re-attempts to pay service charge',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function () {
    await PayServiceChargePage.open()
    await MyAccountHomePage.isServiceChargeNotificationBannerDisplayed()
  }
)

Then(
  /^refund summary status should be "([^"]+)" with remaining amount available$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    status
  ) {
    expect(this.testMemory.expectedRefundAmountAvailable).toBeDefined()

    const { refundSummary } = await GovPayPage.verifyRefundSummaryStatus(
      this.testMemory.apis.govPayAPI,
      this.testMemory.uniquePaymentReference,
      status,
      this.testMemory.expectedRefundAmountAvailable
    )
    this.testMemory.refundSummary = refundSummary
  }
)

When(
  /^the user requests a (full|partial) refund(?: of ([0-9]+))? for the payment$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    refundType,
    refundAmount
  ) {
    const { expectedRefundAmountAvailable, refundResponse, refundId } =
      await GovPayPage.issueRefund(
        this.testMemory.apis.govPayAPI,
        this.testMemory.uniquePaymentReference,
        this.testMemory.refundSummary,
        refundType,
        refundAmount
      )

    this.testMemory.expectedRefundAmountAvailable =
      expectedRefundAmountAvailable
    this.testMemory.refundResponse = refundResponse
    this.testMemory.refundId = refundId

    this.testMemory.refundWebhookResponse =
      await this.testMemory.apis.wasteOrganisationFrontendAPI.invokeWebhookForRefund(
        this.testMemory.paymentReference,
        this.testMemory.organisationId,
        this.testMemory.paymentId,
        this.testMemory.paymentServicePeriodStart,
        this.testMemory.paymentServicePeriodEnd,
        this.testEnv.govPayWebhookSigningSecret
      )
  }
)

Then(
  /^the refund should be "(successful)"$/,
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    status
  ) {
    expect(status).toBe('successful')
    expect(this.testMemory.refundResponse.statusCode).toBe(202)
    expect(this.testMemory.refundId).toBeDefined()
    expect([200, 204]).toContain(
      this.testMemory.refundWebhookResponse.statusCode
    )

    this.testMemory.disableAfter =
      await ServiceChargePaymentDetailsPage.verifyOrganisationDisableAfter(
        this.testMemory.apis.wasteOrganisationBackendAPI,
        this.testMemory.paymentOrganisationId,
        this.testMemory.defraIdMockUserId,
        this.testMemory.paymentServicePeriodStart
      )
  }
)

Then(
  'the user should see a {string} on {string}',
  /** @this {import('../types/globals.js').CucumberWorld} */ async function (
    benner,
    page
  ) {
    if (page === 'account home page') {
      this.testMemory.currentPage = MyAccountHomePage
      await this.testMemory.currentPage.open()
    } else if (page === 'next action page') {
      this.testMemory.currentPage = NextActionPage
      await this.testMemory.currentPage.open()
    } else if (page === 'download page') {
      this.testMemory.currentPage = DownloadSpreadsheetPage
      await this.testMemory.currentPage.open()
    } else if (page === 'upload page' || page === 'update page') {
      const mode = page === 'upload page' ? 'upload' : 'update'
      await NextActionPage.open()
      await NextActionPage.selectNextAction(
        mode === 'upload' ? 'uploadSpreadsheet' : 'updateSpreadsheet'
      )
      await UploadSpreadsheetPage.verifyUserIsOnUploadSpreadsheetPage(mode)
      this.testMemory.currentPage = UploadSpreadsheetPage
    } else if (page === 'upload successful page') {
      await NextActionPage.open()
      await NextActionPage.selectNextAction('uploadSpreadsheet')
      await UploadSpreadsheetPage.verifyUserIsOnUploadSpreadsheetPage()
      await UploadSpreadsheetPage.uploadSpreadsheet('Test1-spreadsheet.xlsx')
      await UploadSuccessfulPage.verifyUserIsOnUploadSuccessfulPage()
      this.testMemory.currentPage = UploadSuccessfulPage
    } else if (page === 'api code page') {
      this.testMemory.currentPage = ManageApiCodePage
      await this.testMemory.currentPage.open()
    }
    if (benner === 'payment approaching banner') {
      await this.testMemory.currentPage.verifyPaymentApproachingBannerIsDisplayed(
        this.testMemory.dueByDate,
        this.testMemory.organisationName
      )
    } else if (benner === 'payment overdue banner') {
      await this.testMemory.currentPage.verifyPaymentOverdueBannerIsDisplayed(
        this.testMemory.organisationName
      )
    }
  }
)
