const {Given, When, Then} = require("@cucumber/cucumber")
const commonMethods = require("../../../../testMethods/commonMethods")
const bigCommStore_StandardMethods = require("../../../../testMethods/BigCommerce/bigCommStore_StandardMethods")


Given('I am a {string} at the BigCommerce Standard store',
    {timeout: 500 * 1000}, async function (buyer) {
        console.log("\n\n***Step***: I am a " + buyer + " at the BigCommerce Standard store")
        await this.page.goto(this.context.config.baseUrl)
        await commonMethods.clearStandardDynamicJson(this.context, buyer)
    })

When('I add an item to my cart and navigate to BigCommerce Standard store checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add an item to my cart and navigate to BigCommerce Standard store checkout")
        await bigCommStore_StandardMethods.addProductToCart_NavigateToCheckout(this.page, this.context)
    })

When('I add a recharge item to my cart and navigate to BigCommerce Standard store checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add a recharge item to my cart and navigate to BigCommerce Standard store checkout")
        await bigCommStore_StandardMethods.addRechargeProductToCart_NavigateToCheckout(this.page, this.context)
    })

When('I place order using {string} on BigCommerce Standard store',
    {timeout: 100 * 1000}, async function (paymentType) {
        console.log("\n\n***Step***: I place an order using " + paymentType + " on BigCommerce Standard store")
        await bigCommStore_StandardMethods.fill_standardCheckoutData(this.page, this.context)
        await bigCommStore_StandardMethods.fill_paymentInfo(this.page, this.context, paymentType)
        await bigCommStore_StandardMethods.getConnectStore_cartTotalInfo(this.page, this.context)
    })

When('I place an recharge product order as {string} using {string} on BigCommerce Standard store',
    {timeout: 100 * 1000}, async function (uType, paymentType) {
        console.log("\n\n***Step***: I place an order as " + uType + " using " + paymentType + " on BigCommerce Standard store")
        await bigCommStore_StandardMethods.fill_standardCheckoutData_RechargeProduct(this.page, this.context)
        await bigCommStore_StandardMethods.getConnectStore_cartTotalInfoRechargeProduct(this.page, this.context)
        await bigCommStore_StandardMethods.fill_paymentInfo_RechargeProduct(this.page, this.context, paymentType)
    })

Then('I verify the Thank you page on BigCommerce Standard store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I verify the Thank you page on BigCommerce Standard store")
        await bigCommStore_StandardMethods.clickOnPayNow_placeOrder(this.page, this.context)
        await bigCommStore_StandardMethods.Order_verifyThankYouPage(this.page, this.context)
    })

Then('I verify recharge order Thank you page on BigCommerce Standard store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I verify recharge order Thank you page on BigCommerce Standard store")
        await bigCommStore_StandardMethods.clickOnPayNow_placeOrderAndVerifyThankYouPage_rechargeOrder(this.page, this.context)
    })