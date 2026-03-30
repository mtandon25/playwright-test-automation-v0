const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const merchantStoreAdminPage = require("../../pageObjects/magento/magentoStoreAdminBE_Page")


class connectStoreMerchant_methods {

    async storeBELogin(page,context){
        /* Login to merchant admin store */
        await page.waitForSelector(merchantStoreAdminPage.userNameInput)
        await expect(page.locator(merchantStoreAdminPage.userNameInput)).toBeEmpty()
        await page.locator(merchantStoreAdminPage.userNameInput).fill(context.config.merchantUser)
        await page.waitForSelector(merchantStoreAdminPage.passwordInput)
        await page.locator(merchantStoreAdminPage.passwordInput).fill(context.config.merchantPass)
        await page.waitForSelector(merchantStoreAdminPage.signInBtn)
        await page.locator(merchantStoreAdminPage.signInBtn).click()
        await page.waitForTimeout(1000)
        //Below part is no longer valid but keeping it for future
        /* closing incoming message popUp random PopUp */
        // try {
        //     await page.locator('(//button[@class="action-close"])[1]').click()
        // } catch (error) {
        //     console.log("Incoming Message popUp isn't displayed")
        // }
    }

    async openConfigPage(page, context){
        /* Navigate to Configuration Page */
        await page.waitForSelector(merchantStoreAdminPage.storesTab)
        await page.locator(merchantStoreAdminPage.storesTab).click()
        await page.waitForTimeout(2000)
        await page.waitForSelector(merchantStoreAdminPage.configurationBtn)
        await page.locator(merchantStoreAdminPage.configurationBtn).click()
        await page.waitForTimeout(2000)
        await page.waitForSelector(merchantStoreAdminPage.pageTitle_Configuration)
        await expect(page.locator(merchantStoreAdminPage.pageTitle_Configuration)).toBeVisible()
        await page.waitForTimeout(2000)
    }

    async openNoFraudGeneralTab(page, context){
        /* Navigate to No Fraud Connect Settings */
        await this.openConfigPage(page,context)
        await page.waitForTimeout(2000)
        await page.waitForSelector(merchantStoreAdminPage.config_NoFraudTab)
        await page.locator(merchantStoreAdminPage.config_NoFraudTab).click()
        await page.waitForSelector(merchantStoreAdminPage.connectBtn_NoFraudTab)
        await page.locator(merchantStoreAdminPage.connectBtn_NoFraudTab).click()
        await page.waitForTimeout(1000)

        try{
            await expect(page.locator(merchantStoreAdminPage.generalTab_ConnectTab_opened)).toBeVisible()
        }catch (e){
            await page.waitForSelector(merchantStoreAdminPage.generalTab_ConnectTab_closed)
            await page.locator(merchantStoreAdminPage.generalTab_ConnectTab_closed).click()
        }
    }

