const {Given, When, Then} = require("@cucumber/cucumber")
const commonMethods = require("../../../../testMethods/commonMethods")
const shopifyStore_StandardMethods = require("../../../../testMethods/Shopify/shopifyStore_StandardMethods")
const fs = require('fs')


Given('I am a {string} at the Shopify store',
    {timeout: 300 * 1000}, async function (buyer) {
        console.log("\n\n***Step***: I am a " + buyer + " at the Shopify store")
        await this.page.goto(this.context.config.baseUrl)
        await commonMethods.clearStandardDynamicJson(this.context, buyer)
    })

When('I add an item to my cart and navigate to Shopify store checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add an item to my cart and navigate to Shopify store checkout")
        await shopifyStore_StandardMethods.addProductToCart_NavigateToCheckout(this.page, this.context)
    })


When('I place an order using {string} on Shopify store using {string}',
    {timeout: 100 * 1000}, async function (paymentType, orderType) {
        console.log("\n\n***Step***: I place an order using " + paymentType + " on Shopify store")
        if(orderType === "WebUI"){
            await shopifyStore_StandardMethods.fill_standardCheckoutData(this.page, this.context, paymentType)
            await shopifyStore_StandardMethods.fill_paymentInfo(this.page, this.context, paymentType)
            await shopifyStore_StandardMethods.getConnectStore_cartTotalInfo(this.page, this.context)
        }else{
            await shopifyStore_StandardMethods.Order_api(this.page, this.context, paymentType)
        }
    })

Then('I pay for order and cross sell discounted order and verify Thank you page on Shopify store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I pay for order and cross sell discounted order and verify Thank you page on Shopify store")
        await shopifyStore_StandardMethods.clickOnPayNow_placeOrder(this.page, this.context)
        await shopifyStore_StandardMethods.payNow_placeCrossSellOrder(this.page, this.context)
    })

Then('I verify the Thank you page on Shopify store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I verify the Thank you page on Shopify standard store")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(this.context.dynamicJson))
        if(chkoutdynamicData.orderType === "WebUI"){
            await shopifyStore_StandardMethods.clickOnPayNow_placeOrder(this.page, this.context)
            await shopifyStore_StandardMethods.Order_verifyThankYouPage(this.page, this.context)
        }
    })