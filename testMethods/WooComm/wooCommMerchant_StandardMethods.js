const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const woocommStoreAdminPage = require("../../pageObjects/woocomm/woocommStoreAdmin_page")
const wooCommStorePage = require('../../pageObjects/woocomm/woocommStore_page')


class wooCommMerchant_StandardMethods {

    async validateOrderDetails_WooCommStandard_merchantAdminStore(page, context, orderStatus) {
        console.log("Step Method :: validateOrderDetails_WooCommStandard_merchantAdminStore")
        await page.waitForTimeout(180000)
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let orderNo = checkoutDynamicData.orderNumber
        console.log("==> ************** Order No is = " + orderNo + " ***************")
        let response = await page.request.get(`${context.config.baseUrl}/wp-json/wc/v3/orders/${orderNo}`, {
            headers: {
                "Authorization": 'Basic ' + context.config.AuthToken,
                "Content-Type": 'application/json',
            }
        })
        expect(response.status()).toBe(200)
        let responseBody = await response.json()

        /* ========================= Order data presented on Merchant Admin BE  ============================= */
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let tranDataIndex = responseBody.meta_data.findIndex(tranDataIndex => tranDataIndex.key === "_nofraud_transaction_data")
        let tranIdIndex = responseBody.meta_data.findIndex(tranIdIndex => tranIdIndex.key === "_nofraud_transaction_review")

        const merchantOrderInfo = {
            "customerOrderNo": (responseBody.id)?.toString() || "",
            "orderCurrencySymbol": responseBody.currency === "USD" ? "$" : responseBody.currency || "",
            "customerOrderStatus": responseBody.status || "",
            "customerEmail": responseBody.billing.email || "",
            "customerPhoneNumber": responseBody.billing.phone || "",
            "customerShipping": {
                "Name": `${responseBody.shipping.first_name} ${responseBody.shipping.last_name}` || "",
                "Address": responseBody.shipping.address_1 || "",
                "City": responseBody.shipping.city || "",
                "State": responseBody.shipping.state || "",
                "Zip": responseBody.shipping.postcode || "",
                "Country": responseBody.shipping.country || "",
                "Apt": (responseBody.shipping.address_2)?.replace('#', '') || "",
                "Company": responseBody.shipping.company || "",
                "Email": responseBody.shipping.email || "",
                "Phone": responseBody.shipping.phone || "",
                "ShippingMethod": responseBody.shipping_lines[0].method_title || "",
                "ShippingAmount": responseBody.shipping_lines[0].total || "",
            },
            "customerBilling": {
                "Name": `${responseBody.billing.first_name} ${responseBody.billing.last_name}` || "",
                "Address": responseBody.billing.address_1 || "",
                "City": responseBody.billing.city || "",
                "State": responseBody.billing.state || "",
                "Zip": responseBody.billing.postcode || "",
                "Country": responseBody.billing.country || "",
                "Apt": (responseBody.billing.address_2)?.replace('#', '') || "",
                "Company": responseBody.billing.company || "",
                "Email": responseBody.billing.email || "",
                "Phone": responseBody.billing.phone || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": responseBody.meta_data[tranIdIndex]?.value.decision || responseBody.nofraud_data?._nofraud_transaction_review.decision ||"",
                "paymentGateway": responseBody.payment_method_title || "",
                "paymentGateway_TranID": responseBody.transaction_id || "",
                "transactionNumber": responseBody.meta_data[tranIdIndex]?.value.id || responseBody.nofraud_data?._nofraud_transaction_review.id || responseBody.billing.email,
                "paymentMethod": responseBody.payment_method || "",
                "paymentCardLast4Digits": responseBody.meta_data[tranDataIndex]?.value.payment.creditCard.last4 || "",
                "paymentCardType": responseBody.meta_data[tranDataIndex]?.value.payment.creditCard.cardType || "",
                "paymentCardExp": responseBody.meta_data[tranDataIndex]?.value.payment.creditCard.expirationDate || "",
            },
            "customerOrderDetails": {
                "Product1": responseBody.line_items[0].name || "",
                "Price1": responseBody.line_items[0].total || "",
                "orderQty": responseBody.line_items[0].quantity || "",
                "order_tax_amount": responseBody.total_tax || "",
                "orderTotal": responseBody.total || "",
            },
            "refundedOrderDetails": {
                "orderTotal_refunded": responseBody.refunds[0]?.total || "",
                "refundMessage": responseBody.refunds[0]?.reason || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            merchantOrderInfo,
            merchantStoreBE: responseBody
        }, null, 2))

