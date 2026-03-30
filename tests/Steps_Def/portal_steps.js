const {When, Then, Given} = require('@cucumber/cucumber')
require('dotenv').config()
const portalMethods = require('../../testMethods/Portal/portalMethods')
const portal_CheckoutSettings = require('../../testMethods/Portal/portal_CheckoutSettings')
const commonMethods = require('../../testMethods/commonMethods')
const { expect } = require('@playwright/test')
const { fetchEmails } = require('../../testMethods/gmailhelper');

Given('I login to the portal as a {string}', {timeout: 100 * 1000}, async function (userType) {
    if(await commonMethods.continueexecution(this.context)){
        console.log("\n\n***Step***: I login to the portal as a " + userType)
        await this.page.setViewportSize({width: 1720, height: 1200})
        await portalMethods.portalLogin(this.page, this.context, userType)
    }else{
        console.log("Skip test")
    }
    // console.log("\n\n***Step***: Clear storage")
    // await commonMethods.setStorage(this.page, 'startRule', 0)
    // console.log("\n\n***Step***: Storage updated")
    // const newStartRule = await commonMethods.getStorage(this.page, 'startRule', 0, 'number')
    // console.log('\n\n***Step***: Iteration will start on rule nº ' + newStartRule);
})

Given('I placed an order using the portal APIs for a {string}', {timeout: 100 * 1000}, async function (userType) {
    console.log("\n\n***Step***: I place an order using APIs on the portal as a " + userType)
    await portalMethods.placeAPIOrder(this.page, this.context, userType)
})

Given('I visit the portal signup page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I visit the portal signup page ")
    await portalMethods.createNewUser(this.page, this.context)
})

Then('I logout from the portal as a {string}', {timeout: 100 * 1000}, async function (portalUser) {
    console.log("\n\n***Step***: I logout from the portal as a " + portalUser)
    await portalMethods.adminSignOut(this.page, this.context)
})

Then('I click on the mutli-search button and I verify that transactions should {string} in the search results', {timeout: 100 * 1000}, async function (status) {
    console.log("\n\n***Step***: I click on the mutli-search button and I verify that transactions should "+status+" in the search results")
    await portalMethods.multisearch_Validation(this.page, this.context,status)
})

When('I open the transaction index page', {timeout: 100 * 1000}, async function () {
    if(await commonMethods.continueexecution(this.context)){
        console.log("\n\n***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page, this.context)
    }else{
        console.log("Skip test")
    }

})

When('I update the {string}', {timeout: 100 * 1000}, async function (updateSet) {
    console.log("\n\n***Step***: I update the "+ updateSet)
    await portalMethods.updateIntegrationName(this.page, this.context)
})

When('I unarchive the integrations', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I unarchive the integrations")
    await portalMethods.unarchiveIntegration(this.page, this.context)
})

When('I open the billing page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the billing page")
    await portalMethods.openBillingPage(this.page, this.context)
})

When('I navigate to Genaral page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to Genaral page")
    await portalMethods.openGeneralPage(this.page, this.context)
})

When('I navigate to Review page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to Review page")
    await portalMethods.openReviewPage(this.page, this.context)
})

When('I navigate to Notification page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to Notification page")
    await portalMethods.openNotificationPage(this.page, this.context)
})

When('I select the {string}', {timeout: 100 * 1000}, async function (accountPlan) {
    console.log("\n\n***Step***: I select the Account Plan")
    await expect(this.page.locator(".transactions-index-title").first()).toHaveText("NoFraud Monthly Plans")
    await portalMethods.selectStarterPlan(this.page, this.context)
})

When('I see the transaction count present', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I see the transaction count present")
    await portalMethods.checkTransactionCount(this.page)
})

When('I add a new payment method', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I add a new payment method")
    await portalMethods.addPaymentMethod(this.page)
})

When('I open the integration page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the integration page")
    await portalMethods.openIntegrationsPage(this.page)
})

When('I create a new integration', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I create a new integration")
    await portalMethods.createIntegration(this.page, this.context)
})

When('I navigate to the customer page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to the customer page")
    await portalMethods.openCustomerIndex(this.page)
})

When('I search & open a merchant account', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I search & open a merchant account")
    await portalMethods.searchCustomerAccount(this.page, this.context)
})

When('I click on the impersonate button', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I click on the impersonate button")
    await portalMethods.clickImpersonateButton(this.page)
})

When('I change any account setting for the merchant', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I change any account setting for the merchant")
    await portalMethods.toggleDarkTheme(this.page)
})

