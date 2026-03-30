const {Then} = require("@cucumber/cucumber")
const nmi = require("../../testMethods/Gateways/nmi")
const stripeMethods = require("../../testMethods/Gateways/stripe")
const paypalMethods = require("../../testMethods/Gateways/paypal")
const braintreeMethods = require("../../testMethods/Gateways/braintree")
const authnetMethods = require("../../testMethods/Gateways/authnet")


Then('I verify the order details and {string} payment {string} status on Payment Gateway',
    {timeout: 500 * 1000}, async function (paymentMethod, paymentType) {
        console.log("\n\n***Step***: I verify the order details and " + this.context.Gateway + " and payment " + paymentType + " status")
        if (paymentMethod === "PayPal" || paymentMethod === "PayLater" || paymentMethod === "Venmo") {
            console.log("\n\n===>: I verify order details and payment status on PayPal Sandbox Store, it should be Payment captured")
            await paypalMethods.verifyOrderDetails_PaypalPayments_NfCheckout(this.page, this.context)

        } else if (paymentMethod === "Store Credit") {
            console.log("\n\n===>: Store Credit order will not captured under payment gateway ")
        } else {
            if (this.context.Gateway === "NMI") {
                await this.page.waitForTimeout(35000)
                await nmi.verifyResponseOfNmiGateway(this.page, this.context, paymentType)
            } else if (this.context.Gateway === "STRIPE") {
                await stripeMethods.verifyOrderDetails_StripePaymentGateway_NfCheckout(this.page, this.context, paymentType)
            } else if (this.context.Gateway === "BRAINTREE") {
                await this.page.waitForTimeout(40000)
                await braintreeMethods.verifyOrderDetails_BraintreePaymentGateway_NfCheckout(this.page, this.context, paymentType)
            } else if (this.context.Gateway === "AUTHORIZE") {
                await this.page.waitForTimeout(35000)
                await authnetMethods.verify_AuthnetOrderDetails_NfCheckout(this.page, this.context, paymentType)
            } else {
                throw new Error("******** Unsupported payment gateway........!!!!!!**********")
            }
        }
    })

Then('I wait for time to get Payment Gateway status',
    {timeout: 200 * 1000}, async function () {
        console.log("\n\n***Step***: Wait for 30 Sec time to get updated payment gateway status")
        await this.page.waitForTimeout(45000)
    })

Then('I verify buyer payment {string} status on Payment Gateway',
    {timeout: 500 * 1000}, async function (status) {
        console.log("\n\n***Step***: I verify buyer payment " + status + " status on Payment Gateway")
        await stripeMethods.verifyOrderDetails_StripePaymentGateway_StandardStore(this.page, this.context, status)
    })

Then('I verify WooComm buyer payment {string} status on Payment Gateway',
    {timeout: 500 * 1000}, async function (status) {
        console.log("\n\n***Step***: I verify buyer payment " + status + " status on Payment Gateway")
        if (this.context.config.Gateway === "STRIPE") {
            await stripeMethods.verifyOrderDetails_StripePaymentGateway_StandardStore(this.page, this.context, status)
        } else if (this.context.config.Gateway === "AUTHORIZE") {
            //await authnetMethods.verify_AuthnetOrderDetails_NfStandard(this.page, this.context, status)
        }
    })

Then('I verify the magento order details and {string} payment {string} status on Payment Gateway',
    {timeout: 500 * 1000}, async function (PaymentMethod, GatewayStatus) {
        console.log("\n\n***Step***: I verify the magento order details and " + PaymentMethod + " and payment " + GatewayStatus + " status")
        await this.page.waitForTimeout(4000)
        if (PaymentMethod === "Credit Card (Braintree)") {
            await braintreeMethods.verifyOrderDetails_BraintreePaymentGateway_NfCheckout(this.page, this.context, GatewayStatus)
        } else if (PaymentMethod === "Credit Card (Authorize.Net CIM)") {
            await authnetMethods.verify_AuthnetOrderDetails_NfStandard(this.page, this.context, GatewayStatus)
        } else {
            throw new Error("******** Unsupported payment gateway........!!!!!!**********")
        }
    })