        /* ========================= Validating Order Details Information ============================= */
        expect(merchantOrderInfo.customerOrderNo).toEqual(checkoutDynamicData.orderNumber)
        try{
            expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
        }catch(error){
            expect(merchantOrderInfo.customerOrderStatus).toBe("cancelled")
        }
        expect(merchantOrderInfo.orderCurrencySymbol).toEqual(checkoutDynamicData.storeCartTotalInfo.currency)
        expect(merchantOrderInfo.customerEmail.toLowerCase()).toEqual((checkoutDynamicData.email).toLowerCase())
        expect(merchantOrderInfo.customerPhoneNumber).toEqual(chkoutData[index].PhoneNumber)

        /* ================ Verify Items Order Total Details ============== */
        expect(merchantOrderInfo.customerShipping.ShippingMethod).toEqual(checkoutDynamicData.shippingMethod)
        expect(Number(merchantOrderInfo.customerShipping.ShippingAmount)).toEqual(Number(parseFloat((checkoutDynamicData.shippingPrice).replace("$", "")).toFixed(2)))
        expect(merchantOrderInfo.customerOrderDetails.Product1).toEqual((checkoutDynamicData.itemname1))
        expect(parseFloat(merchantOrderInfo.customerOrderDetails.Price1).toFixed(2)).toEqual((checkoutDynamicData.price1).replace("$", ""))
        expect(Number(parseFloat(merchantOrderInfo.customerOrderDetails.orderTotal).toFixed(2))).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
        console.log("==> " + uType + " Order Information is validated successfully : ✓ ")