When('I enter the hashtags in the note section', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I enter the hashtags in the note section")
    await portalMethods.addHashtags(this.page)
})

Then('I verify that a log is created in the Admin->history section for the merchant', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that a log is created in the Admin->history section for the merchant")
    await portalMethods.checkAccountHistory(this.page, this.context)
})

Then('I verify that the transaction count decreases on the billing page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that the transaction count decreases on the billing page")
    await portalMethods.verifyTransactionCount(this.page, this.context)
})

Then('I verify that the #hashtages are searchable when searched from the global search and clickable', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that the #hashtages are searchable when searched from the global search and clickable")
    await portalMethods.verifyHashtag(this.page)
})

When('I click on done', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I click on done")
    await portalMethods.clickDoneButton(this.page)
})

When('I open the settings page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the settings page")
    await portalMethods.openIntegrationSettings(this.page)
})

When('I open the Checkout settings page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the Checkout settings page")
    await portal_CheckoutSettings.openCheckoutSettings(this.page, this.context)
})

When('I open the settings for the integrations', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the settings for the integrations")
    await portalMethods.selectIntegrationSettings(this.page, this.context)
    await portal_CheckoutSettings.addCheckoutSettingsToDynamicJson(this.page, this.context)
})

When('I search for the transaction for the buyer', {timeout: 100 * 1000}, async function () {
    if(await commonMethods.continueexecution(this.context)){
        console.log("\n\n***Step***: I search for the transaction for the buyer")
        await portalMethods.searchTransaction(this.page, this.context)
    }else{
        console.log("Skip test")
    }
})

When('I archive the integration', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I archive the integration")
    await portalMethods.archiveIntegration(this.page, this.context)
})

When('I verify that the integration is archived', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that the integration is archived")
    await portalMethods.verifyArchiveIntegration(this.page)
})

When('I open the Admin options', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the Admin options")
    await portalMethods.openTransactionAdminOptions(this.page)
})

When('I click on remove customer data button', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I click on remove customer data button")
    await portalMethods.removeCustomerButton(this.page)
})

When('I save the details for that transaction', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I save the details for that transaction")
    await portalMethods.saveTransactionInfo(this.page, this.context)
})

When('I open the processing logs section', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the processing logs section")
    await portalMethods.toggleLogs(this.page)
})

When('I search for the transaction using the advance search options', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I search for the transaction using the advance search options")
    await portalMethods.advanceSearchTransaction(this.page, this.context)
})

When('I verify all the customer data is removed from the transaction', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify all the customer data is removed from the transaction")
    await portalMethods.verifyCutsomerDataRemoved(this.page)
})

When('I change the status from review to {string}', {timeout: 100 * 1000}, async function (status) {
    console.log("\n\n***Step***: I change the status from review to " + status)
    await portalMethods.updateNFStatus(this.page, this.context, status)
})

When('I open the settings page from the top right dropdown', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the settings page from the top right dropdown")
    await portalMethods.opensettings(this.page)
})

When('I open the accounts page from the top right dropdown', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the accounts page from the top right dropdown")
    await portalMethods.openaccounts(this.page)
})

When('I update the account first and last name', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I update the account first and last name")
    await portalMethods.updateAccountDetails(this.page, this.context)
})

Then('I refresh the page and verify that the accounts details have been saved', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I refresh the page and verify that the accounts details have been saved")
    await portalMethods.refreshPageVerifyDetails(this.page, this.context)
})

Then('I verify the transaction details for {string}', {timeout: 100 * 1000}, async function (uType) {
    console.log("\n\n***Step***: I verify the transaction details for " + uType)
    if (this.context.Gateway === "STANDARD") {
        await portalMethods.validateAdminTransactionDetails_NfStandard(this.page, this.context, "captured")
    }  else {
        await portalMethods.verify_ShippingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
        if (this.context.Environment === "QE2_BOPIS" || this.context.Environment === "PROD_BOPIS") {
            await portalMethods.verify_BillingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
            await portalMethods.verify_OrderStatus_NfCheckout_NfAdminPortal(this.page, this.context, "captured")
        }
    }
})

Then('I verify all the rules are triggred', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify all the rules are triggred")
    await portalMethods.verifyLogsExecuted(this.page)
})

Then('I verify that I change the default payment method but cannot remove it', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that I change the default payment method but cannot remove it")
    await portalMethods.changeDefaultCC(this.page)
})

