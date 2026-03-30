const {Given, When, Then} = require("@cucumber/cucumber")
const standardWooComm_StoreMethods = require('../../../../testMethods/WooComm/wooCommStore_StandardMethods')
const commonMethods = require("../../../../testMethods/commonMethods")


Given('I am a {string} at the WooComm standard store',
    {timeout: 100 * 1000}, async function (buyer) {
        console.log("\n\n***Step***: I am a " + buyer + " at the WooComm standard store")
        await this.page.goto(this.context.config.baseUrl)
        await commonMethods.clearStandardDynamicJson(this.context, buyer)

    })

When('I add an item to my cart and navigate to WooComm standard checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add an item to my cart and navigate to WooComm standard checkout")
        await standardWooComm_StoreMethods.addProductToCart_NavigateToCheckout(this.page, this.context)
    })


When('I place an order using {string} on WooComm standard store',
    {timeout: 100 * 1000}, async function (paymentType) {
        console.log("\n\n***Step***: I place an order as using " + paymentType + " on WooComm standard store")
        await standardWooComm_StoreMethods.fill_standardCheckoutData(this.page, this.context)
        await standardWooComm_StoreMethods.getConnectStore_cartTotalInfo(this.page, this.context)
        await standardWooComm_StoreMethods.fill_paymentInfo(this.page, this.context, paymentType)
        
    })


Then('I verify the Thank you page on WooComm standard store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I verify the Thank you page on WooComm standard store")
        await standardWooComm_StoreMethods.placeOrder_VerifyThankYouPage(this.page, this.context)
    })


