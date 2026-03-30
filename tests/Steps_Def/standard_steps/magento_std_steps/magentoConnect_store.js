const {Given, When, Then} = require("@cucumber/cucumber")
const connectMagento_StoreMethods = require('../../../../testMethods/Magento/connectStore_methods')
const commonMethods = require("../../../../testMethods/commonMethods")


Given('I am a {string} at the Magento standard store',
    {timeout: 100 * 1000}, async function (buyer) {
        console.log("\n\n***Step***: I am a " + buyer + " at the Magento standard store")
        await this.page.goto(this.context.config.baseUrl)
        await commonMethods.clearStandardDynamicJson(this.context, buyer)

    })

When('I add an item to my cart and navigate to Magento standard checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add an item to my cart and navigate to Magento standard checkout")
        await connectMagento_StoreMethods.getMagentoCartId(this.page, this.context)
        await connectMagento_StoreMethods.addProductToCart_NavigateToCheckout(this.page, this.context)
    })

When('I add 2 items to my cart and navigate to Magento standard checkout',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I add an item to my cart and navigate to Magento standard checkout")
        await connectMagento_StoreMethods.getMagentoCartId(this.page, this.context)
        await connectMagento_StoreMethods.addProductToCart_NavigateToCheckout(this.page, this.context, 2)
        
    })


When('I place order using {string} on Magento standard store',
    {timeout: 100 * 1000}, async function (paymentType) {
        console.log("\n\n***Step***: I place an order using " + paymentType + " on Magento standard store")
        await connectMagento_StoreMethods.fill_standardCheckoutData(this.page, this.context)
        await connectMagento_StoreMethods.fill_paymentInfo(this.page, this.context, paymentType)
        await connectMagento_StoreMethods.getConnectStore_cartTotalInfo(this.page, this.context)
    })


Then('I verify the Thank you page on Magento standard store',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I verify the Thank you page on Magento standard store")
        await connectMagento_StoreMethods.placeOrder_VerifyThankYouPage(this.page, this.context)
    })