Then('I verify that Auto-cancel functionality is {string}', {timeout: 100 * 1000}, async function (status) {
    console.log("\n\n***Step***: I verify that Auto-cancel functionality is " + status)
    await portal_CheckoutSettings.updateAutoCancelSettings(this.page, this.context, status)
})

Then('I verify that Auto-refund functionality is {string}', {timeout: 100 * 1000}, async function (status) {
    console.log("\n\n***Step***: I verify that Auto-refund functionality is " + status)
    await portal_CheckoutSettings.updateAutoRefundSettings(this.page, this.context, status)
})

Then('I verify the transaction details for the postman order', {timeout: 100 * 1000}, async function () {
    if(await commonMethods.continueexecution(this.context)){
        console.log("\n\n***Step***: I verify the transaction details")
        await portalMethods.validateAdminTransactionDetails_Portal(this.page, this.context)
    }else{
        console.log("Skip test")
    }
})

Then('I verify the data and result section for {string} is {string}', {timeout: 100 * 1000}, async function (type,status) {
    if(await commonMethods.continueexecution(this.context)){
        console.log("\n\n***Step***: I verify the data and result section for  "+type+" is "+status)
        await portalMethods.openDataAndResultSection(this.page,this.context)
        if(type === "billing_address_normalized" || type === "shipping_address_normalized"){
            await portalMethods.validateNormalizedData_DataResult(this.page, this.context, type,status)
        }else if(type === "IP_Address"){
            await portalMethods.validateIPAddress_DataResult(this.page, this.context,status)
        }else if(type === "Device_Check"){
            await portalMethods.validateDeviceCheck_DataResult(this.page, this.context,status)
        }else if(type === "FAC"){
            await portalMethods.validateFAC_DataResult(this.page, this.context,status)
        }
    }else{
        console.log("Skip test")
    }
})

Then('I verify that the transaction is cancelled on the portal for {string}', {timeout: 100 * 1000}, async function (uType) {
    console.log("\n\n***Step***: I verify that the transaction is cancelled on the portal for " + uType)

    if (this.context.Gateway === "STANDARD") {
        await portalMethods.validateAdminTransactionDetails_NfStandard(this.page, this.context, "refunded")
    } else {
        await portalMethods.verify_ShippingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
        await portalMethods.verify_BillingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
        await portalMethods.verify_OrderStatus_NfCheckout_NfAdminPortal(this.page, this.context, "refunded")
    }
})

When('I navigate to Advance settings', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to Advance settings")
    await portalMethods.navigateToAdvancedSettings(this.page, this.context)
})

Then('I verify that all the checkout settings are {string}', {timeout: 40 * 1000}, async function (status) {
    await portal_CheckoutSettings.updateContactPhoneSetting(this.page, this.context, status)
    await portal_CheckoutSettings.updateHelpfulLinksSetting(this.page, this.context, status)
    await portal_CheckoutSettings.updateManualCapture(this.page, this.context, status)
    await portal_CheckoutSettings.updateTermsConditionsSettings(this.page, this.context, status)
    await portal_CheckoutSettings.updateOrderNotes(this.page, this.context, status)
    await portal_CheckoutSettings.updateKlaviyoSetting(this.page, this.context, status)
})

Then('I {string} checkout settings for {string}', {timeout: 40 * 1000}, async function (status, checkoutSetting) {
    console.log("\n\n***Step***: I " + status + " checkout settings for " + checkoutSetting)

    await portal_CheckoutSettings.addCheckoutSettingsToDynamicJson(this.page, this.context)
    if (checkoutSetting === "Phone Number") {
        await portal_CheckoutSettings.updateContactPhoneSetting(this.page, this.context, status)

    } else if (checkoutSetting === "Order Notes") {
        await portal_CheckoutSettings.updateOrderNotes(this.page, this.context, status)

    } else if (checkoutSetting === "Helpful Links") {
        await portal_CheckoutSettings.updateHelpfulLinksSetting(this.page, this.context, status)

    } else if (checkoutSetting === "Manual Capture") {
        await portal_CheckoutSettings.updateManualCapture(this.page, this.context, status)

    } else if (checkoutSetting === "Terms and Conditions") {
        await portal_CheckoutSettings.updateTermsConditionsSettings(this.page, this.context, status)

    } else if (checkoutSetting === "Klaviyo") {
        await portal_CheckoutSettings.updateKlaviyoSetting(this.page, this.context, status)

    } else {
        throw new Error("******** " + checkoutSetting + " Checkout Setting is Unavailable........!!!!!!**********")
    }

})

