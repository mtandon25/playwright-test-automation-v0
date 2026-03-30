const {Then} = require("@cucumber/cucumber")
const bigCommMerchant_StandardMethods = require("../../../../testMethods/BigCommerce/bigCommMerchant_StandardMethods")
const bigComm_MerchantRefunds = require("../../../../testMethods/BigCommerce/bigComm_MerchantRefunds")


Then('I verify order details and status {string} on BigCommerce Standard Admin store',
    {timeout: 200 * 1000}, async function (orderStatus) {
        console.log("********************* wait for time to verify updated status for is 2 Min....... **********************")
        await this.page.waitForTimeout(120000)
        console.log("\n\n***Step***: I verify order details and status " + orderStatus + " on BigCommerce Standard Admin store")
        await bigCommMerchant_StandardMethods.validateOrderDetails_Standard_merchantAdminStore(this.page, this.context, orderStatus)
    })


Then('I verify the NF updated order status as {string} on BigCommerce Standard Admin store',
    {timeout: 500 * 1000}, async function (orderStatus) {
        console.log("********************* wait for time to verify updated status for is 30 sec....... **********************")
        await this.page.waitForTimeout(30000)
        console.log("\n\n***Step***: I verify the NF updated order status as " + orderStatus + " on BigCommerce Standard Admin store")
        await bigCommMerchant_StandardMethods.validateOrderDetails_Standard_merchantAdminStore(this.page, this.context, orderStatus)
    })


Then('I process the {string} from BigCommerce Standard Merchant Admin store',
    {timeout: 100 * 1000}, async function (refundType) {
        console.log("\n\n***Step***: I process the " + refundType + " from BigCommerce Standard Merchant Admin store")
        await bigComm_MerchantRefunds.bigCommStore_getRefundingProductDetails(this.page, this.context)
        await bigComm_MerchantRefunds.bigCommStoreStandard_refundTransaction(this.page, this.context, refundType)
    })


Then('I verify refunded order details and {string} status on BigCommerce Standard Admin store',
    {timeout: 100 * 1000}, async function (refundStatus) {
        console.log("********************* wait for time to verify updated status for is 1 Min....... **********************")
        await this.page.waitForTimeout(60000)
        console.log("\n\n***Step***: I verify refunded order details and " + refundStatus + " status on BigCommerce Standard Admin store")
        await bigCommMerchant_StandardMethods.validateOrderDetails_Standard_merchantAdminStore(this.page, this.context, refundStatus)
    })
