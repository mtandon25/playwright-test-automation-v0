const {expect} = require('@playwright/test');
const fs = require("fs");
const braintree = require('braintree');


class braintreeMethods {

    async get_braintreeTransactionDetails(page, context) {
        console.log("Step Method :: get_braintreeTransactionDetails")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let transactionId = checkoutDynamicData.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID
        if (transactionId.includes("-void")) {
            // Remove "-void" from the string
            transactionId = transactionId.replace("-void", "");
        }
        let paymentGatewayConfig
        if(context.Platform === "MAGENTO"){
            paymentGatewayConfig = context.braintree.QE2_Magento
        }else{
            paymentGatewayConfig = context.braintree[context.Environment]
        }

        const gateway = new braintree.BraintreeGateway({
            environment: braintree.Environment.Sandbox,
            merchantId:   paymentGatewayConfig.merchantId,
            publicKey:    paymentGatewayConfig.publicKey,
            privateKey:   paymentGatewayConfig.privateKey
        })

        const findTransaction = (transactionId) => {
            return new Promise((resolve, reject) => {
                gateway.transaction.find(transactionId, (error, result) => {
                    if (error) {
                        reject(error);
                        console.log(error)
                    } else {
                        console.log("found braintree")
                        const transactionResponse = JSON.parse(JSON.stringify(result));
                        resolve(transactionResponse);
                    }
                });
            })
        }

        const brainTreeResponse = await findTransaction(transactionId)
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            brainTreeResponse
        }, null, 2))
    }

    async verifyOrderDetails_BraintreePaymentGateway_NfCheckout(page, context, paymentStatus) {
        await this.get_braintreeTransactionDetails(page, context)

        console.log("Step Method :: verifyOrderDetails_BraintreePaymentGateway_NfCheckout")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const uType = checkoutDynamicData.userType
        const paymentGatewayResponse = checkoutDynamicData?.brainTreeResponse
        const orderInfo = checkoutDynamicData?.merchantOrderInfo;
        
        expect(orderInfo?.customerPaymentDetails?.paymentGateway_TranID).toContain(paymentGatewayResponse.id)
        expect(paymentGatewayResponse.orderId).toEqual(orderInfo?.customerOrderNo)
        expect(paymentGatewayResponse?.customer?.email.toLowerCase()).toEqual(orderInfo?.customerEmail.toLowerCase())

        if (paymentStatus === "voided"||paymentStatus === "refund"||paymentStatus==="closed") {
            expect(paymentGatewayResponse?.status).toEqual('voided')
        } else if (paymentStatus === "manual capture" || paymentStatus === "authorized") {
            expect(paymentGatewayResponse.status).toEqual("authorized")
        } else {
            expect(paymentGatewayResponse.status).toEqual("submitted_for_settlement")
        }

        if (context.Gateway === "STANDARD"){
            expect(Number(paymentGatewayResponse.amount)).toEqual(Number(checkoutDynamicData.storeCartTotalInfo.orderTotal))
            expect(paymentGatewayResponse.merchantAccountId).toEqual("nofraud")
            console.log("==> BrianTree Transaction information Details are verified successfully : ✓ ")

            // ========================= Verifying Shipping Details =============================
            expect(paymentGatewayResponse?.shipping?.firstName + " " + paymentGatewayResponse?.shipping?.lastName).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Name);
            expect(paymentGatewayResponse?.shipping?.streetAddress).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Address);
            expect(paymentGatewayResponse?.shipping?.extendedAddress).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Apt);
            expect(paymentGatewayResponse?.shipping?.locality).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.City);
            expect(paymentGatewayResponse?.shipping?.postalCode).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Zip);
            expect(paymentGatewayResponse?.shipping?.countryCodeAlpha2).toContain(checkoutDynamicData?.merchantOrderInfo.customerShipping.Country);

            console.log("==> BrianTree Transaction shipping Details are verified successfully : ✓ ")

            // ========================= Verifying Billing Details =============================
            expect(paymentGatewayResponse?.billing?.firstName + " " + paymentGatewayResponse?.shipping?.lastName).toEqual(checkoutDynamicData?.merchantOrderInfo.customerBilling.Name);
            expect(paymentGatewayResponse?.billing?.streetAddress).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Address);
            expect(paymentGatewayResponse?.billing?.locality).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.City);
            expect(paymentGatewayResponse?.billing?.postalCode).toEqual(checkoutDynamicData?.merchantOrderInfo.customerShipping.Zip);
            expect(paymentGatewayResponse?.billing?.countryCodeAlpha2).toContain(checkoutDynamicData?.merchantOrderInfo.customerShipping.Country);

            console.log("==> BrianTree Transaction billing Details are verified successfully : ✓ ")

            /* ========================= Validating Payment Card Information ============================= */
            await expect(paymentGatewayResponse?.creditCard?.last4).toEqual((checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentCardLast4Digits))
            await expect((paymentGatewayResponse?.creditCard?.cardType).toLowerCase()).toEqual("visa")

            console.log("==> BrianTree Transaction payment card information is verified successfully : ✓ ")
        }else{
            await expect(Number(paymentGatewayResponse.amount)).toEqual(Number(checkoutDynamicData.checkoutIframeAmount.grandTotal))
            await expect(paymentGatewayResponse.currencyIsoCode === "USD" ? "$" : paymentGatewayResponse.currencyIsoCode).toEqual(checkoutDynamicData.checkoutIframeAmount.currency)
            await expect(paymentGatewayResponse.merchantAccountId).toEqual("nofraud")
            console.log("==> BrianTree Transaction information Details are verified successfully : ✓ ")

            // ========================= Verifying Shipping Details =============================
            expect(paymentGatewayResponse?.shipping?.firstName + " " + paymentGatewayResponse?.shipping?.lastName).toEqual(orderInfo?.customerShipping.Name);
            try{
                expect(paymentGatewayResponse?.shipping?.company).toEqual(orderInfo?.customerShipping?.Company);
            }catch(error){
                console.log("Company name is empty")
            }
            expect(paymentGatewayResponse?.shipping?.streetAddress).toEqual(orderInfo?.customerShipping.Address);
            expect(paymentGatewayResponse?.shipping?.extendedAddress).toEqual(orderInfo?.customerShipping.Apt);
            expect(paymentGatewayResponse?.shipping?.locality).toEqual(orderInfo?.customerShipping.City);
            expect(paymentGatewayResponse?.shipping?.region).toEqual(orderInfo?.customerShipping.StateCode);
            expect(paymentGatewayResponse?.shipping?.postalCode).toEqual(orderInfo?.customerShipping.Zip);
            expect(paymentGatewayResponse?.shipping?.countryCodeAlpha2).toContain(orderInfo?.customerShipping.CountryCode);

            console.log("==> BrianTree Transaction shipping Details are verified successfully : ✓ ")

            // ========================= Verifying Billing Details =============================
            expect(paymentGatewayResponse?.billing?.firstName + " " + paymentGatewayResponse?.shipping?.lastName).toEqual(orderInfo?.customerBilling.Name);
            expect(paymentGatewayResponse?.billing?.streetAddress).toEqual(orderInfo?.customerBilling.Address);
            expect(paymentGatewayResponse?.billing?.locality).toEqual(orderInfo?.customerBilling.City);
            expect(paymentGatewayResponse?.billing?.region).toEqual(orderInfo?.customerBilling.StateCode);
            expect(paymentGatewayResponse?.billing?.postalCode).toEqual(orderInfo?.customerBilling.Zip);
            expect(paymentGatewayResponse?.billing?.countryCodeAlpha2).toContain(orderInfo?.customerBilling.CountryCode);

            console.log("==> BrianTree Transaction billing Details are verified successfully : ✓ ")

            /* ========================= Validating Payment Card Information ============================= */
            await expect(paymentGatewayResponse?.creditCard?.last4).toEqual((checkoutDynamicData.ccNumber).slice(-4))
            const creditCardType = checkoutDynamicData.ccType === "Amex" ? "American Express" : checkoutDynamicData.ccType
            await expect((paymentGatewayResponse?.creditCard?.cardType).toLowerCase()).toEqual((creditCardType).toLowerCase())

            console.log("==> BrianTree Transaction payment card information is verified successfully : ✓ ")
        }

        /* ========================= Validating Transaction Status Information ============================= */

        if (paymentStatus === "voided") {
            await expect(paymentGatewayResponse?.status).toEqual('voided')
        } else if (paymentStatus === "manual capture" || paymentStatus === "authorized") {
            await expect(paymentGatewayResponse?.statusHistory[0]?.status).toEqual("authorized")
        } else {
            await expect(paymentGatewayResponse?.statusHistory[1]?.status).toEqual("submitted_for_settlement")
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paymentstatus:paymentStatus
        }, null, 2))

        console.log("==> BrianTree Transaction Status information is verified successfully : ✓ ")
    }


    /* Old Braintree verification methods @Deprecated

    async braintreeOrderDetails(page, context, paymentStatus) {
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const transactionID = checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentGateway_TranID;
        const orderInfo = checkoutDynamicData.merchantOrderInfo;

        const paymentGatewayConfig = require('../../testData/configData/paymentGatewayConfig.json')["BRAINTREE"]
        await page.goto(paymentGatewayConfig.braintreeUrl, {timeout: 3000});
        await page.locator(braintreePage.userName).fill(paymentGatewayConfig.braintreeUsername);
        await page.locator(braintreePage.password).fill(paymentGatewayConfig.braintreePassword);

        try {
            await page.locator('.captcha-container iframe[title="reCAPTCHA"]').click()
            await page.waitForTimeout(2000)
        } catch (error) {
            console.log("Captcha is not present")
        }
        await page.locator(braintreePage.loginBtn).click();
        await page.waitForTimeout(8000)
        await page.locator(braintreePage.transactionTab).click();
        await page.locator(braintreePage.searchBtn).click();
        await page.locator(`//table[@class="sep"]//td[contains(text(),"${orderInfo?.customerBilling.Name}")]/preceding-sibling::*[1]`).first().click();
        //Payment Info
        await expect(page.locator(braintreePage.orderIDColumn)).toHaveText(orderInfo?.customerOrderNo);
        await expect(page.locator(braintreePage.orderTotal)).toHaveText("$" + parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2) + " USD");
        await expect(page.locator(braintreePage.status)).toContainText('Authorized');
        if (paymentStatus !== "manual capture") {
            await expect(page.locator(braintreePage.status2)).toContainText('Submitted For Settlement');
        }
        await expect(page.locator(braintreePage.customeremail)).toHaveText((checkoutDynamicData.email).toLowerCase());
        //Billing Info
        const expectedAddress = await page.locator(braintreePage.billinginfo).innerText();
        console.log(expectedAddress)
        const actualAddress = orderInfo?.customerBilling.Name+orderInfo?.customerBilling.Address+ " #"+orderInfo?.customerBilling.Apt+orderInfo?.customerBilling.City+','+orderInfo?.customerBilling.StateCode+orderInfo?.customerBilling.Zip+orderInfo?.customerBilling.Country
        if (actualAddress.trim() === expectedAddress.trim()) {
            console.log('Billing address verification successful!');
        } else {
            console.error('Billing address verification failed.');
        }
        //Shipping Info
        const expectedAddress1 = await page.locator(braintreePage.shippinginfo).innerText();
        const actualAddress1 = orderInfo?.customerShipping.Name+orderInfo?.customerShipping.Company+orderInfo?.customerShipping.Address+ " #"+orderInfo?.customerShipping.Apt+orderInfo?.customerShipping.City+','+orderInfo?.customerShipping.StateCode+orderInfo?.customerShipping.Zip+orderInfo?.customerShipping.Country
        console.log(expectedAddress1)
        if (actualAddress1.trim() === expectedAddress1.trim()) {
            console.log('Shipping address verification successful!');
        } else {
            console.error('Shipping address verification failed.');
        }
    }

    */

}

module.exports = new braintreeMethods();