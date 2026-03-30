const {When, Then} = require("@cucumber/cucumber")
const standardWooComm_MerchantMethods = require("../../../../testMethods/WooComm/wooCommMerchant_StandardMethods")

When('I login to WooComm Admin account and {string} Automatically Void or Refund option',
    {timeout: 100 * 1000}, async function (settingStatus) {
        console.log("\n\n***Step***: I login to WooComm Admin account and " + settingStatus + " Automatically Void/Refund option")
        await standardWooComm_MerchantMethods.wooCommStandardStoreAdmin_navigateToNoFraudSettings(this.page, this.context, settingStatus)
    })

Then('I verify order details and status {string} on WooComm standard Admin store',
    {timeout: 600 * 1000}, async function (orderStatus) {
        console.log("____________wait for time to verify order status is 2 min......._________")
        await this.page.waitForTimeout(180000)
        console.log("\n\n***Step***: I verify order details and status " + orderStatus + " on WooComm standard Admin store")
        try {
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        } catch (error) {
            console.log("____________Order Status was not Updated Yet!!!!!.......____________")
            console.log("____________verify order status again in 2 min , wait for cron job time......._________")
            await this.page.waitForTimeout(120000)
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        }
    })

Then('I verify the NF updated order status as {string} on WooComm standard Admin store',
    {timeout: 500 * 1000}, async function (orderStatus) {
        console.log("____________wait for time to verify updated status for is 3 min......._________")
        // await this.page.waitForTimeout(180000)
        console.log("\n\n***Step***: I verify the NF updated order status as " + orderStatus + " on WooComm standard Admin store")
        try {
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        } catch (error) {
            console.log("____________Order Status was not Updated Yet!!!!!.......____________")
            console.log("____________verify order status again in 1 min , wait for cron job time......._________")
            await this.page.waitForTimeout(60000)
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        }
    })


When('I process the {string} from WooComm Standard Merchant Admin store',
    {timeout: 300 * 1000}, async function (refundType) {
        console.log("\n\n***Step***: I process the " + refundType + " refund from WooComm Standard Merchant Admin store")
        await standardWooComm_MerchantMethods.wooCommStandardStoreAdmin_refundTransaction(this.page, this.context, refundType)
    })


Then('I verify Refunded order details and status {string} on WooComm Admin store',
    {timeout: 800 * 1000}, async function (orderStatus) {
        console.log("____________wait for time to verify updated status for is 30 sec......._________")
        await this.page.waitForTimeout(30000)
        console.log("\n\n***Step***: I verify order details and status " + orderStatus + " on WooComm standard Admin store")
        try {
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        } catch (error) {
            console.log("____________Order Status was not Updated Yet!!!!!.......____________")
            console.log("____________verify Refunded order status again in 1 min , wait for cron job time......._________")
            await this.page.waitForTimeout(60000)
            await standardWooComm_MerchantMethods.validateOrderDetails_WooCommStandard_merchantAdminStore(this.page, this.context, orderStatus)
        }
    })