Given('I navigate to Merchant portal Checkout integration settings', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to merchant portal integration settings")
    await portal_CheckoutSettings.navigate_to_CheckoutIntegrationPage(this.page, this.context)
})

When('I select Integration for the Standard store', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I select Integration for the Standard store")
    await portal_CheckoutSettings.selectIntegration_InAdvancedSettings(this.page, this.context)
})

When('I {string} Auto-Cancel functionality settings', {timeout: 200 * 1000}, async function (settingsStatus) {
    console.log("\n\n***Step***: I " + settingsStatus + " Auto-Cancel functionality settings")
    await portal_CheckoutSettings.updateAutoCancelSettings_StandardMerchant(this.page, this.context, settingsStatus)
})

When('I {string} Auto-Refund functionality settings', {timeout: 200 * 1000}, async function (settingsStatus) {
    console.log("\n\n***Step***: I " + settingsStatus + " Auto-Refund functionality settings")
    await portal_CheckoutSettings.updateAutoRefundSettings_StandardMerchant(this.page, this.context, settingsStatus)
})

Then('I set {string} for Fail order status settings', {timeout: 100 * 1000}, async function (status) {
    console.log("\n\n***Step***: I set the status to " + status + " for order fail")
    await portalMethods.updateStatusForFail(this.page, status)
})

When('I {string} Auto-Capture fucntionality settings', {timeout: 200 * 1000}, async function (settingsStatus) {
    console.log("\n\n***Step***: I " + settingsStatus + " Auto-Cancel functionality settings")
    await portal_CheckoutSettings.updateAutoCaptureSettings_StandardMerchant(this.page, this.context, settingsStatus)
})

When('I {string} Allow CreditCard only functionality settings', {timeout: 200 * 1000}, async function (settingsStatus) {
    console.log("\n\n***Step***: I " + settingsStatus + " Allow CreditCard only functionality settings")
    await portal_CheckoutSettings.updateAllowCreditCardOnlySettings_BigCommStandard(this.page, this.context, settingsStatus)
})

Then('I verify the order type is {string}', {timeout: 100 * 1000}, async function (orderType) {
    console.log("\n\n***Step***: I verify the order type is " + orderType)
    await portalMethods.verify_RechargeOrderType(this.page, orderType)
})

