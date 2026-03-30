const {expect} = require('@playwright/test')
const chkoutData = require('../../testData/chkoutData.json')
const fs = require('fs')
let count = 0

class stripeMethods {

    async getOrderStatus_StripePaymentGateway(page, context) {
        console.log("Step Method :: getOrderStatus_StripePaymentGateway")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        
        let authToken, orderNo, authToken2
        if (context.Gateway === "STANDARD") {
            orderNo = checkoutDynamicData.orderNumber
            if(context.Environment === "QE1"){
                authToken = 'Basic ' + Buffer.from(context.stripe.secret1).toString('base64')
            }else{
                authToken = 'Basic ' + Buffer.from(context.stripe.secret2).toString('base64')
                authToken2 = 'Basic ' + Buffer.from(context.stripe.secret3).toString('base64')
            }
        } else {
            orderNo = checkoutDynamicData.orderNumber[0]
            if (context.Environment === "PROD_BOPIS") {
                authToken = 'Basic ' + Buffer.from(context.stripe.secret2).toString('base64')
            } else {
                authToken = context.stripe.secret4
            }
        }

        let index = chkoutData.findIndex(item => item.UserType === checkoutDynamicData.userType)
        var stripeGatewayResponse
        if(context.Platform === "WOOCOMMERCE"){
            stripeGatewayResponse = await page.request.get(`https://api.stripe.com/v1/charges/search?query=metadata['order_id']:'${orderNo}'`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: authToken2
                }
            })
        }else{
            stripeGatewayResponse = await page.request.get(`https://api.stripe.com/v1/charges/search?query=metadata['order_id']:'${orderNo}'`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: authToken
                }
            })
        }
        expect(await stripeGatewayResponse.status()).toBe(200)
        let responseBody = await stripeGatewayResponse.json()
        const gatewayID = checkoutDynamicData.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID

        let orderIndex
        if (context.Platform === "BIGCOMMERCE") {
            orderIndex = responseBody.data.findIndex(gatewayIdIndex => gatewayIdIndex?.payment_intent === gatewayID)
        } else {
            orderIndex = responseBody.data.findIndex(gatewayIdIndex => gatewayIdIndex?.id === gatewayID)
        }
        if (orderIndex === -1 && count < 10) {
            count = count + 1
            console.log("==> re-running the api for order response data")
            await page.waitForTimeout(7000)
            await this.getOrderStatus_StripePaymentGateway(page, context)
        } else {
            const response_stripe = responseBody?.data[orderIndex]
            const paymentGatewayResponse = {
                "paymentGateway_TranID": response_stripe?.id || "",
                "orderCurrencySymbol": response_stripe?.currency === "usd" ? "$" : response_stripe?.currency || "",
                "orderStatus": response_stripe?.status || "",
                "amount_captured": (response_stripe?.amount) / 100 || "",
                "paidStatus": response_stripe?.paid || "",
                "Description": response_stripe?.description || "",
                "paymentStatementDesc": response_stripe?.calculated_statement_descriptor || "",
                "captured": response_stripe?.captured || "",
                "paymentBilling": {
                    "Name": response_stripe.billing_details.name || "",
                    "Address": response_stripe.billing_details.address.line1 || "",
                    "City": response_stripe.billing_details.address.city || "",
                    "StateCode": response_stripe.billing_details.address.state || "",
                    "Zip": response_stripe.billing_details.address.postal_code || "",
                    "CountryCode": response_stripe.billing_details.address.country || "",
                    "Apt": response_stripe.billing_details.address.line2 || "",
                    "Email": response_stripe.billing_details.email || "",
                    "Phone": response_stripe.billing_details.phone || "",
                },
                "paymentMethodDetails": {
                    "cardLast4Digits": response_stripe?.payment_method_details.card?.last4 || "",
                    "cardType": response_stripe?.payment_method_details?.card.brand || "",
                    "cardExpMonth": response_stripe?.payment_method_details?.card.exp_month || "",
                    "cardExpYear": response_stripe?.payment_method_details?.card.exp_year || "",
                },
                "refundDetails": {
                    "refundState": response_stripe?.refunded || "",
                    "refund_Charge": response_stripe?.refunds?.data[0]?.charge || "",
                    "refund_status": response_stripe?.refunds?.data[0]?.status || "",
                    "amount_refunded": (response_stripe?.refunds?.data[0]?.amount) / 100 || (response_stripe?.amount_refunded)/100 ||"",
                }
            }

            fs.writeFileSync(context.dynamicJson, JSON.stringify({
                ...checkoutDynamicData,
                paymentGatewayResponse,
                response_stripe
            }, null, 2))
        }
    }

    async verifyOrderDetails_StripePaymentGateway_StandardStore(page, context, status) {
        await this.getOrderStatus_StripePaymentGateway(page, context)
        console.log("Step Method :: verifyOrderDetails_StripePaymentGateway_StandardStore")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const paymentGatewayResponse = checkoutDynamicData.paymentGatewayResponse
        const index = chkoutData.findIndex(item => item.UserType === checkoutDynamicData.userType)

        /* ========================= Validating Payment Gateway Information ============================= */
        console.log("<=========================> Verifying Payment Gateway Status on Stripe gateway <===============================>")

       if (status === "refunded") {

            expect(paymentGatewayResponse.refundDetails.refundState).toEqual(true)
            if (context.Platform !== "BIGCOMMERCE" && context.Platform !== "WOOCOMMERCE") {
                expect(paymentGatewayResponse.refundDetails.refund_Charge).toEqual(checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentGateway_TranID)
            } 
            if (context.Environment !== "QE1" && context.Platform !== "WOOCOMMERCE"){
                expect(paymentGatewayResponse.refundDetails.refund_status).toEqual("succeeded")
            }
            expect(parseFloat(paymentGatewayResponse.refundDetails.amount_refunded)).toEqual(parseFloat((paymentGatewayResponse.amount_captured)))
            expect(paymentGatewayResponse.refundDetails.refundState).toEqual(true)

        } else if (status === "partial refunded") {

            if (context.Platform !== "BIGCOMMERCE" && context.Platform !== "WOOCOMMERCE") {
                expect(paymentGatewayResponse.refundDetails.refund_Charge).toEqual(checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentGateway_TranID)
            }else if (context.Platform === "BIGCOMMERCE"){
                expect(paymentGatewayResponse.refundDetails.refund_status).toEqual("succeeded")
                expect(Number(paymentGatewayResponse.refundDetails.amount_refunded)).toEqual(Number((checkoutDynamicData.partialRefundAmount).replace("-", ""))) 
            }

        } else {
            expect(paymentGatewayResponse.paidStatus).toEqual(true)
            if (context.Platform !== "BIGCOMMERCE") {
                expect(paymentGatewayResponse.paymentGateway_TranID).toEqual(checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentGateway_TranID)
            }
            expect(paymentGatewayResponse.orderStatus).toEqual("succeeded")
        }
        expect(paymentGatewayResponse.paidStatus).toEqual(true)
        expect(paymentGatewayResponse.amount_captured).toEqual(Number(checkoutDynamicData.storeCartTotalInfo.orderTotal))
        expect(paymentGatewayResponse.orderCurrencySymbol).toEqual(checkoutDynamicData.storeCartTotalInfo.currency)
        expect(paymentGatewayResponse.paymentStatementDesc).toEqual("NOFRAUD")
        // if(context.Environment !== "PROD"){
        //     expect(paymentGatewayResponse.paymentStatementDesc).toEqual("NOFRAUD")
        // }else{
        //     expect(paymentGatewayResponse.paymentStatementDesc).toEqual("LIVE-NON-HPOS.PANTHEON")
        // }
        
        console.log("Payment Gateway Message: " + paymentGatewayResponse.Description)
        console.log("==> Stripe Transaction payment status Details are verified successfully : ✓ ")

        /* ========================= Validating Payment Billing Information ============================= */
        if (context.Platform !== "BIGCOMMERCE") {
            expect(paymentGatewayResponse.paymentBilling.Name).toEqual(checkoutDynamicData.name)
            expect(paymentGatewayResponse.paymentBilling.Phone).toEqual(chkoutData[index].PhoneNumber)
            expect(paymentGatewayResponse.paymentBilling.StateCode).toEqual(chkoutData[index].StateCode)
        }
        expect(paymentGatewayResponse.paymentBilling.Email).toEqual(checkoutDynamicData.email)
        expect(paymentGatewayResponse.paymentBilling.Address).toEqual(chkoutData[index].Address)
        expect(paymentGatewayResponse.paymentBilling.Apt).toEqual(chkoutData[index].Apt)
        expect(paymentGatewayResponse.paymentBilling.City).toEqual(chkoutData[index].City)
        expect(paymentGatewayResponse.paymentBilling.Zip).toEqual(chkoutData[index].Zip)
        expect(paymentGatewayResponse.paymentBilling.CountryCode).toEqual(chkoutData[index].CountryCode)
        console.log("==> Stripe Transaction payment Billing Details are verified successfully : ✓ ")
        /* ========================= Validating Payment Card Information ============================= */
        expect(paymentGatewayResponse.paymentMethodDetails.cardLast4Digits).toEqual((chkoutData[index].CCNumber).slice(-4))
        expect(paymentGatewayResponse.paymentMethodDetails.cardType).toEqual((chkoutData[index].CCType).toLowerCase())
        console.log("==> Stripe Transaction payment card information is verified successfully : ✓ ")

    }

    async verifyOrderDetails_StripePaymentGateway_NfCheckout(page, context, paymentType) {
        await this.getOrderStatus_StripePaymentGateway(page, context)

        console.log("Step Method :: verifyOrderDetails_StripePaymentGateway")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const paymentGatewayResponse = checkoutDynamicData.paymentGatewayResponse

        await expect(paymentGatewayResponse.paidStatus).toEqual(true)
        await expect(paymentGatewayResponse.orderStatus).toEqual("succeeded")
        await expect(paymentGatewayResponse.amount_captured).toEqual(Number(checkoutDynamicData.checkoutIframeAmount.grandTotal))
        await expect(paymentGatewayResponse.orderCurrencySymbol).toEqual(checkoutDynamicData.checkoutIframeAmount.currency)
        await expect(paymentGatewayResponse.paymentStatementDesc).toEqual("NOFRAUD")
        console.log("Payment Gateway Message: " + paymentGatewayResponse.Description)
        console.log("==> Stripe Transaction payment status Details are verified successfully : ✓ ")

        /* ========================= Validating Payment Card Information ============================= */
        await expect(paymentGatewayResponse.paymentMethodDetails.cardLast4Digits).toEqual((checkoutDynamicData.ccNumber).slice(-4))
        await expect(paymentGatewayResponse.paymentMethodDetails.cardType).toEqual((checkoutDynamicData.ccType).toLowerCase())
        console.log("==> Stripe Transaction payment card information is verified successfully : ✓ ")
    }

}

module.exports = new stripeMethods()