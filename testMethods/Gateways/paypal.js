const {expect} = require('@playwright/test')
const fs = require('fs')

class paypalMethods {

    async getPaypalSandboxAccessToken(page, context) {
        console.log("Step Method :: getPaypalSandboxAccessToken")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const clientId = context.paypal.paypal_clientId
        const clientSecret = context.paypal.paypal_CS

        const paypalSandboxToken_response = await page.request.post('https://api-m.sandbox.paypal.com/v1/oauth2/token',
            {
                headers: {
                    'Content-Type' : 'application/x-www-form-urlencoded',
                    Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
                },
                form: {
                    "grant_type": "client_credentials"
                }
            })
        expect(await paypalSandboxToken_response.status()).toBe(200)
        let paypalSandboxToken = await paypalSandboxToken_response.json()

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paypalSandboxToken,
        }, null, 2))
    }

    async getPaypalTransactionDetails(page, context) {
        console.log("Step Method :: getPaypalTransactionDetails")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const transactionId = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID
        const paypalToken = checkoutDynamicData?.paypalSandboxToken?.access_token

        const paypalSandboxTransaction_Authorization_response = await page.request.get(`https://api-m.sandbox.paypal.com/v2/payments/authorizations/${transactionId}`,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${paypalToken}`,
                }
            })
        expect(await paypalSandboxTransaction_Authorization_response.status()).toBe(200)
        let paypal_transactionAuthorizationDetails = await paypalSandboxTransaction_Authorization_response.json()

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paypal_transactionAuthorizationDetails,
        }, null, 2))

        const orderId = paypal_transactionAuthorizationDetails?.supplementary_data?.related_ids?.order_id
        const paypalSandboxOrder_response = await page.request.get(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}`,
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${paypalToken}`,
                }
            })
        expect(await paypalSandboxOrder_response.status()).toBe(200)
        let paypalSandboxOrderDetails = await paypalSandboxOrder_response.json()

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paypalSandboxOrderDetails,
        }, null, 2))
    }

    async verifyOrderDetails_PaypalPayments_NfCheckout(page, context) {
        await this.getPaypalSandboxAccessToken(page, context)
        await this.getPaypalTransactionDetails(page, context)

        console.log("Step Method :: verifyOrderDetails_PaypalPayments_NfCheckout")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const orderInfo = checkoutDynamicData?.merchantOrderInfo
        const paypalOrderResponse = checkoutDynamicData?.paypalSandboxOrderDetails
        const paypalOrderDetails = checkoutDynamicData?.paypalSandboxOrderDetails?.purchase_units[0]

        await expect(paypalOrderDetails?.payments?.authorizations[0].id).toEqual(orderInfo?.customerPaymentDetails?.paymentGateway_TranID)
        await expect(Number(paypalOrderDetails?.amount?.value)).toEqual(Number(checkoutDynamicData.checkoutIframeAmount.grandTotal))
        await expect(paypalOrderDetails?.amount?.currency_code === "USD" ? "$" : paypalOrderDetails?.amount?.currency_code).toEqual(checkoutDynamicData.checkoutIframeAmount.currency)

        console.log("==> Paypal Transaction payment Details are verified successfully : ✓ ")

        // ========================= Verifying buyer & payee information =============================
        await expect(paypalOrderResponse?.payment_source?.paypal?.email_address).toEqual(context.paypal.paypalBuyerEmail)
        await expect(paypalOrderDetails?.payee?.email_address).toEqual(context.paypal.paypalFacilitatorEmail)

        console.log("==> Paypal Transaction Facilitator & Buyer Details are verified successfully : ✓ ")

        // ========================= Verifying Shipping Details =============================
        expect(paypalOrderDetails?.shipping?.name?.full_name).toEqual(orderInfo?.customerShipping.Name)
        //expect(paypalOrderDetails?.shipping?.address?.address_line_2).toContain(orderInfo?.customerShipping?.Company) uncomment when the bug for company name is fixed
        expect(paypalOrderDetails?.shipping?.address?.address_line_1).toEqual(orderInfo?.customerShipping.Address)
        //expect(paypalOrderDetails?.shipping?.address?.address_line_2).toContain(orderInfo?.customerShipping.Apt) uncomment when the bug for company name is fixed
        expect(paypalOrderDetails?.shipping?.address?.admin_area_2).toEqual(orderInfo?.customerShipping.City)
        expect(paypalOrderDetails?.shipping?.address?.admin_area_1).toEqual(orderInfo?.customerShipping.State)
        expect(orderInfo?.customerShipping.Zip).toContain(paypalOrderDetails?.shipping?.address?.postal_code)
        expect(paypalOrderDetails?.shipping?.address?.country_code).toEqual(orderInfo?.customerShipping.CountryCode)

        console.log("==> Paypal Transaction Shipping Details are verified successfully : ✓ ")

        /* ========================= Validating order items Information ============================= */
        let currency = checkoutDynamicData?.checkoutIframeAmount?.currency

        let product1 = paypalOrderDetails?.items[0]?.name
        let product2 = paypalOrderDetails?.items[1]?.name

        if(orderInfo?.customerOrderDetails?.orderQty === 2) {
            if(product1 === checkoutDynamicData.itemname1) {
                await expect(product1).toEqual(checkoutDynamicData.itemname1)
                await expect(Number(parseFloat(paypalOrderDetails?.items[0].unit_amount.value).toString(2))).toEqual(Number(parseFloat((checkoutDynamicData.price1)?.replace(currency, '')).toString(2)))
                await expect(product2).toEqual(checkoutDynamicData.itemname2)
                await expect(Number(parseFloat(paypalOrderDetails?.items[1].unit_amount.value).toString(2))).toEqual(Number(parseFloat((checkoutDynamicData.price2)?.replace(currency, '')).toString(2)))
            } else {
                await expect(product2).toEqual(checkoutDynamicData.itemname1)
                await expect(Number(parseFloat(paypalOrderDetails?.items[1].unit_amount.value).toString(2))).toEqual(Number(parseFloat((checkoutDynamicData.price1)?.replace(currency, '')).toString(2)))
                await expect(product1).toEqual(checkoutDynamicData.itemname2)
                await expect(Number(parseFloat(paypalOrderDetails?.items[0].unit_amount.value).toString(2))).toEqual(Number(parseFloat((checkoutDynamicData.price2)?.replace(currency, '')).toString(2)))
            }
        } else {
            await expect(product1).toEqual(checkoutDynamicData.itemname1)
            await expect(Number(parseFloat(paypalOrderDetails?.items[0].unit_amount.value).toString(2))).toEqual(Number(parseFloat((checkoutDynamicData.price1)?.replace(currency, '')).toString(2)))
        }

        console.log("==> Paypal Order Items Details are verified successfully : ✓ ")

        /* ========================= Validating Transaction Status Information ============================= */
        await expect(paypalOrderResponse?.intent).toEqual('AUTHORIZE')
        await expect(paypalOrderResponse?.status).toEqual('COMPLETED')

        console.log("==> Paypal Transaction Status information is verified successfully : ✓ ")
    }

}

module.exports = new paypalMethods()