Then('I verify the {string} transaction details on NF Portal as a {string}',
    {timeout: 100 * 1000}, async function (transactionType, portalUser) {
        console.log("\n\n***********I verify the transaction details on NF Portal as a " + portalUser + "***********")
        await this.page.setViewportSize({width: 1720, height: 1200})

        console.log("***Step***: I login to the portal as a " + portalUser)
        await portalMethods.portalLogin(this.page, this.context, portalUser)

        console.log("***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page)

        if (portalUser === "admin") {
            console.log("***Step***: I verify the " + transactionType + " transaction details in Admin NF Portal")
            await portalMethods.validateMultipleRecordedTransactionDetails_NfAdminPortal_DemoScenarios(this.page, this.context, transactionType)
        } else {
            console.log("***Step***: I verify the " + transactionType + " transaction details in Merchant NF Portal")
            await portalMethods.validateMultipleRecordedTransactionDetails_NfMerchantPortal_DemoScenarios(this.page, this.context, transactionType)
        }
        await portalMethods.validateTransactionDetails_DemoScenarios(this.page, this.context, transactionType)
        console.log("***Step***: I logout from the portal as a " + portalUser)
        await portalMethods.adminSignOut(this.page, this.context)
})

Then('I verify as {string} that chargeback protection is removed from the order on the portal',
    {timeout: 100 * 1000}, async function (portalUser) {
        console.log("\n\n***********I verify the chargeback protection is removed from the order on the portal as a " + portalUser + "***********")
        await this.page.setViewportSize({width: 1720, height: 1200})

        console.log("***Step***: I login to the portal as a " + portalUser)
        await portalMethods.portalLogin(this.page, this.context, portalUser)

        console.log("***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page,this.context)

        console.log("\n\n***Step***: I search for the transaction for the buyer")
        await portalMethods.searchTransaction(this.page, this.context)

        await portalMethods.validateTransactionDetails_Chargeback(this.page, this.context)
        console.log("***Step***: I logout from the portal as a " + portalUser)
        await portalMethods.adminSignOut(this.page, this.context)
})

Then('I enable chargeback protection as {string}', 
    {timeout: 100 * 1000}, async function (portalUser) {
        console.log("\n\n*********** I verify the transaction details on NF Portal as " + portalUser + "***********")
        await this.page.setViewportSize({width: 1720, height: 1200})

        console.log("\n\n***Step***: I login to the portal as a " + portalUser)
        await portalMethods.portalLogin(this.page, this.context, portalUser)

        console.log("***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page, this.context)

        console.log("\n\n***Step***: I search for the transaction for the buyer")
        await portalMethods.searchTransaction(this.page, this.context)

        console.log("***Step***: I enable chargeback")
        await portalMethods.enableChargeback(this.page, this.context)

        await portalMethods.adminSignOut(this.page, this.context)
})

Then('I verify the {string} transaction details on NF Portal as {string}',
    {timeout: 100 * 1000}, async function (transactionStatus, portalUser) {
        console.log("\n\n*********** I verify the transaction details on NF Portal as " + portalUser + "***********")
        await this.page.setViewportSize({width: 1720, height: 1200})

        console.log("\n\n***Step***: I login to the portal as a " + portalUser)
        await portalMethods.portalLogin(this.page, this.context, portalUser)

        console.log("***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page, this.context)

        console.log("\n\n***Step***: I search for the transaction for the buyer")
        await portalMethods.searchTransaction(this.page, this.context)

        console.log("\n\n***Step***: I verify the transaction details of buyer")
        if (this.context.Gateway === "STANDARD") {
            await portalMethods.validateAdminTransactionDetails_NfStandard(this.page, this.context, transactionStatus)
        } else {
            await portalMethods.verify_ShippingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
            if (this.context.Environment === "QE2_BOPIS" || this.context.Environment === "PROD_BOPIS") {
                await portalMethods.verify_BillingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
                await portalMethods.verify_OrderStatus_NfCheckout_NfAdminPortal(this.page, this.context, transactionStatus)
            }
        }

        console.log("\n\n***Step***: I logout from the portal as a " + portalUser)
        await portalMethods.adminSignOut(this.page)

})

When('I verify the transaction details and update the status from review to {string} on NF Portal as {string}',
    {timeout: 100 * 1000}, async function (updateStatus, portalUser) {

        console.log("\n\n***Step***: I login to the portal as a " + portalUser)
        await portalMethods.portalLogin(this.page, this.context, portalUser)

        console.log("***Step***: I open the transaction index page")
        await portalMethods.openTransactionIndex(this.page, this.context)

        console.log("\n\n***Step***: I search for the transaction for the buyer")
        await portalMethods.searchTransaction(this.page, this.context)

        console.log("\n\n***Step***: I verify the transaction details of buyer")
        if (this.context.Gateway === "STANDARD") {
            await portalMethods.validateAdminTransactionDetails_NfStandard(this.page, this.context, "captured")
        }  else {
            await portalMethods.verify_ShippingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
            if (this.context.Environment === "QE2_BOPIS" || this.context.Environment === "PROD_BOPIS") {
                await portalMethods.verify_BillingDetails_NfCheckout_NfAdminPortal(this.page, this.context)
                await portalMethods.verify_OrderStatus_NfCheckout_NfAdminPortal(this.page, this.context, "captured")
            }
        }
        console.log("\n\n***Step***: I update the transaction status on NF Portal as " + portalUser + " from review to " + updateStatus)
        await portalMethods.updateNFStatus(this.page, this.context, updateStatus)

        console.log("\n\n***Step***: I logout from the portal as a " + portalUser)
        await portalMethods.adminSignOut(this.page)
})

Then('I {string} the order on the BigCommerce store as {string}',
    {timeout: 100 * 1000}, async function (status, portalUser) {
        console.log("\n\n***Step***: I cancel order " + status + " status on BigCommerce Standard Admin store")
        await portalMethods.cancelOrder_Standard_merchantAdminStore(this.page, this.context)

})

Then('I post transaction using the {string} rule version using APIs',
    {timeout: 100 * 1000}, async function (typeValues) {
        console.log("\n\n***Step***: Get rule total:")
        const ruleTotal = await commonMethods.getStorage(this.page, 'startRule', 0, 'number')
        console.log("\n\n***Step***: I post an order using APIs")
        await portalMethods.placeAPIOrder(this.page, this.context, "rule_testing",typeValues)
    })

Then('I should see an email with subject {string}', {timeout: 100 * 1000}, async function (subject) {
    const emails = await fetchEmails(`subject:${subject}`, this.context);
    expect(emails.length).toBeGreaterThan(0);
    
    const email = emails[0];
    console.log(`Found email with subject: ${subject}`);
    console.log(`Email Body: ${email.body}`);
    console.log(`Email Link: ${email.link}`);
    });
