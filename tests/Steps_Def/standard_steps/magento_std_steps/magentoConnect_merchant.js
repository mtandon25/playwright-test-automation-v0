const {Given, When, Then} = require("@cucumber/cucumber")
const connectMagento_MerchantMethods = require("../../../../testMethods/Magento/connectStoreMerchant_methods")

Then('I verify order details and status {string} on Magento standard Admin store',
    {timeout: 100 * 1000}, async function (orderStatus) {
        console.log("____________wait for time to verify updated status for is 30 sec......._________")
        await this.page.waitForTimeout(30000)
        console.log("\n\n***Step***: I verify order details and status " + orderStatus + " on Magento standard Admin store")
        await connectMagento_MerchantMethods.validateOrderDetails_MerchantAdminConnectStore(this.page, this.context, orderStatus)
    })


Then('I verify the NF updated order status as {string} on Magento standard Admin store',
    {timeout: 200 * 1000}, async function (orderStatus) {
        try {
        console.log("____________wait for time to verify updated status for is 2 min......._________")
        await this.page.waitForTimeout(120000)
        console.log("\n\n***Step***: I verify the NF updated order status as " + orderStatus + " on Magento standard Admin store")
        await connectMagento_MerchantMethods.validateOrderDetails_MerchantAdminConnectStore(this.page, this.context, orderStatus)

        } catch (error) {
            console.log("____________Order Status was not Updated Yet!!!!!.......____________")
            console.log("____________verify order status again in 30 Sec , wait for cron job time......._________")
            await this.page.waitForTimeout(30000)
            await connectMagento_MerchantMethods.validateOrderDetails_MerchantAdminConnectStore(this.page, this.context, orderStatus)
        }
    })


Then('I process the {string} from Magento Connect Merchant Admin store',
    {timeout: 100 * 1000}, async function (refundType) {
        console.log("\n\n***Step***: I process the " + refundType + " from Magento Connect Merchant Admin store")
        if (refundType === "full refund") {
            await connectMagento_MerchantMethods.magentoConnectStoreAdmin_fullRefundTransaction(this.page, this.context, refundType)
        } else {
            await connectMagento_MerchantMethods.magentoConnectStoreAdmin_partialRefundTransaction(this.page, this.context, refundType)
        }
    })

Then('I verify {string} order details and status {string} on Magento Connect Admin store',
    {timeout: 50 * 1000}, async function (orderType, orderStatus) {
        console.log("\n\n***Step***: I verify Refunded order details and status " + orderStatus + " on Magento Connect Admin store")
        await connectMagento_MerchantMethods.validateOrderDetails_MerchantAdminConnectStore(this.page, this.context, orderStatus, orderType)
    })

Given('I login to the Magento Connect Admin account',
    {timeout: 100 * 1000}, async function () {
        console.log("\n\n***Step***: I login to the Magento Connect Admin account")
        await this.page.goto(this.context.config.merchantAdminUrl)
        await connectMagento_MerchantMethods.storeBELogin(this.page, this.context)
    })

When('I {string} Auto-cancel and {string} Auto-refund functionality on Magento Connect Admin NF settings',
    {timeout: 100 * 1000}, async function (settingsStatus1, settingsStatus2) {
        console.log("\n\n***Step***: I " + settingsStatus1 + " Auto-cancel and "+settingsStatus2+" Auto-refund functionality on Magento Connect Admin NF settings")
        await connectMagento_MerchantMethods.update_autoCancel_autoRefund_settings(this.page, this.context, settingsStatus1, settingsStatus2)
    })

When('I setup the gateway {string} as {string}',{timeout: 100 * 1000}, async function (PaymentMethod,PaymentIntent) {
    console.log("\n\n***Step***: I setup the gateway "+ PaymentMethod +" as "+ PaymentIntent)
    await connectMagento_MerchantMethods.update_gateway_settings(this.page, this.context, PaymentMethod, PaymentIntent)
})

When('I {string} Auto-capture functionality on Magento Connect Admin NF settings', {timeout: 100 * 1000}, async function (AutoCaptureStatus) {
    console.log("\n\n***Step***: I "+ AutoCaptureStatus +" Auto-capture functionality on Magento Connect Admin NF settings")
    await connectMagento_MerchantMethods.update_autocapture_settings(this.page, this.context, AutoCaptureStatus)
})