        /* ========================= Validating Address Information ============================= */
        /* Shipping Info Validation */
        expect(merchantOrderInfo.customerShipping.Name).toEqual(checkoutDynamicData.name)
        try{
            expect(merchantOrderInfo.customerShipping.Company).toEqual(chkoutData[index].Company)
        }catch(error){
            console.log("company name is not present!!!")
        }
        expect(merchantOrderInfo.customerShipping.Address).toEqual(chkoutData[index].Address)
        expect(merchantOrderInfo.customerShipping.Apt).toEqual(chkoutData[index].Apt)
        expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City)
        expect(merchantOrderInfo.customerShipping.State).toEqual(chkoutData[index].StateCode)
        expect(merchantOrderInfo.customerShipping.Zip).toEqual(chkoutData[index].Zip)
        expect(merchantOrderInfo.customerShipping.Country).toEqual(chkoutData[index].CountryCode)
        /* Billing Info Validation */
        expect(merchantOrderInfo.customerBilling.Name).toEqual(checkoutDynamicData.name)
        try{
            expect(merchantOrderInfo.customerBilling.Company).toEqual(chkoutData[index].Company)
        }catch(error){
            console.log("company name is not present!!!")
        }
        expect(merchantOrderInfo.customerBilling.Address).toEqual(chkoutData[index].Address)
        expect(merchantOrderInfo.customerBilling.Apt).toEqual(chkoutData[index].Apt)
        expect(merchantOrderInfo.customerBilling.City).toEqual(chkoutData[index].City)
        expect(merchantOrderInfo.customerBilling.State).toEqual(chkoutData[index].StateCode)
        expect(merchantOrderInfo.customerBilling.Zip).toEqual(chkoutData[index].Zip)
        expect(merchantOrderInfo.customerBilling.Country).toEqual(chkoutData[index].CountryCode)
        console.log("==> " + uType + " Transaction Address Information are validated successfully : ✓ ")

        /* ========================= Verify No Fraud Status & Payment Gateway Details ============================= */
        if(checkoutDynamicData.storePaymentGateway === "Usa Epay Credit Card"){
            expect("USAePay").toContain(merchantOrderInfo.customerPaymentDetails.paymentGateway)
        }else{
            expect(checkoutDynamicData.storePaymentGateway).toContain(merchantOrderInfo.customerPaymentDetails.paymentGateway)
        }
        if(context.Environment === "PROD") { /* API in QE2 store is not returning No Fraud Transaction status*/
            if (uType === "std_good_buyer") {
                expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
            } else if (uType === "std_bad_buyer") {
                expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
            } else if (uType === "std_suspicious_buyer") {
                if (orderStatus === "on-hold") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("review")
                } else if (orderStatus === "processing") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
                } else {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
                }
            }
        }

        console.log("==> No Fraud Payment Status & Payment Gateway Information for " + uType + " are validated successfully : ✓ ")

        /* ========================= Validating Refunding Information ============================= */
        if (checkoutDynamicData.refundingType === "full refund" || checkoutDynamicData.refundingType === "partial refund") {
            if (orderStatus === "refunded" && uType === "std_bad_buyer") {
                expect(Number(parseFloat(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded).toFixed(2))).toEqual(Number("-" + checkoutDynamicData.storeCartTotalInfo.orderTotal))
                expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual("Order fully refunded.")
                console.log("======> Order Refund Status for " + uType + " are validated successfully : ✓ ")
            } else if (orderStatus === "processing" && (checkoutDynamicData.refundingType === "partial refund" || checkoutDynamicData.refundingType === "full refund")) {
                if(context.config.Gateway === "Braintree" && checkoutDynamicData.refundingType === "partial refund" ){
                    console.log("No partial refund can be trriggered for the Braintree gateway!!")
                }else{
                    expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual(checkoutDynamicData.orderRefundReason)
                    expect(Number(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded)).toEqual(Number(checkoutDynamicData.partialRefundAmount))
                    console.log("======> Order Partial Refund Status for " + uType + " are validated successfully : ✓ ")
                }
            } else if (orderStatus === "refunded" && uType !== "std_bad_buyer") {
                expect(Number(parseFloat(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded).toFixed(2))).toEqual(Number("-" + checkoutDynamicData.storeCartTotalInfo.orderTotal))
                expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual(checkoutDynamicData.orderRefundReason)
                console.log("======> Order Refund Status for " + uType + " are validated successfully : ✓ ")
            }
        }
    }

    async wooCommStandardStoreAdmin_logInToAccount(page, context) {
        console.log("Step Method :: wooCommStandardStoreAdmin_logInToAccount")
        await page.goto(context.config.merchantAdminUrl)
        //Login to merchant admin store
              try{
                await page.waitForSelector(wooCommStorePage.continueBtn)
                await page.locator(wooCommStorePage.continueBtn).click()
                await console.log("Continue button present!!!")
            }catch(error){
                console.log(" Continue button is not present!!!")
            }
        await page.waitForSelector(woocommStoreAdminPage.userNameInput)
        await expect(page.locator(woocommStoreAdminPage.userNameInput)).toBeEmpty()
        await page.locator(woocommStoreAdminPage.userNameInput).fill(context.config.merchantUser)
        await page.waitForTimeout(1000)
        await page.waitForSelector(woocommStoreAdminPage.passwordInput)
        await page.locator(woocommStoreAdminPage.passwordInput).fill(context.config.merchantPass)
        await page.waitForSelector(woocommStoreAdminPage.signInBtn)
        await page.locator(woocommStoreAdminPage.signInBtn).click()
        await page.waitForTimeout(1000)
        //Search for Transaction
        await page.waitForSelector(woocommStoreAdminPage.myAccountDetails)
        await expect(page.locator(woocommStoreAdminPage.myAccountDetails)).toBeVisible()
        await page.locator(woocommStoreAdminPage.woocommTab).click()
    }

    async wooCommStandardStoreAdmin_logOutToAccount(page, context) {
        console.log("Step Method :: wooCommStandardStoreAdmin_logOutToAccount")
        await page.waitForSelector(woocommStoreAdminPage.myAccountDetails)
        await page.locator(woocommStoreAdminPage.myAccountDetails).hover()
        await page.waitForSelector(woocommStoreAdminPage.logoutBtn_woocommAdmin)
        await page.locator(woocommStoreAdminPage.logoutBtn_woocommAdmin).click()
    }

    async wooCommStandardStoreAdmin_navigateToNoFraudSettings(page, context, toggleStatus) {
        await this.wooCommStandardStoreAdmin_logInToAccount(page, context)
        console.log("Step Method :: wooCommStandardStoreAdmin_navigateToNoFraudSettings")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        if(context.Environment === "PROD"){
            await page.waitForSelector(woocommStoreAdminPage.settingsTabBtn_prod)
            await page.locator(woocommStoreAdminPage.settingsTabBtn_prod).click()
        }else{
            await page.waitForSelector(woocommStoreAdminPage.settingsTabBtn)
            await page.locator(woocommStoreAdminPage.settingsTabBtn).click()
        }
        await page.waitForTimeout(1000)
        await page.waitForSelector(woocommStoreAdminPage.nfSettingsTabBtn)
        await page.locator(woocommStoreAdminPage.nfSettingsTabBtn).click()
        await page.waitForTimeout(1000)
        await page.waitForSelector(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)

        if(toggleStatus === "Enabled") {
            try {
                await expect(page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)).toBeChecked({timeout: 2000})
                console.log("Automatically Void/Refund is Enabled Already")
            } catch (e) {
                await page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox).click()
                await page.waitForSelector(woocommStoreAdminPage.saveChangesBtn)
                await page.locator(woocommStoreAdminPage.saveChangesBtn).click()
                await expect(page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)).toBeChecked({timeout: 2000})
                console.log("Automatically Void/Refund is Enabled Successfully")
            }
        } else {
            try {
                await expect(page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)).toBeChecked({timeout: 2000})
                await page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox).click()
                await page.waitForSelector(woocommStoreAdminPage.saveChangesBtn)
                await page.locator(woocommStoreAdminPage.saveChangesBtn).click()
                await expect(page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)).not.toBeChecked({timeout: 2000})
                console.log("Automatically Void/Refund is Disabled Successfully")
            } catch (e) {
                await expect(page.locator(woocommStoreAdminPage.autoRefund_autoCancel_checkbox)).not.toBeChecked({timeout: 2000})
                console.log("Automatically Void/Refund is Disabled Already")
            }
        }
        checkoutDynamicData.AutoCancel_AutoRefund = toggleStatus
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...checkoutDynamicData}, null, 2))
        await this.wooCommStandardStoreAdmin_logOutToAccount(page, context)
    }

    async wooCommStandardStoreAdmin_refundTransaction(page, context, refundType) {
        await this.wooCommStandardStoreAdmin_logInToAccount(page, context)
        console.log("Step Method :: wooCommStandardStoreAdmin_refundTransaction")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        try{
            await page.waitForSelector(woocommStoreAdminPage.ordersTabBtn)
            await page.locator(woocommStoreAdminPage.ordersTabBtn).click()
        }catch(error){
            await page.waitForSelector(woocommStoreAdminPage.ordersTabBtn2)
            await page.locator(woocommStoreAdminPage.ordersTabBtn2).click()
        }
        await page.waitForTimeout(1000)
        if(context.Environment === "PROD"){
            await page.waitForSelector(woocommStoreAdminPage.searchOrdersTab_prod)
            await page.locator(woocommStoreAdminPage.searchOrdersTab_prod).fill(checkoutDynamicData.orderNumber)
        }else{
            await page.waitForSelector(woocommStoreAdminPage.searchOrdersTab)
            await page.locator(woocommStoreAdminPage.searchOrdersTab).fill(checkoutDynamicData.orderNumber)
        }
        
        await page.locator(woocommStoreAdminPage.orderSearchBtn).click()
        await page.waitForTimeout(3000)
        //Transaction page
        await page.waitForSelector(woocommStoreAdminPage.orderStatusViewBtn)
        await page.locator(woocommStoreAdminPage.orderStatusViewBtn).click()
        await page.waitForTimeout(1000)
        //Refund Transaction
        await page.waitForSelector(woocommStoreAdminPage.refundOrderBtn)
        await page.locator(woocommStoreAdminPage.refundOrderBtn).click()
        checkoutDynamicData.refundingType = refundType
        if (refundType === "full refund") {
            await page.waitForSelector(woocommStoreAdminPage.refundFirstItemQtyInput)
            await page.locator(woocommStoreAdminPage.refundFirstItemQtyInput).fill("1")
            await page.waitForSelector(woocommStoreAdminPage.refundReasonInput)
            await page.locator(woocommStoreAdminPage.refundReasonInput).fill("refunding for testing")
            checkoutDynamicData.orderRefundReason = "refunding for testing"
        } else if (refundType === "partial refund") {
            checkoutDynamicData.partialRefundAmount = "-5.00"
            if(context.config.Gateway !== "Braintree"){
                await page.waitForSelector(woocommStoreAdminPage.partialRefundAmountInput)
                await page.locator(woocommStoreAdminPage.partialRefundAmountInput).fill("5")
                await page.waitForSelector(woocommStoreAdminPage.refundReasonInput)
                await page.locator(woocommStoreAdminPage.refundReasonInput).fill("refunding for testing")
                checkoutDynamicData.orderRefundReason = "refunding for testing"
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...checkoutDynamicData}, null, 2))
        await page.on('dialog', dialog => dialog.accept())
        await page.locator(woocommStoreAdminPage.refundViaGatewayBtn).click()
        if (refundType === "full refund") {
            try{
                await page.waitForSelector(woocommStoreAdminPage.refundFullStatus)
                await expect(page.locator(woocommStoreAdminPage.refundFullStatus)).toBeVisible()
            }catch(error){
                await page.waitForSelector(woocommStoreAdminPage.canceledStatus2)
                await expect(page.locator(woocommStoreAdminPage.canceledStatus2)).toBeVisible()
            }
        }
        await this.wooCommStandardStoreAdmin_logOutToAccount(page, context)
    }


}

module.exports = new wooCommMerchant_StandardMethods()

