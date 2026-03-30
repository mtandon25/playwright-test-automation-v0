const {expect} = require('@playwright/test');
const fs = require("fs");
const chkoutData = require("../../testData/chkoutData.json");

class authnetMethods {

    async get_AuthnetOrderDetails(page, context) {
        console.log("Step Method :: get_AuthnetOrderDetails")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        const transactionID = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID
        const merchantAuthentication_name = context.authnet.authenticationName
        const merchantAuthentication_transactionKey = context.authnet.transactionKey

        let gatewayResponse = await page.request.post('https://apitest.authorize.net/xml/v1/request.api', {
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json'
            },
            data: JSON.stringify({
                "getTransactionDetailsRequest": {
                    "merchantAuthentication": {
                        "name": merchantAuthentication_name,
                        "transactionKey": merchantAuthentication_transactionKey
                    },
                    "transId": transactionID.match(/^(\d+)/)[0]
                }
            })
        })

        expect(await gatewayResponse.status()).toBe(200)
        const responseBody = await gatewayResponse.text()
        const cleanedJsonString = responseBody.replace(/[^\x20-\x7E]/g, '')
        let paymentGatewayResponse = JSON.parse(cleanedJsonString)

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paymentGatewayResponse,
        }, null, 2))
    }

    async verify_AuthnetOrderDetails_NfCheckout(page, context, paymentStatus) {
        await this.get_AuthnetOrderDetails(page, context)

        console.log("Step Method :: verify_AuthnetOrderDetails_NfCheckout")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const orderInfo = checkoutDynamicData.merchantOrderInfo
        let authnetResponse = checkoutDynamicData?.paymentGatewayResponse

        expect(authnetResponse.transaction.order.invoiceNumber).toEqual(orderInfo.customerOrderNo)
        if (paymentStatus === "manual capture" || paymentStatus === "authorized" ) {
            expect(authnetResponse.transaction.transactionStatus).toEqual('authorizedPendingCapture')
        } else if(paymentStatus === 'voided'){
            expect(authnetResponse.transaction.transactionStatus).toEqual('voided')
            expect(authnetResponse.transaction.settleAmount).toEqual(0)
        }else {
            expect(authnetResponse.transaction.transactionStatus).toEqual('capturedPendingSettlement')
        }

        // ========================= Verifying Payment Details =============================
        if (context.Gateway === "STANDARD"){
            await expect(Number(authnetResponse.transaction.settleAmount)).toEqual(Number(checkoutDynamicData.storeCartTotalInfo.orderTotal))

            // ========================= Verifying Shipping Details =============================
            expect(authnetResponse.transaction.shipTo.firstName + " " + authnetResponse.transaction.shipTo.lastName).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Name);
            expect(authnetResponse.transaction.shipTo.address).toContain(checkoutDynamicData?.merchantOrderInfo.customerShipping.Address);
            expect(authnetResponse.transaction.shipTo.address).toContain(checkoutDynamicData?.merchantOrderInfo.customerShipping.Apt);
            expect(authnetResponse.transaction.shipTo.city).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.City);
            expect(authnetResponse.transaction.shipTo.zip).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Zip);

            console.log("==> Auth.net Transaction shipping Details are verified successfully : ✓ ")

            // ========================= Verifying Billing Details =============================
            expect(authnetResponse.transaction.shipTo.firstName + " " + authnetResponse.transaction.shipTo.lastName).toEqual(checkoutDynamicData?.merchantOrderInfo.customerBilling.Name);
            expect(authnetResponse.transaction.shipTo.address).toContain(checkoutDynamicData?.merchantOrderInfo.customerShipping.Address);
            expect(authnetResponse.transaction.shipTo.city).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.City);
            expect(authnetResponse.transaction.shipTo.zip).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Zip);

            console.log("==> Auth.net Transaction billing Details are verified successfully : ✓ ")

            /* ========================= Validating Payment Card Information ============================= */
            await expect((authnetResponse.transaction?.payment?.creditCard?.cardNumber).slice(-4)).toEqual((checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentCardLast4Digits))
            await expect((authnetResponse.transaction?.payment?.creditCard?.cardType).toLowerCase()).toEqual("visa")

            console.log("==> Auth.net Transaction payment card information is verified successfully : ✓ ")
        }else{
            expect((authnetResponse.transaction.customer.email)?.toLowerCase()).toEqual((checkoutDynamicData?.email).toLowerCase())
            const creditCardType = checkoutDynamicData?.ccType === "Amex" ? "AmericanExpress" : checkoutDynamicData?.ccType
            expect((authnetResponse.transaction?.payment?.creditCard?.cardType).toLowerCase()).toEqual((creditCardType).toLowerCase())
            expect((authnetResponse.transaction?.payment?.creditCard?.cardNumber).slice(-4)).toEqual((checkoutDynamicData.ccNumber).slice(-4))
            console.log("==> Auth.net Transaction payment details are verified successfully : ✓ ")
    
            // ========================= Verifying Billing Details =============================
            expect(authnetResponse.transaction.billTo.firstName).toEqual(orderInfo.customerBilling.Name.split(' ')[0])
            expect(authnetResponse.transaction.billTo.lastName).toEqual(orderInfo.customerBilling.Name.split(' ')[1])
            expect(authnetResponse.transaction.billTo.city).toEqual(orderInfo.customerBilling.City)
            expect(authnetResponse.transaction.billTo.state).toEqual(orderInfo.customerBilling.State)
            expect(authnetResponse.transaction.billTo.address).toContain(orderInfo?.customerBilling.Address)
            expect(authnetResponse.transaction.billTo.address).toContain(orderInfo.customerBilling.Apt)
            expect(authnetResponse.transaction.billTo.zip).toEqual(orderInfo?.customerBilling?.Zip)
            console.log("==> Auth.net Transaction billing details are verified successfully : ✓ ")
    
            // ========================= Verifying Shipping Details =============================
            expect(authnetResponse.transaction.shipTo.firstName).toEqual(orderInfo.customerShipping.Name.split(' ')[0])
            expect(authnetResponse.transaction.shipTo.lastName).toEqual(orderInfo.customerShipping.Name.split(' ')[1])
            expect(authnetResponse.transaction.shipTo.address).toContain(orderInfo.customerShipping.Address)
            expect(authnetResponse.transaction.shipTo.address).toContain(orderInfo.customerShipping.Apt)
            expect(authnetResponse.transaction.shipTo.city).toEqual(orderInfo.customerShipping.City)
            expect(authnetResponse.transaction.shipTo.state).toEqual(orderInfo.customerShipping.State)
            expect(authnetResponse.transaction.shipTo.zip).toEqual(orderInfo?.customerShipping?.Zip)
            console.log("==> Auth.net Transaction shipping details are verified successfully : ✓ ")
        }
    }

    async verify_AuthnetOrderDetails_NfStandard(page, context, status) {
        
        await this.get_AuthnetOrderDetails(page, context)
        console.log("Step Method :: verify_AuthnetOrderDetails_NfStandard")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const orderInfo = checkoutDynamicData.merchantOrderInfo
        let uType = checkoutDynamicData.userType
        let authnetResponse = checkoutDynamicData?.paymentGatewayResponse
        const index = chkoutData.findIndex(item => item.UserType === checkoutDynamicData.userType)

        expect(authnetResponse.transaction.order.invoiceNumber).toEqual(orderInfo.customerOrderNo)

        if(context.Platform === "MAGENTO"){
            if (status === "manual capture" || status === "authorized" ) {
                expect(authnetResponse.transaction.transactionStatus).toEqual('authorizedPendingCapture')
            } else if(status === 'voided'){
                expect(authnetResponse.transaction.transactionStatus).toEqual('voided')
                expect(authnetResponse.transaction.settleAmount).toEqual(0)
            }else {
                expect(authnetResponse.transaction.transactionStatus).toEqual('capturedPendingSettlement')
            }
        }else{
            if (uType === "std_bad_buyer" && checkoutDynamicData?.AutoCancel_AutoRefund === "Enabled") {
                expect(authnetResponse.transaction.transactionStatus).toEqual('voided')
            } else if (uType === "std_bad_buyer" && checkoutDynamicData?.AutoCancel_AutoRefund === "Disabled") {
                expect(authnetResponse.transaction.transactionStatus).toEqual('authorizedPendingCapture')
            } else if (uType === "std_suspicious_buyer") {
                expect(authnetResponse.transaction.transactionStatus).toEqual('authorizedPendingCapture')
            } else if(status === "refunded"){
                expect(authnetResponse.transaction.transactionStatus).toEqual('voided')
            } else {
                expect(authnetResponse.transaction.transactionStatus).toEqual('capturedPendingSettlement')
            }
        }

        // ========================= Verifying Payment Details =============================
        if (status !== "refunded" && status !== "partial refunded") {
            expect(authnetResponse?.transaction?.authAmount).toEqual(Number(parseFloat(orderInfo?.customerOrderDetails?.orderTotal).toFixed(2)))
        }
        expect((authnetResponse?.transaction?.customer?.email)?.toLowerCase()).toEqual((checkoutDynamicData?.email).toLowerCase())
        expect((authnetResponse?.transaction?.payment?.creditCard?.cardType).toLowerCase()).toEqual((chkoutData[index].CCType).toLowerCase())
        expect((authnetResponse?.transaction?.payment?.creditCard?.cardNumber).slice(-4)).toEqual((chkoutData[index].CCNumber).slice(-4))
        console.log("==> Auth.net Transaction payment details are verified successfully : ✓ ")

        // ========================= Verifying Billing Details =============================
        expect(authnetResponse.transaction.billTo.firstName+" "+authnetResponse.transaction.billTo.lastName).toEqual(orderInfo?.customerBilling?.Name)
        expect(authnetResponse.transaction.billTo.city).toEqual(orderInfo?.customerBilling?.City)
        if(context.Platform !== "MAGENTO"){
            expect(authnetResponse.transaction.billTo.state).toEqual(orderInfo?.customerBilling?.State)
            expect(authnetResponse.transaction.shipTo.state).toEqual(orderInfo?.customerShipping?.State)
        }
        expect(authnetResponse.transaction.billTo.address).toContain(orderInfo?.customerBilling.Address)
        expect(authnetResponse.transaction.billTo.address).toContain(orderInfo.customerBilling.Apt)
        expect(authnetResponse.transaction.billTo.zip).toEqual(orderInfo?.customerBilling?.Zip)
        console.log("==> Auth.net Transaction billing details are verified successfully : ✓ ")

        // ========================= Verifying Shipping Details =============================
        expect(authnetResponse.transaction.shipTo.firstName+" "+authnetResponse.transaction.shipTo.lastName).toEqual(orderInfo.customerShipping.Name)
        expect(authnetResponse.transaction.shipTo.address).toContain(orderInfo?.customerShipping?.Address)
        expect(authnetResponse.transaction.shipTo.address).toContain(orderInfo?.customerShipping?.Apt)
        expect(authnetResponse.transaction.shipTo.city).toEqual(orderInfo?.customerShipping?.City)
        expect(authnetResponse.transaction.shipTo.zip).toEqual(orderInfo?.customerShipping?.Zip)
        console.log("==> Auth.net Transaction shipping details are verified successfully : ✓ ")

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paymentstatus: status
        }, null, 2))
    }
}

module.exports = new authnetMethods();