    async update_autoCancel_autoRefund_settings(page, context, settingsStatus1, settingsStatus2) {
        console.log("Step Method :: update_autoCancel_autoRefund_settings")
        /* Navigate to No Fraud Connect Settings */
        await this.openNoFraudGeneralTab(page,context)

        /* Update AutoCancel & Auto Refund Settings */
        if (settingsStatus1 === "Enabled") {
            await page.waitForSelector(merchantStoreAdminPage.autoCancel_dropdown)
            await expect(page.locator(merchantStoreAdminPage.autoCancel_dropdown)).toBeVisible()
            await page.locator(merchantStoreAdminPage.autoCancel_dropdown).selectOption("Yes")
            if(settingsStatus2 === "Enabled"){
                await page.waitForSelector(merchantStoreAdminPage.autoRefund_dropdown)
                await expect(page.locator(merchantStoreAdminPage.autoRefund_dropdown)).toBeVisible()
                await page.locator(merchantStoreAdminPage.autoRefund_dropdown).selectOption("Yes")
            }else{
                await page.waitForSelector(merchantStoreAdminPage.autoRefund_dropdown)
                await expect(page.locator(merchantStoreAdminPage.autoRefund_dropdown)).toBeVisible()
                await page.locator(merchantStoreAdminPage.autoRefund_dropdown).selectOption("No")
            }
            console.log("==> "+settingsStatus1+" AutoCancel & "+settingsStatus2+" AutoRefund settings are enabled in No Fraud Connect settings : ✓ ")
        } else if (settingsStatus1 === "Disabled") {
            console.log("Incoming Message popUp isn't displayed")
            await page.waitForSelector(merchantStoreAdminPage.autoCancel_dropdown)
            await expect(page.locator(merchantStoreAdminPage.autoCancel_dropdown)).toBeVisible()
            await page.locator(merchantStoreAdminPage.autoCancel_dropdown).selectOption("No")
            await expect(page.locator(merchantStoreAdminPage.autoRefund_dropdown)).toBeHidden()
            console.log("==> AutoCancel & AutoRefund settings are disabled in No Fraud Connect settings : ✓ ")
        }
        await page.waitForSelector(merchantStoreAdminPage.save_config)
        await page.locator(merchantStoreAdminPage.save_config).click()
        await page.waitForSelector(merchantStoreAdminPage.successMsg_config)
        await expect(page.locator(merchantStoreAdminPage.successMsg_config)).toBeVisible()
        await page.waitForTimeout(2000)
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.AutoCancel = settingsStatus1
        chkoutdynamicData.AutoRefund = settingsStatus2
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async magentoConnectStoreAdmin_fullRefundTransaction(page, context, refundType) {
        console.log("Step Method :: magentoConnectStoreAdmin_RefundTransaction")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        /*======================== get admin response token for authorization  ==========================*/
        let responseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/admin/token?username=${context.config.merchantUser}&password=${context.config.merchantPass}`)

        let responseBodyToken = await responseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            responseBodyToken
        }, null, 2))

        /*======================== get Invoice ID of order for refunding an order ==========================*/
        let order_id = chkoutdynamicData.merchantOrderInfo.order_id
        let responseInvoice = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/invoices/?searchCriteria[filter_groups][0][filters][0][field]=order_id&searchCriteria[filter_groups][0][filters][0][value]=${order_id}&searchCriteria[filter_groups][0][filters][0][condition_type]=eq`,
            {
                headers: {
                    "Authorization": `Bearer ${responseBodyToken}`,
                    "Content-Type": 'application/json',
                }
            })
        expect(responseInvoice.status()).toBe(200)
        let orderResponse = await responseInvoice.json()
        const refundProcessData = {
            "refundType": refundType,
            "invoice_id": orderResponse.items[0]?.increment_id || "",
            "order_item_id": orderResponse.items[0]?.items[0]?.order_item_id || ""
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            refundProcessData
        }, null, 2))

        let orderNo = chkoutdynamicData.orderNumber
        let invoice_id = refundProcessData.invoice_id
        console.log("==> ************** Processing " + refundType + " for the order No is = " + orderNo + " **************")
        const fullRefundResponse = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/invoice/${invoice_id}/refund`, {
            headers: {
                "Authorization": `Bearer ${responseBodyToken}`,
                "Content-Type": 'application/json',
            }
        })
        expect(fullRefundResponse.status()).toBe(200)
        console.log("==> ***************** Standard Merchant Store Admin Successfully Fully Refunded Order " + orderNo + " : ✓ ")
    }

    async magentoConnectStoreAdmin_partialRefundTransaction(page, context, refundType) {
        console.log("Step Method :: magentoConnectStoreAdmin_RefundTransaction")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        /*======================== get admin response token for authorization  ==========================*/
        let responseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/admin/token?username=${context.config.merchantUser}&password=${context.config.merchantPass}`)
        let responseBodyToken = await responseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            responseBodyToken
        }, null, 2))

        /*======================== get Invoice ID of order for refunding an order ==========================*/
        let order_id = chkoutdynamicData.merchantOrderInfo.order_id
        let responseInvoice = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/invoices/?searchCriteria[filter_groups][0][filters][0][field]=order_id&searchCriteria[filter_groups][0][filters][0][value]=${order_id}&searchCriteria[filter_groups][0][filters][0][condition_type]=eq`,
            {
                headers: {
                    "Authorization": `Bearer ${responseBodyToken}`,
                    "Content-Type": 'application/json',
                }
            })

        expect(responseInvoice.status()).toBe(200)
        let orderResponse = await responseInvoice.json()

        const refundProcessData = {
            "refundType": refundType,
            "invoice_id": orderResponse.items[0]?.increment_id || "",
            "order_item_id": orderResponse.items[0]?.items[0]?.order_item_id || ""
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            refundProcessData
        }, null, 2))

        let orderNo = chkoutdynamicData.orderNumber
        let invoice_id = refundProcessData.invoice_id
        console.log("==> ************** Processing " + refundType + " for the order No is = " + orderNo + " **************")

        /*=========== refunding only shipping amount to do a partial refund ============*/
        const partialRefundResponse = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/invoice/${invoice_id}/refund`, {
            headers: {
                "Authorization": `Bearer ${responseBodyToken}`,
                "Content-Type": 'application/json',
            },
            data: {
                "items": [
                    {
                        "order_item_id": `${refundProcessData.order_item_id}`,
                        "qty": 1
                    }
                ],
                "notify": true,
                "arguments": {
                    "shipping_amount": `${chkoutdynamicData.storeCartTotalInfo.shippingPrice}`,
                    "adjustment_positive": 0,
                    "adjustment_negative": 0
                }
            }
        })
        expect(partialRefundResponse.status()).toBe(200)

        console.log("==> ***************** Standard Merchant Store Admin Successfully Partial Refunded Order " + orderNo + " : ✓ ")
    }

    async validateOrderDetails_MerchantAdminConnectStore(page, context, orderStatus, orderType) {
        console.log("Step Method :: validateOrderDetails_MerchantAdminConnectStore")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let responseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/admin/token?username=${context.config.merchantUser}&password=${context.config.merchantPass}`)

        let responseBodyToken = await responseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            responseBodyToken
        }, null, 2))

        let orderNo = chkoutdynamicData.orderNumber
        console.log("==> ************** Order No is = " + orderNo + " **************")

        let response = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/orders/?searchCriteria[filter_groups][0][filters][0][field]=increment_id&searchCriteria[filter_groups][0][filters][0][value]=${orderNo}&searchCriteria[filter_groups][0][filters][0][condition_type]=eq`,
            {
                headers: {
                    "Authorization": `Bearer ${responseBodyToken}`,
                    "Content-Type": 'application/json',
                }
            })

        expect(response.status()).toBe(200)
        let orderResponse = await response.json()

        /* ========================= Order data presented on Standard Merchant Admin Store  ============================= */
        let responseBody = orderResponse.items[0]
        let orderBilling = responseBody.billing_address
        let orderShipping = responseBody.extension_attributes.shipping_assignments[0].shipping.address
        let decisionIndex = responseBody.status_histories?.findIndex(decisionIndex => decisionIndex.comment && decisionIndex.comment.includes("NoFraud decision"))
        let matchDecision = responseBody.status_histories[decisionIndex]?.comment?.match(/NoFraud decision: ([A-Z]+)/)[1]
        let matchTransactionNO = responseBody.status_histories[decisionIndex]?.comment?.match(/transaction\/([a-z0-9-]+)/i)
        let cardIndex = responseBody.extension_attributes.payment_additional_info?.findIndex(cardIndex => cardIndex.key === "card_type")
        let gatewayIndex = responseBody.extension_attributes.payment_additional_info?.findIndex(gatewayIndex => gatewayIndex.key === "method_title")
        let memoIndex = responseBody.status_histories.findIndex(memoIndex => memoIndex.entity_name === "creditmemo")

        const merchantOrderInfo = {
            "customerOrderNo": responseBody.increment_id || "",
            "orderCurrencySymbol": responseBody.base_currency_code === "USD" ? "$" : responseBody.base_currency_code || "",
            "customerOrderStatus": responseBody.status || "",
            "totalOrderQty": responseBody.total_qty_ordered || "",
            "customerEmail": responseBody.customer_email || "",
            "customerPhoneNumber": (orderShipping.telephone)?.replace(/\D/g, "") || "",
            "order_id": responseBody.entity_id || "",
            "customerShipping": {
                "Name": `${orderShipping.firstname} ${orderShipping.lastname}` || "",
                "Address": orderShipping.street[0] || "",
                "City": orderShipping.city || "",
                "State": orderShipping.region || "",
                "Zip": orderShipping.postcode || "",
                "Country": orderShipping.country_id || "",
                "Apt": (orderShipping.street[1])?.replace('#', '') || "",
                "Company": orderShipping.company || "",
                "Email": orderShipping.email || "",
                "Phone": (orderShipping.telephone)?.replace(/\D/g, "") || "",
                "ShippingMethod": responseBody.shipping_description || "",
                "ShippingAmount": responseBody.base_shipping_amount || "",
            },
            "customerBilling": {
                "Name": `${orderBilling.firstname} ${orderBilling.lastname}` || "",
                "Address": orderBilling.street[0] || "",
                "City": orderBilling.city || "",
                "State": orderBilling.region || "",
                "Zip": orderBilling.postcode || "",
                "Country": orderBilling.country_id || "",
                "Apt": (orderBilling.street[1])?.replace('#', '') || "",
                "Company": orderBilling.company || "",
                "Email": orderBilling.email || "",
                "Phone": (orderBilling.telephone)?.replace(/\D/g, "") || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": matchDecision ? matchDecision : "",
                "paymentGateway": responseBody.extension_attributes.payment_additional_info[gatewayIndex]?.value || "",
                "paymentGateway_TranID": responseBody.payment.last_trans_id || "",
                "transactionNumber": matchTransactionNO ? matchTransactionNO[1] : "",
                "paymentCardLast4Digits": responseBody.payment.cc_last4 || "",
                "paymentCardType": responseBody.extension_attributes.payment_additional_info[cardIndex]?.value || "",
                "paymentMethod": responseBody.payment.method || "",
            },
            "customerOrderDetails": {
                "Product1": responseBody.items[0]?.name || "",
                "Price1": responseBody.items[0]?.base_price || "",
                "product1_tax1": responseBody.items[0]?.tax_amount || "",
                "product1_qty": responseBody.items[0]?.qty_ordered || "",
                "price1_incl_tax": responseBody.items[0]?.row_total_incl_tax || "",
                "subtotal": responseBody.subtotal || "",
                "subtotal_incl_tax": responseBody.subtotal_incl_tax || "",
                "order_tax_amount": responseBody.tax_amount || "",
                "orderTotal": responseBody.base_grand_total || "",
            },
            "refundedOrderDetails": {
                "orderTotal_refunded": responseBody.base_total_canceled|| "",//responseBody.base_total_refunded || "",
                "subtotal_refunded": responseBody.subtotal_refunded || "",
                "refundMessage": responseBody.status_histories[memoIndex]?.comment || "",
            }
        }
        const merchantStoreBE = responseBody
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            merchantOrderInfo,
            merchantStoreBE: responseBody
        }, null, 2))

        /* ========================= Validating Order Details Information ============================= */
        expect(merchantOrderInfo.customerOrderNo).toEqual(chkoutdynamicData.orderNumber)

        if(orderStatus === "pending_nofraud_review" && context.Environment === "PROD") {
            expect(merchantOrderInfo.customerOrderStatus).toBe("payment_review")
        } else if(orderStatus === "canceled"){
            if(chkoutdynamicData.paymentIntent === "Auth & Capture" && chkoutdynamicData.storePaymentGateway === "Credit Card (Authorize.Net CIM)"){
                if(chkoutdynamicData.userType === "std_suspicious_buyer"){
                    expect(merchantOrderInfo.customerOrderStatus).toBe("closed")
                }else{
                    expect(merchantOrderInfo.customerOrderStatus).toBe("fraud")
                }
            }
        }else{
            if(chkoutdynamicData.userType === "std_suspicious_buyer" || chkoutdynamicData.userType === "std_bad_buyer"){
                if(chkoutdynamicData.AutoCancel === "Enabled" && chkoutdynamicData.AutoRefund === "Disabled"){
                    if(orderStatus === "holded"){
                        expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
                    }else{
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
                        }else{
                            expect(merchantOrderInfo.customerOrderStatus).toBe("canceled")
                        }
                    }
                }
            }else{
                expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
            }
        }

        expect(merchantOrderInfo.orderCurrencySymbol).toEqual(chkoutdynamicData.storeCartTotalInfo.currency)
        expect(merchantOrderInfo.customerEmail.toLowerCase()).toEqual((chkoutdynamicData.email).toLowerCase())
        expect(merchantOrderInfo.customerPhoneNumber).toEqual(chkoutData[index].PhoneNumber)
        expect(merchantOrderInfo.customerShipping.ShippingMethod).toEqual(chkoutdynamicData.storeCartTotalInfo.shippingMethod)
        expect(merchantOrderInfo.customerShipping.ShippingAmount).toEqual(chkoutdynamicData.storeCartTotalInfo.shippingPrice)
        expect(merchantOrderInfo.customerOrderDetails.orderTotal).toEqual(chkoutdynamicData.storeCartTotalInfo.orderTotal)
        console.log("==> " + uType + " Order Information is validated successfully : ✓ ")

        /* ========================= Verify No Fraud Status & Payment Gateway Details ============================= */
        //expect(merchantOrderInfo.customerPaymentDetails.paymentGateway).toEqual(chkoutdynamicData.storePaymentGateway)
        if (uType === "std_good_buyer") {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("PASS")
        } else if (uType === "std_bad_buyer") {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("FAIL")
        } else if (uType === "std_suspicious_buyer") {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("REVIEW")
        }
        console.log("==> No Fraud Payment Status & Payment Gateway Information for " + uType + " are validated successfully : ✓ ")

        /* ========================= If order type refunded Verify refunded order Details ============================= */
        if (orderType === "refunded") {
            expect(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded).toEqual(chkoutdynamicData.storeCartTotalInfo.orderTotal)
            expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual("We refunded $" + parseFloat(chkoutdynamicData.storeCartTotalInfo.orderTotal).toFixed(2) + " offline.")
            console.log("==> Connect Store Admin successfully verified " + uType + " refunded order and order status is closed : ✓ ")
        } else if (orderType === "partially refunded") {
            let priceIncludingShipping = merchantOrderInfo.customerOrderDetails.price1_incl_tax + merchantOrderInfo.customerShipping.ShippingAmount
            expect(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded).toEqual(priceIncludingShipping)
            expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual("We refunded $" + parseFloat(priceIncludingShipping).toFixed(2) + " offline.")
            console.log("==> Connect Store Admin successfully verified " + uType + " refunded order and order status is closed : ✓ ")
        }

        /* ========================= If order type AutoRefunded Verify refunded order Details ============================= */

        if (orderStatus === "holded") {
            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud updated order status to On Hold due to a decision of review")
            if(chkoutdynamicData.paymentIntent === "Auth"){
                expect(merchantStoreBE.status_histories[2].comment).toContain("Authorized amount")
            }else{
                expect(merchantStoreBE.status_histories[2].comment).toContain("Captured amount")
            }
        }else if (orderStatus === "processing"){
            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud updated order status to Processing due to a decision of pass")
            if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                if(chkoutdynamicData.AutoCapture === "Enabled"){
                    if(uType === "std_good_buyer"){
                        expect(merchantStoreBE.status_histories[3].comment).toContain("Captured amount")
                    }else{
                        expect(merchantStoreBE.status_histories[4].comment).toContain("Captured amount")
                    }
                    expect(merchantStoreBE.status_histories[1].comment).toContain("NoFraud was unable to capture payment: Order has already been invoiced")
                }else{
                    if(uType === "std_good_buyer"){
                        expect(merchantStoreBE.status_histories[2].comment).toContain("Captured amount")
                    }else{
                        expect(merchantStoreBE.status_histories[3].comment).toContain("Captured amount")
                    }
                }
            }else if(chkoutdynamicData.paymentIntent === "Auth"){
                if(chkoutdynamicData.AutoCapture === "Enabled"){
                    expect(merchantStoreBE.status_histories[2].comment).toContain("Captured amount")
                    expect(merchantStoreBE.status_histories[1].comment).toContain("captured successfully by NoFraud")
                }else{
                    if(uType === "std_good_buyer"){
                        expect(merchantStoreBE.status_histories[2].comment).toContain("Authorized amount")
                    }else{
                        expect(merchantStoreBE.status_histories[3].comment).toContain("Authorized amount")
                    }
                }
            }
        }else if (orderStatus === "fraud") {
            if(chkoutdynamicData.AutoCancel === "Enabled"){
                if(chkoutdynamicData.AutoRefund === "Disabled"){
                    if(uType === "std_bad_buyer"){
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            if(chkoutdynamicData.storePaymentGateway === "Credit Card (Authorize.Net CIM)"){
                                expect(merchantStoreBE.status_histories[1].comment).toContain("We refunded")
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered a refund due to a fail decision.")
                                expect(merchantStoreBE.status_histories[2].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            }else{
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            }
                        }else{
                            expect(merchantStoreBE.status_histories[1].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered order cancellation due to fail decision.")
                        }
                    }else{
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            if(chkoutdynamicData.storePaymentGateway === "Credit Card (Authorize.Net CIM)"){
                                expect(merchantStoreBE.status_histories[1].comment).toContain("We refunded")
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered a refund due to a fail decision.")
                            }else{
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                                // expect(merchantStoreBE.status_histories[1].comment).toContain("Denied the payment")
                                // expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud attempted to cancel & refund/void the order but was unable to do so. A re-attempt will be made.")
                            }
                        }else{
                            expect(merchantStoreBE.status_histories[2].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            expect(merchantStoreBE.status_histories[1].comment).toContain("Canceled order")
                            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered order cancellation due to fail decision.")
                        }
                    }
                }
            }else if(chkoutdynamicData.AutoCancel === "Disabled"){
                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                    if(uType === "std_bad_buyer"){
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            expect(merchantStoreBE.status_histories[2].comment).toContain("Captured amount")
                        }else{
                            expect(merchantStoreBE.status_histories[2].comment).toContain("Authorized amount")
                        }
                    }else{
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            expect(merchantStoreBE.status_histories[3].comment).toContain("Captured amount")
                        }else{
                            expect(merchantStoreBE.status_histories[3].comment).toContain("Authorized amount")
                        }
                    }
            }
        }else if (orderStatus === "canceled") {
            if(chkoutdynamicData.AutoCancel === "Enabled"){
                if(chkoutdynamicData.AutoRefund === "Enabled"){
                    if(uType === "std_bad_buyer"){
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            if(chkoutdynamicData.storePaymentGateway === "Credit Card (Authorize.Net CIM)"){
                                expect(merchantStoreBE.status_histories[1].comment).toContain("We refunded")
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered a refund due to a fail decision.")
                                expect(merchantStoreBE.status_histories[2].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            }else{
                                expect(merchantStoreBE.status_histories[1].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud attempted to cancel & refund/void the order but was unable to do so. A re-attempt will be made.")
                            }
                        }else{
                            expect(merchantStoreBE.status_histories[1].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered order cancellation due to fail decision.")
                        }
                    }else{
                        if(chkoutdynamicData.paymentIntent === "Auth & Capture"){
                            if(chkoutdynamicData.storePaymentGateway === "Credit Card (Authorize.Net CIM)"){
                                expect(merchantStoreBE.status_histories[2].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                                expect(merchantStoreBE.status_histories[1].comment).toContain("We refunded")
                                expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered a refund due to a fail decision.")
                            }else{
                                expect(merchantStoreBE.status_histories[1].comment).toEqual("NoFraud updated order status to Suspected Fraud due to a decision of fail")
                                expect(merchantStoreBE.status_histories[0].comment).toContain("Denied the payment")
                            }
                        }else{
                            expect(merchantStoreBE.status_histories[1].comment).toContain("Canceled order")
                            expect(merchantStoreBE.status_histories[0].comment).toEqual("NoFraud triggered order cancellation due to fail decision.")
                        }
                    }
                }
            }
        }
    }

    async update_gateway_settings(page, context, PaymentMethod, PaymentIntent){
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        //Open configuration page
        await this.openConfigPage(page,context)
        //Open Payment method page from Sales tab
        await page.waitForTimeout(2000)
        await page.waitForSelector(merchantStoreAdminPage.config_SalesTab)
        await page.locator(merchantStoreAdminPage.config_SalesTab).click()
        await page.waitForTimeout(2000)
        await page.waitForSelector(merchantStoreAdminPage.paymentMethodsBtn_SalesTab)
        await page.locator(merchantStoreAdminPage.paymentMethodsBtn_SalesTab).click()
        await page.waitForTimeout(2000)
        //Open Payment configurations

        if(PaymentMethod === "Credit Card (Braintree)"){
            try{
                console.log("Payment methods are visibile!!!!")
                await page.locator(merchantStoreAdminPage.braintreeConfig).click()
            }catch(error){
                await expect(page.locator(merchantStoreAdminPage.additionalPaymentSolution)).toBeVisible()
                await page.locator(merchantStoreAdminPage.additionalPaymentSolution).click()
                await page.locator(merchantStoreAdminPage.braintreeConfig).click()
            }
            
            if(PaymentIntent === "Auth"){
                await page.selectOption(merchantStoreAdminPage.braintreePaymentIntentOptions, {label:'Authorize'})
            }else{
                await page.selectOption(merchantStoreAdminPage.braintreePaymentIntentOptions, {label:'Intent Sale'})
            }
        }else{
            try{
                await expect(page.locator(merchantStoreAdminPage.autnetConfig)).toHaveClass("open")
            }catch(error){
                await page.locator(merchantStoreAdminPage.autnetConfig).click()
                await expect(page.locator(merchantStoreAdminPage.authnetPaymentIntentOptions)).toBeVisible()
            }
            await page.waitForTimeout(2000)
            if(PaymentIntent === "Auth"){
                await page.selectOption(merchantStoreAdminPage.authnetPaymentIntentOptions, {label:'Authorize'})
            }else{
                await page.selectOption(merchantStoreAdminPage.authnetPaymentIntentOptions, {label:'Authorize and Capture'})
            }
        }
        await page.locator(merchantStoreAdminPage.save_config).click()
        await expect(page.locator(merchantStoreAdminPage.successMsg_config)).toBeVisible()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            paymentIntent: PaymentIntent
        }, null, 2))
        await page.waitForTimeout(2000)
    }

    async update_autocapture_settings(page,context, AutoCaptureStatus){
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await this.openNoFraudGeneralTab(page,context)

        if(AutoCaptureStatus === "Enabled"){
            await page.selectOption(merchantStoreAdminPage.autoCapture_dropdown, {label: "Yes"})
        }else{
            await page.selectOption(merchantStoreAdminPage.autoCapture_dropdown, {label: "No"})
        }
        await page.locator(merchantStoreAdminPage.save_config).click()
        await expect(page.locator(merchantStoreAdminPage.successMsg_config)).toBeVisible()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            AutoCapture: AutoCaptureStatus
        }, null, 2))
    }


}

module.exports = new connectStoreMerchant_methods()