const {Then} = require("@cucumber/cucumber")
const shopifyMerchant_StandardMethods = require("../../../../testMethods/Shopify/shopifyMerchant_StandardMethods")


Then('I verify order details and status {string} and payment status {string} on Shopify Admin store',
    {timeout: 500 * 1000}, async function (orderStatus, paymentStatus) {
        console.log("********************* wait for time to verify updated status for is 2 Min....... **********************")
        await this.page.waitForTimeout(120000)
        console.log("\n\n***Step***: I verify order details and status " + orderStatus + " and payment status " + paymentStatus + " on Shopify Admin store")
        await shopifyMerchant_StandardMethods.validateOrderDetails_ShopifyStandard_merchantAdminStore(this.page, this.context, orderStatus, paymentStatus)
    })


Then('I verify the NF updated order status as {string} and payment status {string} on Shopify Admin store',
    {timeout: 500 * 1000}, async function (updatedOrderStatus, paymentStatus) {
        console.log("\n\n***Step***: I verify the NF updated order status as " + updatedOrderStatus + " and payment status " + paymentStatus + " on Shopify Admin store")
        await shopifyMerchant_StandardMethods.validateOrderDetails_ShopifyStandard_merchantAdminStore(this.page, this.context, updatedOrderStatus, paymentStatus)
    })


Then('I process the {string} from Shopify Merchant Admin store',
    {timeout: 100 * 1000}, async function (refundType) {
        console.log("\n\n***Step***: I process the " + refundType + " from Shopify Merchant Admin store")
        await shopifyMerchant_StandardMethods.shopifyStandardStore_calculateRefundData(this.page, this.context, refundType)
        await shopifyMerchant_StandardMethods.shopifyStandardStore_refundTransaction(this.page, this.context, refundType)
    })


Then('I verify refunded order details and {string} status on Shopify Admin store',
    {timeout: 100 * 1000}, async function (refundType) {
        console.log("\n\n***Step***: I verify refunded order details and " + refundType + " status on Shopify Admin store")
        await shopifyMerchant_StandardMethods.verify_refundedTransactionDetails(this.page, this.context, refundType)
    })

Then('I verify order status flow for {string} transaction on Shopify Admin store',
    {timeout: 500 * 1000}, async function (paymentStatus) {
        console.log("\n\n***Step***: I verify order status flow for " + paymentStatus + " transaction on Shopify Admin store")
        await shopifyMerchant_StandardMethods.verify_transactionDetails_eventsFlow(this.page, this.context, paymentStatus)
    })
