const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const merchantStoreAdminPage = require("../../pageObjects/magento/magentoStoreAdminBE_Page")


class checkoutStoreMerchant_methods {

    async merchantStoreAdminProcess_refundingTransaction(page, context, refundType) {
        console.log("Step Method :: merchantStoreAdminProcess_refundingTransaction")
        //Login to merchant admin store
        await page.goto(context.config.merchantAdminUrl)
        await page.waitForSelector(merchantStoreAdminPage.userNameInput)
        await expect(page.locator(merchantStoreAdminPage.userNameInput)).toBeEmpty()
        await page.locator(merchantStoreAdminPage.userNameInput).fill(context.config.merchantUser)
        await page.waitForSelector(merchantStoreAdminPage.passwordInput)
        await page.locator(merchantStoreAdminPage.passwordInput).fill(context.config.merchantPass)
        await page.waitForSelector(merchantStoreAdminPage.signInBtn)
        await page.locator(merchantStoreAdminPage.signInBtn).click()
        await page.waitForTimeout(1000)
        //Search for Transaction
        try {
            // closing incoming message popUp random PopUp
            await page.locator('(//button[@class="action-close"])[1]').click()
        } catch (error) {
            console.log("Incoming Message popUp isn't displayed")
        }
        await page.waitForSelector(merchantStoreAdminPage.salesTabBtn)
        await page.locator(merchantStoreAdminPage.salesTabBtn).click()
        await page.waitForSelector(merchantStoreAdminPage.salesOrdersBtn)
        await page.locator(merchantStoreAdminPage.salesOrdersBtn).click()
        await page.waitForTimeout(1000)
        await page.waitForSelector(merchantStoreAdminPage.searchOrdersTab)
        const checkoutDynamic = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.locator(merchantStoreAdminPage.searchOrdersTab).fill(checkoutDynamic.orderNumber[0])
        await page.locator(merchantStoreAdminPage.orderSearchBtn).click()
        //Transaction page
        await page.waitForSelector(merchantStoreAdminPage.orderStatusViewBtn)
        await page.locator(merchantStoreAdminPage.orderStatusViewBtn).click()
        await page.waitForTimeout(1000)
        //CreditMemo page
        await page.waitForSelector(merchantStoreAdminPage.creditMemoBtn)
        await page.locator(merchantStoreAdminPage.creditMemoBtn).click()
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        checkoutDynamicData.refundType = refundType
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...checkoutDynamicData}, null, 2))
        if (refundType === "partial refund") {
            await page.waitForTimeout(1000)
            await page.waitForSelector(merchantStoreAdminPage.itemsToRefundQty_1st)
            await page.locator(merchantStoreAdminPage.itemsToRefundQty_1st).clear()
            await page.locator(merchantStoreAdminPage.itemsToRefundQty_1st).fill("0")
            await page.waitForSelector(merchantStoreAdminPage.itemsToReturnStock_1st)
            await page.locator(merchantStoreAdminPage.itemsToReturnStock_1st).click()
            await page.waitForSelector(merchantStoreAdminPage.updateRefundQtyBtn)
            await page.locator(merchantStoreAdminPage.updateRefundQtyBtn).click()
            await page.waitForTimeout(1000)

            //Process Partial Refund Transaction
            await page.waitForSelector(merchantStoreAdminPage.refundNoFraudBtn)
            await page.locator(merchantStoreAdminPage.refundNoFraudBtn).click()
            try {
                await page.waitForTimeout(1000)
                await page.waitForSelector(merchantStoreAdminPage.successMsgCreditMemo)
                await expect(page.locator(merchantStoreAdminPage.successMsgCreditMemo)).toBeVisible()

            } catch (error) {
                console.log("==> Still page is loading....... wait for a 5 sec more")
                await page.waitForTimeout(5000)
                await page.waitForSelector(merchantStoreAdminPage.successMsgCreditMemo)
                await expect(page.locator(merchantStoreAdminPage.successMsgCreditMemo)).toBeVisible()
            }
            await expect(page.locator(merchantStoreAdminPage.creditMemoOrderStatus)).toHaveText("Processing")

        } else {
            //Process Full Refund Transaction
            await page.waitForSelector(merchantStoreAdminPage.refundNoFraudBtn)
            await page.locator(merchantStoreAdminPage.refundNoFraudBtn).click()
            try {
                await page.waitForTimeout(1000)
                await page.waitForSelector(merchantStoreAdminPage.successMsgCreditMemo)
                await expect(page.locator(merchantStoreAdminPage.successMsgCreditMemo)).toBeVisible()

            } catch (error) {
                console.log("==> Still page is loading....... wait for a 5 sec more")
                await page.waitForTimeout(5000)
                await page.waitForSelector(merchantStoreAdminPage.successMsgCreditMemo)
                await expect(page.locator(merchantStoreAdminPage.successMsgCreditMemo)).toBeVisible()
            }
            await expect(page.locator(merchantStoreAdminPage.successMsgCreditMemo)).toBeVisible()
            await expect(page.locator(merchantStoreAdminPage.creditMemoOrderStatus)).toHaveText("Closed")
        }
    }

    async validateOrderDetails_MerchantAdminStore(page, context, orderStatus) {
        console.log("Step Method :: validateOrderDetails_MerchantAdminStore")
        console.log("==> Verifying order details are presented on Merchant Store BE Store")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let responseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/admin/token?username=${context.config.merchantUser}&password=${context.config.merchantPass}`)

        let responseBodyToken = await responseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            responseBodyToken
        }, null, 2))

        console.log("==> ************** Order No is = " + checkoutDynamicData['orderNumber'][0] + " **************")
        let response = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/orders/?searchCriteria[filter_groups][0][filters][0][field]=increment_id&searchCriteria[filter_groups][0][filters][0][value]=${checkoutDynamicData['orderNumber'][0]}&searchCriteria[filter_groups][0][filters][0][condition_type]=eq`, {
            headers: {
                "Authorization": `Bearer ${responseBodyToken}`,
                "Content-Type": 'application/json',
            }
        })
        expect(response.status()).toBe(200)
        let orderResponse = await response.json()
        let responseBody = orderResponse.items[0]

        /* ========================= Order data presented on Merchant Admin BE  ============================= */
        let index = chkoutData.findIndex(item => item.UserType === checkoutDynamicData.userType)
        let orderBilling = responseBody.billing_address
        let orderShipping = responseBody?.extension_attributes?.shipping_assignments[0]?.shipping.address
        let statusIndex = responseBody?.status_histories.findIndex(statusIndex => statusIndex.comment.includes("screening"))
        let matchCheckout = responseBody?.status_histories[statusIndex]?.comment.match(/^(.*?)</)
        let matchDecision = responseBody?.status_histories[statusIndex]?.comment.match(/decision=(\w+)/)
        let matchTransactionNO = responseBody.status_histories[statusIndex]?.comment.match(/id=([a-z0-9-]+)/i)
        let matchGateway = responseBody.status_histories[statusIndex]?.comment.match(/gateway=(\w+)/)
        let matchLast4 = responseBody?.status_histories[statusIndex]?.comment.match(/last4=(\d+)/)
        let matchTransactionID = responseBody?.status_histories[statusIndex]?.comment.match(/transaction=([^\s]+)/)
        let matchOrderNotes = responseBody?.status_histories[statusIndex]?.comment.match(/notes:<\/b>\s*(.*)/)
        let invoiceIndex = responseBody?.status_histories.findIndex(invoiceIndex => invoiceIndex.entity_name === "invoice")

        const merchantOrderInfo = {
            "customerOrderNo": responseBody.increment_id || "",
            "order_id": responseBody.entity_id || "",
            "orderCurrencySymbol": responseBody.base_currency_code === "USD" ? "$" : responseBody.base_currency_code || "",
            "customerOrderStatus": responseBody.status || "",
            "customerEmail": responseBody.customer_email || "",
            "customerPhoneNumber": (orderShipping.telephone)?.replace(/\D/g, "") || "",
            "customerShipping": {
                "Name": `${orderShipping.firstname} ${orderShipping.lastname}` || "",
                "Address": orderShipping.street[0] || "",
                "City": orderShipping.city || "",
                "State": orderShipping.region || "",
                "StateCode": orderShipping.region === "New York" ? "NY" : orderShipping.region || "",
                "Zip": orderShipping.postcode || "",
                "Country": orderShipping.country_id === "US" ? "United States" : orderShipping.country_id || "",
                "CountryCode": orderShipping.country_id || "",
                "Apt": (orderShipping.street[1])?.replace('#', '') || "",
                "Company": orderShipping.company || "",
                "Email": orderShipping.email || "",
                "Phone": (orderShipping.telephone)?.replace(/\D/g, "") || "",
                "ShippingMethod": responseBody.shipping_description || "",
                "ShippingAmount": responseBody?.shipping_amount,
            },
            "customerBilling": {
                "Name": `${orderBilling.firstname} ${orderBilling.lastname}` || "",
                "Address": orderBilling.street[0] || "",
                "City": orderBilling.city || "",
                "State": orderBilling.region || "",
                "StateCode": orderBilling.region === "New York" ? "NY" : orderShipping.region || "",
                "Zip": orderBilling.postcode || "",
                "Country": orderBilling.country_id === "US" ? "United States" : orderShipping.country_id || "",
                "CountryCode": orderBilling.country_id || "",
                "Apt": (orderBilling.street[1])?.replace('#', '') || "",
                "Company": orderBilling.company || "",
                "Email": orderBilling.email || "",
                "Phone": (orderBilling.telephone)?.replace(/\D/g, "") || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": matchDecision ? matchDecision[1] : "",
                "paymentGateway": matchGateway ? matchGateway[1] : "",
                "paymentGateway_TranID": matchTransactionID ? matchTransactionID[1] : "",
                "transactionNumber": matchTransactionNO ? matchTransactionNO[1] : "",
                "paymentMethodInfo": responseBody.payment.additional_information[0].toLowerCase() === "nofraud" || matchCheckout[1].toLowerCase() === "nofraud checkout" ? "NoFraud Checkout" : "",
                "paymentCardLast4Digits": matchLast4 ? matchLast4[1] : "",
                "paymentInvoiceInfo": responseBody.status_histories[invoiceIndex]?.comment || "",
            },
            "customerOrderDetails": {
                "Product1": responseBody.items[0].name || "",
                "Price1": Number(parseFloat(responseBody.items[0].base_price).toFixed(2)) || "",
                "product1_tax1": Number(parseFloat(responseBody.items[0].tax_amount).toFixed(2)) || "",
                "product1_qty": Number(responseBody.items[0].qty_ordered) || "",
                "price1_incl_tax": Number(parseFloat(responseBody.items[0].row_total_incl_tax).toFixed(2)) || "",

                "Product2": responseBody.items[1].name || "",
                "Price2": Number(parseFloat(responseBody.items[1].base_price).toFixed(2)) || "",
                "product2_tax2": Number(parseFloat(responseBody.items[1].tax_amount).toFixed(2)) || "",
                "product2_qty": Number(responseBody.items[1].qty_ordered) || "",
                "price2_incl_tax": Number(parseFloat(responseBody.items[1].row_total_incl_tax).toFixed(2)) || "",

                "subtotal": Number(parseFloat(responseBody.subtotal).toFixed(2)) || "",
                "subtotal_incl_tax": Number(parseFloat(responseBody.subtotal_incl_tax).toFixed(2)) || "",
                "order_tax_amount": Number(parseFloat(responseBody.tax_amount).toFixed(2)) || "",
                "orderTotal": Number(parseFloat(responseBody.base_grand_total).toFixed(2)) || "",
                "orderQty": Number(responseBody.total_qty_ordered) || "",
                "storeDiscount": ""
            },
            "nf_checkout_settings": {
                "coupon_code": responseBody.discount_description || "",
                "coupon_discountAmount": Number(parseFloat(responseBody.discount_amount).toFixed(2)) || "",
                "order_notes": matchOrderNotes ? matchOrderNotes[1] : "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            merchantOrderInfo,
            merchantStoreBE: responseBody
        }, null, 2))

        /* ========================= Validating Order & Account Information ============================= */
        expect(merchantOrderInfo.customerOrderNo).toEqual(checkoutDynamicData['orderNumber'][0])
        if(checkoutDynamicData?.createCartResponce?.settings?.manualCapture?.isEnabled === true && orderStatus !== "pending_payment") {
            expect(merchantOrderInfo.customerOrderStatus).toBe("pending_payment")
        } else {
            expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
        }
        expect(merchantOrderInfo.customerEmail).toEqual((checkoutDynamicData.email).toLowerCase())
        console.log("==> " + uType + " Order & Account Information are validated successfully : ✓ ")

        /* ========================= Validating Address Information ============================= */
        expect(merchantOrderInfo.customerBilling.Email).toEqual((checkoutDynamicData.email).toLowerCase())
        expect(merchantOrderInfo.customerShipping.Email).toEqual((checkoutDynamicData.email).toLowerCase())
        expect(merchantOrderInfo.customerShipping.Name).toEqual(checkoutDynamicData.name)
        expect(merchantOrderInfo.customerShipping.Address).toEqual(chkoutData[index].Address)
        try {
            expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City)
        } catch (error) {
            expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City === "Brooklyn" ? "Kings County" : chkoutData[index].City)
        }
        expect(merchantOrderInfo.customerShipping.State).toEqual(chkoutData[index].State)
        expect(merchantOrderInfo.customerShipping.Country).toEqual(chkoutData[index].Country)


        if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
            /*verifying smarty 9 digit zip on store backend*/
            const merchantStore_displayed_9digitZip = (merchantOrderInfo.customerShipping.Zip).split("-")[0]
            const zipcode_length = (merchantOrderInfo.customerShipping.Zip).length
            expect(merchantStore_displayed_9digitZip).toEqual(chkoutData[index].Zip)
            expect(zipcode_length).toEqual(10)
        } else {
            expect(merchantOrderInfo.customerShipping.Zip).toEqual(chkoutData[index].Zip)
        }

        if (uType !== "logged_in_good_buyer" || context.Environment === "PROD") {
            expect(merchantOrderInfo.customerShipping.Company).toEqual(chkoutData[index].Company)
            expect(merchantOrderInfo.customerShipping.Apt).toEqual(chkoutData[index].Apt)
        }

        if (checkoutDynamicData.email.substring(0, 6) !== "review" && uType !== "logged_in_good_buyer" &&
            uType !== "returning_guest_good_buyer_update" || context.Environment === "PROD") {

            expect(merchantOrderInfo.customerBilling.Name).toEqual(checkoutDynamicData.name)
            expect(merchantOrderInfo.customerBilling.Address).toEqual(chkoutData[index].Address)
            try {
                expect(merchantOrderInfo.customerBilling.City).toEqual(chkoutData[index].City)
            } catch (error) {
                expect(merchantOrderInfo.customerBilling.City).toEqual(chkoutData[index].City === "Brooklyn" ? "Kings County" : chkoutData[index].City)
            }
            expect(merchantOrderInfo.customerBilling.State).toEqual(chkoutData[index].State)
            expect(merchantOrderInfo.customerBilling.Country).toEqual(chkoutData[index].Country)
            expect(merchantOrderInfo.customerBilling.Apt).toEqual(chkoutData[index].Apt)

            if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
                /*verifying smarty 9 digit zip on store backend*/
                const merchantStore_displayed_9digitZip = (merchantOrderInfo.customerBilling.Zip).split("-")[0]
                const zipcode_length = (merchantOrderInfo.customerBilling.Zip).length
                expect(merchantStore_displayed_9digitZip).toEqual(chkoutData[index].Zip)
                if (uType !== "paypal_guest_good_buyer") {
                    // expect(zipcode_length).toEqual(10) /* smarty zip validation for billing address is turned off */
                }
            } else {
                expect(merchantOrderInfo.customerBilling.Zip).toEqual(chkoutData[index].Zip)
            }
        }

        if (checkoutDynamicData.createCartResponce?.settings?.contactPhone?.isEnabled === true ||
            checkoutDynamicData.createCartResponce?.settings?.plugins?.newsletter?.consent?.hasSms === true) {
            expect(merchantOrderInfo.customerPhoneNumber).toEqual(chkoutData[index].PhoneNumber)
            expect(merchantOrderInfo.customerShipping.Phone).toEqual(chkoutData[index].PhoneNumber)
            expect(merchantOrderInfo.customerBilling.Phone).toEqual(chkoutData[index].PhoneNumber)
        }
        console.log("==> " + uType + " Transaction Address Information are validated successfully : ✓ ")

        /* ========================= Validating Payment & Shipping Method ============================= */
        expect(merchantOrderInfo.orderCurrencySymbol).toEqual(checkoutDynamicData.checkoutIframeAmount.currency)
        expect((merchantOrderInfo.customerShipping.ShippingMethod).replace(" -", "")).toEqual(checkoutDynamicData.shippingMethod)
        expect(merchantOrderInfo.customerShipping.ShippingAmount).toEqual(checkoutDynamicData.checkoutIframeAmount.shipping)
        console.log("==> " + uType + " Payment & Shipping Method Information are validated successfully : ✓ ")

        /* ========================= Verify Items Order Total Details ============================= */
        console.log("==> ======================= Verify Items Order Total Details =============================")
        expect(merchantOrderInfo.customerOrderDetails.Product1).toEqual((checkoutDynamicData.itemname1))
        expect(merchantOrderInfo.customerOrderDetails.Product2).toEqual((checkoutDynamicData.itemname2))
        expect(merchantOrderInfo.customerOrderDetails.Price1).toEqual(Number(parseFloat((checkoutDynamicData.price1).replace("$", "")).toFixed(2)))
        expect(merchantOrderInfo.customerOrderDetails.Price2).toEqual(Number(parseFloat((checkoutDynamicData.price2).replace("$", "")).toFixed(2)))
        expect(merchantOrderInfo.customerOrderDetails.orderTotal).toEqual(Number(parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2)))

        /* ========================= Validating Enabled Checkout Settings ============================= */
        if (checkoutDynamicData?.couponApplied === true) {
            expect(merchantOrderInfo.nf_checkout_settings.coupon_code).toEqual(checkoutDynamicData.couponCode)
            console.log("==> " + uType + " order placing with discount Coupon validated successfully : ✓ ")
        }

        if (checkoutDynamicData?.orderNotesApplied === true) {
            expect(merchantOrderInfo.nf_checkout_settings.order_notes).toEqual(checkoutDynamicData.orderNotes)
            console.log("==> " + uType + " order placing order notes Information validated successfully : ✓ ")
        }

        expect(merchantOrderInfo.customerPaymentDetails.paymentMethodInfo).toEqual("NoFraud Checkout")
        if (uType === "new_guest_suspicious_buyer") {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("review")
        } else {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
        }
        console.log("==> " + uType + " Ordered Items & OrderTotal Details Information are validated successfully : ✓ ")
        console.log("==> *******__________Correct order details are presented on Merchant Store Admin BE ____________********")
    }

    async validateRefundedOrderDetails_MerchantStore(page, context, orderStatus) {
        console.log("Step Method :: validateRefundedOrderDetails_MerchantStore")
        console.log("==> *******__________Verifying refunded order details on Merchant Admin Store____________********")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let responseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/admin/token?username=${context.config.merchantUser}&password=${context.config.merchantPass}`)
        let responseBodyToken = await responseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            responseBodyToken
        }, null, 2))
        let orderNo = chkoutdynamicData['orderNumber'][0]
        console.log("************** Refunded Order No is = " + orderNo + " **************")
        let response = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/orders/?searchCriteria[filter_groups][0][filters][0][field]=increment_id&searchCriteria[filter_groups][0][filters][0][value]=${orderNo}&searchCriteria[filter_groups][0][filters][0][condition_type]=eq`, {
            headers: {
                "Authorization": `Bearer ${responseBodyToken}`,
                "Content-Type": 'application/json',
            }
        })
        expect(response.status()).toBe(200)
        let orderResponse = await response.json()
        let refundResponseBody = orderResponse.items[0]
        const nf_refundedAmount = refundResponseBody?.total_refunded || 0
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            refundResponseBody,
            nf_refundedAmount
        }, null, 2))

        /* ========================= Order data presented on Merchant Admin BE  ============================= */
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        let orderData = chkoutdynamicData?.merchantOrderInfo
        let orderBilling = refundResponseBody?.billing_address
        let orderShipping = refundResponseBody?.extension_attributes?.shipping_assignments[0]?.shipping.address
        let statusIndex = refundResponseBody?.status_histories.findIndex(statusIndex => statusIndex.comment.includes("screening"))
        let matchCheckout = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/^(.*?)</)
        let matchDecision = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/decision=(\w+)/)
        let matchTransactionNO = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/id=([a-z0-9-]+)/i)
        let matchGateway = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/gateway=(\w+)/)
        let matchLast4 = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/last4=(\d+)/)
        let matchTransactionID = refundResponseBody?.status_histories[statusIndex]?.comment?.match(/transaction=(\d+)/)
        let invoiceIndex = refundResponseBody?.status_histories?.findIndex(invoiceIndex => invoiceIndex.entity_name === "invoice")
        let creditMemoIndex = refundResponseBody?.status_histories?.findIndex(creditMemoIndex => creditMemoIndex.entity_name === "creditmemo")

        const refundedOrderInfo = {
            "customerOrderNo": refundResponseBody.increment_id || "",
            "orderCurrencySymbol": refundResponseBody.base_currency_code === "USD" ? "$" : responseBody.base_currency_code || "",
            "refundedOrderStatus": refundResponseBody.status || "",
            "customerEmail": refundResponseBody.customer_email || "",
            "customerPhoneNumber": (orderShipping?.telephone)?.replace(/\D/g, "") || "",
            "refunds": {
                "refundAmount": refundResponseBody?.total_refunded || 0,
                "subtotalRefundedAmount": refundResponseBody?.subtotal_refunded || 0,
                "taxRefunded": refundResponseBody?.tax_refunded || "",
                "orderShipping_refunded": refundResponseBody?.base_shipping_refunded || 0,

                "product1_total_refunded": refundResponseBody.items[0]?.amount_refunded || 0,
                "product1_qty_refunded": refundResponseBody.items[0]?.qty_refunded || 0,
                "product1_name_refunded": refundResponseBody.items[0]?.name || "",
                "product2_total_refunded": refundResponseBody.items[1]?.amount_refunded || 0,
                "product2_qty_refunded": refundResponseBody.items[1]?.qty_refunded || 0,
                "product2_name_refunded": refundResponseBody.items[1]?.name || "",
                "creditMemo": refundResponseBody?.status_histories[creditMemoIndex]?.comment || 0,
            },
            "customerShipping": {
                "Name": `${orderShipping.firstname} ${orderShipping.lastname}` || "",
                "Address": orderShipping.street[0] || "",
                "City": orderShipping.city || "",
                "State": orderShipping.region || "",
                "StateCode": orderShipping.region === "New York" ? "NY" : orderShipping.region || "",
                "Zip": orderShipping.postcode || "",
                "Country": orderShipping.country_id === "US" ? "United States" : orderShipping.country_id || "",
                "CountryCode": orderShipping.country_id || "",
                "Apt": (orderShipping.street[1])?.replace('#', '') || "",
                "Company": orderShipping.company || "",
                "Email": orderShipping.email || "",
                "Phone": (orderShipping.telephone)?.replace(/\D/g, "") || "",
                "ShippingMethod": refundResponseBody?.shipping_description || "",
                "ShippingAmount": refundResponseBody?.base_shipping_amount || "",
            },
            "customerBilling": {
                "Name": `${orderBilling.firstname} ${orderBilling.lastname}` || "",
                "Address": orderBilling.street[0] || "",
                "City": orderBilling.city || "",
                "State": orderBilling.region || "",
                "StateCode": orderBilling.region === "New York" ? "NY" : orderShipping.region || "",
                "Zip": orderBilling.postcode || "",
                "Country": orderBilling.country_id === "US" ? "United States" : orderShipping.country_id || "",
                "CountryCode": orderBilling.country_id || "",
                "Apt": (orderBilling.street[1])?.replace('#', '') || "",
                "Company": orderBilling.company || "",
                "Email": orderBilling.email || "",
                "Phone": (orderBilling?.telephone)?.replace(/\D/g, "") || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": matchDecision ? matchDecision[1] : "",
                "paymentGateway": matchGateway ? matchGateway[1] : "",
                "paymentGateway_TranID": matchTransactionID ? matchTransactionID[1] : "",
                "transactionNumber": matchTransactionNO ? matchTransactionNO[1] : "",
                "paymentMethodInfo": refundResponseBody?.payment?.additional_information[0]?.toLowerCase() === "nofraud" || matchCheckout[1]?.toLowerCase() === "nofraud checkout" ? "NoFraud Checkout" : "",
                "paymentCardLast4Digits": matchLast4 ? matchLast4[1] : "",
                "paymentInvoiceInfo": refundResponseBody?.status_histories[invoiceIndex]?.comment || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            refundedOrderInfo,
            refundResponseBody
        }, null, 2))

        /* ========================= Verify Refunded Order Total Details ============================= */
        expect(refundedOrderInfo.refundedOrderStatus).toBe(orderStatus)
        expect(refundedOrderInfo.customerOrderNo).toEqual(orderData.customerOrderNo)
        expect(refundedOrderInfo.orderCurrencySymbol).toEqual(orderData.orderCurrencySymbol)

        if (chkoutdynamicData.refundType === "partial refund") {
            let refundedOrderAmount
            if (refundedOrderInfo.refunds.product1_qty_refunded === 1) {
                expect(refundedOrderInfo.refunds.product2_total_refunded).toEqual(0)
                expect(refundedOrderInfo.refunds.product2_qty_refunded).toEqual(0)
                expect(refundedOrderInfo.refunds.orderShipping_refunded).toEqual(orderData.customerShipping.ShippingAmount)

                if (refundedOrderInfo.refunds.product1_name_refunded === orderData.customerOrderDetails.Product1) {
                    expect(refundedOrderInfo.refunds.subtotalRefundedAmount).toEqual(orderData.customerOrderDetails.Price1)
                    refundedOrderAmount = orderData.customerOrderDetails.price1_incl_tax + orderData.customerShipping.ShippingAmount
                    expect(refundedOrderInfo.refunds.refundAmount).toEqual(refundedOrderAmount)

                } else if (refundedOrderInfo.refunds.product1_name_refunded === orderData.customerOrderDetails.Product2) {
                    expect(refundedOrderInfo.refunds.subtotalRefundedAmount).toEqual(orderData.customerOrderDetails.Price2)
                    refundedOrderAmount = orderData.customerOrderDetails.price2_incl_tax + orderData.customerShipping.ShippingAmount
                    expect(refundedOrderInfo.refunds.refundAmount).toEqual(refundedOrderAmount)
                }

            } else if (refundedOrderInfo.refunds.product2_qty_refunded === 1) {
                expect(refundedOrderInfo.refunds.product1_total_refunded).toEqual(0)
                expect(refundedOrderInfo.refunds.product1_qty_refunded).toEqual(0)
                expect(refundedOrderInfo.refunds.orderShipping_refunded).toEqual(orderData.customerShipping.ShippingAmount)

                if (refundedOrderInfo.refunds.product2_name_refunded === orderData.customerOrderDetails.Product1) {
                    expect(refundedOrderInfo.refunds.subtotalRefundedAmount).toEqual(orderData.customerOrderDetails.Price1)
                    refundedOrderAmount = orderData.customerOrderDetails.price1_incl_tax + orderData.customerShipping.ShippingAmount
                    expect(refundedOrderInfo.refunds.refundAmount).toEqual(refundedOrderAmount)

                } else if (refundedOrderInfo.refunds.product2_name_refunded === orderData.customerOrderDetails.Product2) {
                    expect(refundedOrderInfo.refunds.subtotalRefundedAmount).toEqual(orderData.customerOrderDetails.Price2)
                    refundedOrderAmount = orderData.customerOrderDetails.price2_incl_tax + orderData.customerShipping.ShippingAmount
                    expect(refundedOrderInfo.refunds.refundAmount).toEqual(refundedOrderAmount)
                }

            }
            expect(refundedOrderInfo.refunds.creditMemo).toEqual("We refunded $" + parseFloat(refundedOrderAmount).toFixed(2) + " offline.")

        } else if (chkoutdynamicData.refundType === "full refund") {
            expect(refundedOrderInfo.refunds.refundAmount).toEqual(orderData.customerOrderDetails.orderTotal)
            expect(refundedOrderInfo.refunds.subtotalRefundedAmount).toEqual(orderData.customerOrderDetails.subtotal)
            expect(refundedOrderInfo.refunds.orderShipping_refunded).toEqual(orderData.customerShipping.ShippingAmount)
            expect(refundedOrderInfo.refunds.product1_total_refunded).toEqual(orderData.customerOrderDetails.Price1)
            expect(refundedOrderInfo.refunds.product1_qty_refunded).toEqual(orderData.customerOrderDetails.product1_qty)

            if (orderData.customerOrderDetails.orderQty >= 2) {
                expect(refundedOrderInfo.refunds.product2_total_refunded).toEqual(orderData.customerOrderDetails.Price2)
                expect(refundedOrderInfo.refunds.product2_qty_refunded).toEqual(orderData.customerOrderDetails.product2_qty)
            }

            expect(refundedOrderInfo.refunds.creditMemo).toEqual("We refunded $" + parseFloat(orderData.customerOrderDetails.orderTotal).toFixed(2) + " offline.")
        }

        /* ========================= Verify Refunded Order Shipping Details ============================= */
        expect(refundedOrderInfo.customerShipping.Name).toEqual(orderData.customerShipping.Name)
        expect(refundedOrderInfo.customerShipping.Address).toEqual(orderData.customerShipping.Address)
        expect(refundedOrderInfo.customerShipping.City).toEqual(orderData.customerShipping.City)
        expect(refundedOrderInfo.customerShipping.State).toEqual(orderData.customerShipping.State)
        expect(refundedOrderInfo.customerShipping.Country).toEqual(orderData.customerShipping.Country)
        expect(refundedOrderInfo.customerShipping.Apt).toEqual(orderData.customerShipping.Apt)
        expect(refundedOrderInfo.customerShipping.Company).toEqual(orderData.customerShipping.Company)
        expect(refundedOrderInfo.customerShipping.Email).toEqual(orderData.customerShipping.Email)
        expect(refundedOrderInfo.customerShipping.Phone).toEqual(orderData.customerShipping.Phone)


        /* ========================= Verify Refunded Order Billing Details ============================= */
        expect(refundedOrderInfo.customerBilling.Name).toEqual(orderData.customerBilling.Name)
        expect(refundedOrderInfo.customerBilling.Address).toEqual(orderData.customerBilling.Address)
        expect(refundedOrderInfo.customerBilling.City).toEqual(orderData.customerBilling.City)
        expect(refundedOrderInfo.customerBilling.State).toEqual(orderData.customerBilling.State)
        expect(refundedOrderInfo.customerBilling.Country).toEqual(orderData.customerBilling.Country)
        expect(refundedOrderInfo.customerBilling.Apt).toEqual(orderData.customerBilling.Apt)
        expect(refundedOrderInfo.customerBilling.Email).toEqual(orderData.customerBilling.Email)
        expect(refundedOrderInfo.customerBilling.Phone).toEqual(orderData.customerBilling.Phone)

        /* ========================= Verify Refunded Order payment details ============================= */
        expect(refundedOrderInfo.customerPaymentDetails.paymentMethodInfo).toEqual("NoFraud Checkout")

        if (uType === "new_guest_suspicious_buyer") {
            expect(refundedOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("review")
        } else {
            expect(refundedOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
        }

        console.log("==> *******__________ Refunded Order details are verified Successfully on Merchant Admin Store____________********")
    }
}

module.exports = new checkoutStoreMerchant_methods()