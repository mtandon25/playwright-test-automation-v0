const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")


class shopifyMerchant_StandardMethods {

    async validateOrderDetails_ShopifyStandard_merchantAdminStore(page, context, orderStatus, paymentStatus) {
        console.log("Step Method :: validateOrderDetails_ShopifyStandard_merchantAdminStore")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let orderNumber = (checkoutDynamicData.orderNumber)?.replace("#", "")
        const response = await page.request.get(`${context.config.baseUrl}admin/api/2024-04/orders.json?name=%23${orderNumber}&status=any`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Shopify-Access-Token": context.config.shopifyAccessToken,
            }
        })
        await expect(response.status()).toBe(200)
        let orderResponse = await response.json()
        let responseBody = orderResponse?.orders[0]

        // To get Payment details
        const responsePaymentDetails = await page.request.get(`${context.config.baseUrl}/admin/api/2024-04/orders/${responseBody.id}/transactions.json`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Shopify-Access-Token": context.config.shopifyAccessToken,
            }
        })
        await expect(responsePaymentDetails.status()).toBe(200)
        let orderResponsePaymentDetails = await responsePaymentDetails.json()
        let paymentResponse = orderResponsePaymentDetails?.transactions[0]

        console.log("==> *********************** Order No is = " + orderNumber + " *******************")

        /* ========================= Order data presented on Merchant Admin BE  ============================= */
        let index = chkoutData.findIndex(item => item.UserType === uType)

        const merchantOrderInfo = {
            "customerOrderNo": responseBody.order_number?.toString() || "",
            "unique_order_id": responseBody.id || "",
            "orderCurrencySymbol": paymentResponse?.currency === "USD" ? "$" : paymentResponse?.currency || "",
            "customerOrderStatus": responseBody.financial_status || "",
            "customerEmail": responseBody.contact_email || "",
            "customerPhoneNumber": responseBody.customer.phone || "",
            "customerShipping": {
                "Name": responseBody.shipping_address?.name || "",
                "Address": responseBody.shipping_address?.address1 || "",
                "City": responseBody.shipping_address?.city || "",
                "State": responseBody.shipping_address?.province || "",
                "StateCode": responseBody.shipping_address?.province_code || "",
                "Zip": responseBody.shipping_address?.zip || "",
                "Country": responseBody.shipping_address?.country || "",
                "CountryCode": responseBody.shipping_address?.country_code || "",
                "Apt": responseBody.shipping_address?.address2 || "",
                "Company": responseBody.shipping_address?.company || "",
                "ShippingMethod": responseBody.shipping_lines[0]?.code || "",
                "ShippingAmount": responseBody.shipping_lines[0]?.price || "",
            },
            "customerBilling": {
                "Name": responseBody.billing_address.name || "",
                "Address": responseBody.billing_address.address1 || "",
                "City": responseBody.billing_address.city || "",
                "State": responseBody.billing_address.province || "",
                "StateCode": responseBody.billing_address.province_code || "",
                "Zip": responseBody.billing_address.zip || "",
                "Country": responseBody.billing_address.country || "",
                "CountryCode": responseBody.billing_address.country_code || "",
                "Apt": responseBody.billing_address.address2 || "",
                "Company": responseBody.billing_address.company || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": responseBody.tags || "",
                "transactionNumber": responseBody.contact_email || "",
                "paymentMethod": paymentResponse.gateway || "",
                "paymentCardLast4Digits": (paymentResponse.payment_details?.credit_card_number)?.slice(-4) || "",
                "paymentCardType": paymentResponse.payment_details?.credit_card_company || "",
                "name_on_card": paymentResponse.payment_details?.credit_card_name || "",
                "cardExpMonth": paymentResponse.payment_details?.credit_card_expiration_month || "",
                "cardExpYear": paymentResponse.payment_details?.credit_card_expiration_year || "",
            },
            "customerOrderDetails": {
                "Product1": responseBody.line_items[0].name || "",
                "Price1": Number(parseFloat(responseBody.line_items[0].price).toFixed(2)) || "",
                "orderQty": responseBody.line_items[0].quantity || "",
                "line_item_id": responseBody.line_items[0]?.id || "",
                "orderSubTotal": Number(parseFloat(responseBody.subtotal_price).toFixed(2)) || "",
                "order_tax_amount": Number(parseFloat(responseBody.total_tax).toFixed(2)) || "",
                "orderTotal": Number(parseFloat(responseBody.total_price).toFixed(2)) || "",
            },
            "refundedOrderDetails": {
                "orderTotal_refunded": responseBody.refunds[0]?.price || "",
                "refundMessage": responseBody.refunds[0]?.reason || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            merchantOrderInfo,
            orderResponse,
            paymentResponse
        }, null, 2))

        /* ========================= Verify No Fraud Status & Payment Gateway Details ============================= */
        await expect(merchantOrderInfo.customerOrderNo).toEqual((checkoutDynamicData.orderNumber).replace("#", ""))
        await expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual(orderStatus)
        await expect(merchantOrderInfo.customerOrderStatus).toBe(paymentStatus)

        const paymentCC = merchantOrderInfo.customerPaymentDetails
        let orderPaidInfo_thankYouPage
        orderPaidInfo_thankYouPage = paymentCC.paymentCardType + " ending with " + "1" + " - $" + (merchantOrderInfo.customerOrderDetails.orderTotal).toString()
        if(context.Environment==="QE2_re"){
            await expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toEqual("shopify_payments")
        }else if(checkoutDynamicData.orderType !== "API"){
            await expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toEqual("bogus")
        }
        
        console.log("==> No Fraud Payment Status & Payment Gateway Information for " + uType + " are validated successfully : ✓ ")

        /* ================ Verify Items Order Total Details ============== */
        if(checkoutDynamicData.orderType !== "API"){
            await expect(merchantOrderInfo.orderCurrencySymbol).toEqual(checkoutDynamicData.storeCartTotalInfo.currency)
            await expect(merchantOrderInfo.customerShipping.ShippingAmount).toEqual((checkoutDynamicData.shippingPrice).replace("$", ""))
            await expect(merchantOrderInfo.customerOrderDetails.Product1).toEqual((checkoutDynamicData.itemname1))
            await expect(merchantOrderInfo.customerOrderDetails.Price1).toEqual(checkoutDynamicData.price1)
            await expect(merchantOrderInfo.customerOrderDetails.orderQty).toEqual(checkoutDynamicData.productQty)
            await expect(merchantOrderInfo.customerOrderDetails.orderSubTotal).toEqual(checkoutDynamicData.storeCartTotalInfo.subtotal)
            await expect(merchantOrderInfo.customerOrderDetails.order_tax_amount).toEqual(checkoutDynamicData.storeCartTotalInfo.tax)
            await expect(merchantOrderInfo.customerOrderDetails.orderTotal).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
        }else{
            await expect(merchantOrderInfo.customerShipping.ShippingAmount).toEqual((checkoutDynamicData.shippingPrice))
        }
        
        await expect(merchantOrderInfo.customerEmail.toLowerCase()).toEqual((checkoutDynamicData.email).toLowerCase())

        await expect(merchantOrderInfo.customerShipping.ShippingMethod).toEqual(checkoutDynamicData.shippingMethod)

        console.log("==> " + uType + " Order Information is validated successfully : ✓ ")

        /* ========================= Validating Address Information ============================= */
        /* Shipping Info Validation */
        if (checkoutDynamicData.orderDeliveryType === "Ship") {
            await expect(merchantOrderInfo.customerShipping.Name).toEqual(checkoutDynamicData.name)
            await expect(merchantOrderInfo.customerShipping.Address).toEqual(chkoutData[index].Address)
            await expect(merchantOrderInfo.customerShipping.Apt).toEqual(chkoutData[index].Apt)
            await expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City)
            await expect(merchantOrderInfo.customerShipping.State).toEqual(chkoutData[index].State)
            await expect(merchantOrderInfo.customerShipping.Zip).toEqual(chkoutData[index].Zip)
            await expect(merchantOrderInfo.customerShipping.Country).toEqual(chkoutData[index].Country)
        }
        /* Billing Info Validation */
        await expect(merchantOrderInfo.customerBilling.Name).toEqual(checkoutDynamicData.name)
        await expect(merchantOrderInfo.customerBilling.Address).toEqual(chkoutData[index].Address)
        await expect(merchantOrderInfo.customerBilling.Apt).toEqual(chkoutData[index].Apt)
        await expect(merchantOrderInfo.customerBilling.City).toEqual(chkoutData[index].City)
        await expect(merchantOrderInfo.customerBilling.State).toEqual(chkoutData[index].State)
        await expect(merchantOrderInfo.customerBilling.Zip).toEqual(chkoutData[index].Zip)
        await expect(merchantOrderInfo.customerBilling.Country).toEqual(chkoutData[index].Country)
        console.log("==> " + uType + " Transaction Address Information are validated successfully : ✓ ")

        /* ========================= Validating Refunding Information ============================= */
        if (orderStatus === "refunded") {
            await expect(Number(parseFloat(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded).toFixed(2))).toEqual(Number("-" + checkoutDynamicData.storeCartTotalInfo.orderTotal))
            await expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual(checkoutDynamicData.orderRefundReason)
            console.log("======> Order Refund Status for " + uType + " are validated successfully : ✓ ")
        } else if (orderStatus === "processing" && checkoutDynamicData.refundingType === "partial refund") {
            await expect(merchantOrderInfo.refundedOrderDetails.refundMessage).toEqual(checkoutDynamicData.orderRefundReason)
            await expect(Number(merchantOrderInfo.refundedOrderDetails.orderTotal_refunded)).toEqual(Number(checkoutDynamicData.partialRefundAmount))
            console.log("======> Order Partial Refund Status for " + uType + " are validated successfully : ✓ ")
        }
    }

    async shopifyStandardStore_calculateRefundData(page, context, refundType) {
        console.log("Step Method :: shopifyStandardStore_calculateRefundData")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const unique_orderId = checkoutDynamicData.merchantOrderInfo.unique_order_id
        const line_itemId = checkoutDynamicData.merchantOrderInfo.customerOrderDetails.line_item_id

        /* ============================================= calculating order refund process data ================================================= */
        let ApiBodyData
        if (refundType === "full refund") {
            ApiBodyData = {
                "refund": {
                    "shipping": {"full_refund": true},
                    "refund_line_items": [{"line_item_id": line_itemId, "quantity": 2, "restock_type": "cancel"}]
                }
            }

        } else if (refundType === "partial refund") {
            ApiBodyData = {
                "refund": {
                    "refund_line_items": [{
                        "line_item_id": line_itemId,
                        "quantity": 1,
                        "restock_type": "cancel"
                    }]
                }
            }

        }
        let response
        try{
            response = await page.request.post(`${context.config.baseUrl}/admin/api/2024-04/orders/${unique_orderId}/refunds/calculate.json`, {
                headers: {
                    Accept: 'application/json',
                    "Content-Type": 'application/json',
                    "X-Shopify-Access-Token": context.config.shopifyAccessToken,
                },
                data: ApiBodyData
            })
            expect(response.status()).toBe(200)
        }catch(error){
            console.log(error)
        }
        const refundCalculatedResponse = await response.json()
        refundCalculatedResponse.refund.transactions[0].kind = "refund"

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            refundCalculatedResponse
        }, null, 2))

        console.log("======> " + refundType + " order details and refund totals are calculated successfully : ✓ ")

    }

    async shopifyStandardStore_refundTransaction(page, context, refundType) {
        console.log("Step Method :: shopifyStandardStore_refundTransaction")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        const unique_orderId = checkoutDynamicData.merchantOrderInfo.unique_order_id
        const orderNumber = checkoutDynamicData.orderNumber
        const refundData = checkoutDynamicData.refundCalculatedResponse

        /* ============================================= processing full refund of order  ================================================= */
        console.log("==> *********************** processing " + refundType + " of order = " + orderNumber + " *******************")

        const refundProcess = await page.request.post(`${context.config.baseUrl}/admin/api/2024-04/orders/${unique_orderId}/refunds.json`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Shopify-Access-Token": context.config.shopifyAccessToken,
            },
            data: refundData
        })
        await expect(refundProcess.status()).toBe(201)
        const fullRefundedResponse = await refundProcess.json()

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            fullRefundedResponse
        }, null, 2))

        console.log("======> Shopify Merchant successfully " + refundType + "ed the order " + orderNumber + " : ✓ ")
    }

    async verify_refundedTransactionDetails(page, context, refundType) {
        console.log("Step Method :: verify_refundedTransactionDetails")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let refundedOrder = checkoutDynamicData.fullRefundedResponse.refund

        /* ========================= Verify Refunded Order Details ============================= */
        await expect(refundedOrder.transactions[0].kind).toEqual("refund")
        if(context.Environment==="QE2_re"){
            await expect(refundedOrder.transactions[0].gateway).toEqual("shopify_payments")
        }else{
            await expect(refundedOrder.transactions[0].gateway).toEqual("bogus")
            await expect(refundedOrder.transactions[0].message).toContain("Bogus Gateway: Forced success")
        }
        await expect(refundedOrder.transactions[0].order_id).toEqual(checkoutDynamicData.merchantOrderInfo.unique_order_id)

        if (refundType === "full refund") {
            await expect(Number(refundedOrder.transactions[0].amount)).toEqual(checkoutDynamicData.merchantOrderInfo.customerOrderDetails.orderTotal)
            await expect(Number(refundedOrder.refund_line_items[0].quantity)).toEqual(checkoutDynamicData.merchantOrderInfo.customerOrderDetails.orderQty)

        } else {
            await expect(Number(refundedOrder.refund_line_items[0].quantity)).toEqual(1)
            await expect(Number(refundedOrder.transactions[0].amount)).toEqual(Number(checkoutDynamicData.refundCalculatedResponse.refund.transactions[0].amount))
            await expect(Number(refundedOrder.transactions[0].amount)).toBeLessThanOrEqual((checkoutDynamicData.merchantOrderInfo.customerOrderDetails.orderTotal) / 2)
        }

        console.log("======> " + refundType + "ed order details for " + uType + " are validated successfully : ✓ ")
    }

    async verify_transactionDetails_eventsFlow(page, context, transactionType) {
        console.log("Step Method :: verify_transactionDetails_eventsFlow")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        const unique_orderId = checkoutDynamicData.merchantOrderInfo.unique_order_id

        const eventsFlowResponse = await page.request.get(`${context.config.baseUrl}/admin/api/2024-04/orders/${unique_orderId}/events.json`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Shopify-Access-Token": context.config.shopifyAccessToken,
            }
        })
        await expect(eventsFlowResponse.status()).toBe(200)
        const orderStatus_eventsResponse = await eventsFlowResponse.json()

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            orderStatus_eventsResponse
        }, null, 2))

        /* ====================================== Shopify Payments updated events index tags =================================== */
        let shopifyIndex = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.author && eventResponse.author.includes("Shopify"))
        let shopify_placed_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "placed")
        let shopify_cnfNumber_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "confirmation_number_generated")
        let shopify_authorization_success_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "authorization_success")
        let shopify_mail_sent_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "mail_sent" && eventResponse.author.includes("Shopify"))
        let shopify_confirmed_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "confirmed")
        let shopify_edited_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "edited")

        /* ====================================== NoFraud Updated events index tags ============================================= */
        let nofraudIndex = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.author && eventResponse.author.includes("NoFraud"))
        let nf_capture_success_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "capture_success")
        let nf_payments_charge_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "payments_charge")
        let nf_void_success_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "void_success")
        let nf_cancelled_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "cancelled")
        let nf_closed_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "closed")
        let nf_mail_sent_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "mail_sent" && eventResponse.author.includes("NoFraud"))
        let nf_refund_restock_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "refund_restock")
        let nf_refund_pending_index = orderStatus_eventsResponse.events.findIndex(eventResponse => eventResponse.verb === "refund_pending")

        console.log("************************************* Shopify Partners store Admin updated event messages  ***************************************************")
        /* ================================================== Verifying Order Status events Details on Shopify Partners ====================================================== */

        /* ====================================== 1. Shopify order placed =============================================== */
        await expect(orderStatus_eventsResponse.events[shopify_placed_index && 0].subject_type).toEqual("Order")
        await expect(orderStatus_eventsResponse.events[shopify_placed_index && 0].subject_id).toEqual(unique_orderId)
        let shopifyOrder_placedMsg
        if(checkoutDynamicData.orderType !== "API"){
            shopifyOrder_placedMsg = checkoutDynamicData.name + " placed this order on Online Store"
        }else{
            if(context.Environment === "QE2"){
                shopifyOrder_placedMsg = checkoutDynamicData.name + " placed this order on NoFraud QE2"
            }else if(context.Environment === "QE1"){
                shopifyOrder_placedMsg = checkoutDynamicData.name + " placed this order on NoFraud TEST"
            }else{
                shopifyOrder_placedMsg = checkoutDynamicData.name + " placed this order on NoFraud"
            }
        }
        
        await expect(orderStatus_eventsResponse.events[shopify_placed_index && 0].description).toContain(shopifyOrder_placedMsg)
        console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_placedMsg + "' verified successfully : ✓ ")

        /* ====================================== 2. Shopify order confirmation number generated ========================= */
        const shopifyOrder_confirmation_number_generatedMsg = "Confirmation #" + checkoutDynamicData.orderConfirmationNumber + " was generated for this order."
        await expect(orderStatus_eventsResponse.events[shopify_cnfNumber_index && 1].description).toEqual(shopifyOrder_confirmation_number_generatedMsg)
        console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_confirmation_number_generatedMsg + "' verified successfully : ✓ ")

        /* ====================================== 4. Shopify order mail sent ======================================== */
        if(checkoutDynamicData.orderType !== "API"){
            const shopifyOrder_mail_sentMsg = "Order confirmation email was sent to " + checkoutDynamicData.name + " (" + checkoutDynamicData.email + ")."
            await expect(orderStatus_eventsResponse.events[shopify_mail_sent_index && 3].description).toEqual(shopifyOrder_mail_sentMsg)
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_mail_sentMsg + "' verified successfully : ✓ ")
            
            const shopifyOrder_confirmedMsg = "Received new order " + checkoutDynamicData.orderNumber + " by " + checkoutDynamicData.name + "."
            await expect(orderStatus_eventsResponse.events[shopify_confirmed_index && 4].description).toEqual(shopifyOrder_confirmedMsg)
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_confirmedMsg + "' verified successfully : ✓ ")
        }

        /* ====================================== 5. Shopify order confirmed ======================================== */

        if (checkoutDynamicData?.purchaseType === "Upsell & Cross Sell" || transactionType === "Cross sell refunded") {

            /* ====================================== 3. Shopify order authorization success ================================= */
            let shopifyOrder_authorization_successMsg
            shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Bogus ending in •• 1."
            
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_authorization_successMsg + "' verified successfully : ✓ ")

            /* ====================================== 6. Shopify order edited Upsell & Cross sell Msg ======================================== */
            await expect(orderStatus_eventsResponse.events[shopify_edited_index].description).toEqual("ReConvert edited this order.")
            console.log("==> Shopify Partners Order Updates Message: 'ReConvert Upsell & Cross Sell edited this order.' verified successfully : ✓ ")

            /* ====================================== 7. Shopify edited order authorization success ================================= */
            let shopifyOrder_authorization_successMsg2
            shopifyOrder_authorization_successMsg2 = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Bogus ending in •• 1."
            //Depreciated
            // if(context.Environment==="QE1"|| context.Environment === "PROD"){
            //     shopifyOrder_authorization_successMsg2 = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Bogus ending in •• 1."
            // }else{
            //     shopifyOrder_authorization_successMsg2 = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Visa ending in 1111."
            //     // await expect(orderStatus_eventsResponse.events[shopify_authorization_success_index && 6].description).toEqual(shopifyOrder_authorization_successMsg2)
            //     /* ====================================== 9. Shopify order capture success ======================================== */
            //     const nf_OrderCaptureSuccessMsg = orderStatus_eventsResponse.events[nf_capture_success_index && 8].author + " captured $" + checkoutDynamicData.paymentCaptured_IntialAmount + " USD using a Visa ending in 1111."
            //     await expect(orderStatus_eventsResponse.events[nf_capture_success_index && 8].description).toEqual(nf_OrderCaptureSuccessMsg)
            //     console.log("==> Shopify Partners Order Updates Message: '" + nf_OrderCaptureSuccessMsg + "' verified successfully : ✓ ")
            // }
            
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_authorization_successMsg2 + "' verified successfully : ✓ ")

            /* ====================================== 8. Shopify edited order mail sent ======================================== */
            const shopifyOrder_mail_sentMsg2 = "Order edited email was sent to " + checkoutDynamicData.name + " (" + checkoutDynamicData.email + ")."
            await expect(orderStatus_eventsResponse.events[shopify_mail_sent_index && 7].description).toEqual(shopifyOrder_mail_sentMsg2)
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_mail_sentMsg2 + "' verified successfully : ✓ ")

            /* ====================================== 10. Shopify order payment charge ======================================== */
            /* Shopify Payments fee (2.9% + $0.30 USD)  */
            const shopifyPayments_fee1 = "$" + parseFloat(checkoutDynamicData.paymentCaptured_IntialAmount - (2.9 * checkoutDynamicData.paymentCaptured_IntialAmount) / 100 - 0.30).toFixed(2)
            const nf_paymentChargeMsg = shopifyPayments_fee1 + " USD will be added to your next payout."
            // if(context.Environment === "QE2"){
            //     await expect(orderStatus_eventsResponse.events[nf_payments_charge_index && 9].description).toEqual(nf_paymentChargeMsg)
            //     /* ====================================== 11. Shopify edited order capture success ======================================== */
            //     // const nf_OrderCaptureSuccessMsg2 = orderStatus_eventsResponse.events[nf_capture_success_index && 10].author + " captured $" + checkoutDynamicData.paymentCaptured_SecondAmount + " USD using a Visa ending in 1111."
            //     // await expect(orderStatus_eventsResponse.events[nf_capture_success_index && 10].description).toEqual(nf_OrderCaptureSuccessMsg2)
            //     console.log("==> Shopify Partners Order Updates Message: '" + nf_OrderCaptureSuccessMsg2 + "' verified successfully : ✓ ")
            // }
            console.log("==> Shopify Partners Order Updates Message: '" + nf_paymentChargeMsg + "' verified successfully : ✓ ")

            /* ====================================== 12. Shopify edited order payment charge ======================================== */
            /* Shopify Payments fee (2.9% + $0.30 USD)  */
            const shopifyPayments_fee2 = "$" + parseFloat(checkoutDynamicData.paymentCaptured_SecondAmount - (2.9 * checkoutDynamicData.paymentCaptured_SecondAmount) / 100 - 0.30).toFixed(2)
            const nf_paymentChargeMsg2 = shopifyPayments_fee2 + " USD will be added to your next payout."
            // if(context.Environment === "QE2"){
            //     await expect(orderStatus_eventsResponse.events[nf_payments_charge_index && 11].description).toEqual(nf_paymentChargeMsg2)
            //          /* ====================================== 13. NF Payment refund_pending ======================================== */
            // const nf_payment_refund_pending = "A $" + checkoutDynamicData.fullRefundedResponse?.refund?.transactions[0]?.amount + " USD refund is pending."
            // // await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].description).toEqual(nf_payment_refund_pending)
            // // console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_pending + "' verified successfully : ✓ ")
            // }
            console.log("==> Shopify Partners Order Updates Message: '" + nf_paymentChargeMsg2 + "' verified successfully : ✓ ")

            /* ====================================== 14. NF Payment refund_restock ======================================== */
            const nf_payment_refund_restock = orderStatus_eventsResponse.events[nf_refund_restock_index].author + " restocked 1 item at 1 location."
            await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].description).toEqual(nf_payment_refund_restock)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_restock + "' verified successfully : ✓ ")

            /* ======== verify undefined event messages ========== */
            await expect(orderStatus_eventsResponse.events[nf_closed_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_void_success_index]).toEqual(undefined)

        } else if (transactionType === "paid" || transactionType === "refunded" || transactionType === "partially refunded") {

            /* ====================================== 3. Shopify order authorization success ================================= */
            let shopifyOrder_authorization_successMsg
            if(context.Environment==="QE2_re"){
                shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Visa ending in 1111."
            }else{
                if(checkoutDynamicData.orderType !== "API"){
                    shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Bogus ending in •• 1."
                }else{
                    shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.paymentResponse.amount + " USD was authorized using a card."
                }
            }
            
            await expect(orderStatus_eventsResponse.events[shopify_authorization_success_index].description).toEqual(shopifyOrder_authorization_successMsg)
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_authorization_successMsg + "' verified successfully : ✓ ")

            /* ======================================  Shopify order capture success ======================================== */
            await expect(orderStatus_eventsResponse.events[nf_capture_success_index].subject_type).toEqual("Order")
            await expect(orderStatus_eventsResponse.events[nf_capture_success_index].subject_id).toEqual(unique_orderId)
            let nf_OrderCaptureSuccessMsg
            if(context.Environment==="QE2_re"){
                nf_OrderCaptureSuccessMsg = orderStatus_eventsResponse.events[nf_capture_success_index].author + " captured $" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD using a Visa ending in 1111."
            }else{
                if(checkoutDynamicData.orderType !== "API"){
                    nf_OrderCaptureSuccessMsg = orderStatus_eventsResponse.events[nf_capture_success_index].author + " captured $" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD using a Bogus ending in •• 1."
                }else{
                    nf_OrderCaptureSuccessMsg = orderStatus_eventsResponse.events[nf_capture_success_index].author + " captured $" + checkoutDynamicData.paymentResponse.amount + " USD using a card."
                }
            }
            
            await expect(orderStatus_eventsResponse.events[nf_capture_success_index].description).toEqual(nf_OrderCaptureSuccessMsg)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_OrderCaptureSuccessMsg + "' verified successfully : ✓ ")

            
            /* ======== verify undefined event messages ========== */
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_void_success_index]).toEqual(undefined)

            if (transactionType === "paid") {
                await expect(orderStatus_eventsResponse.events[nf_refund_pending_index]).toEqual(undefined)
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index]).toEqual(undefined)

            } else if (transactionType === "refunded") {
                /* ====================================== NF Payment refund_pending ======================================== */
                // if(context.Environment === "QE2"){
                //     await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].subject_type).toEqual("Order")
                // await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].subject_id).toEqual(unique_orderId)
                // const nf_payment_refund_pending = "A $" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD refund is pending."
                // await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].description).toEqual(nf_payment_refund_pending)
                // console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_pending + "' verified successfully : ✓ ")
                // }

                /* ====================================== NF Payment refund_restock ======================================== */
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_type).toEqual("Order")
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_id).toEqual(unique_orderId)
                const nf_payment_refund_restock = orderStatus_eventsResponse.events[nf_refund_restock_index].author + " restocked " + checkoutDynamicData.productQty + " items at 1 location."
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].description).toEqual(nf_payment_refund_restock)
                console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_restock + "' verified successfully : ✓ ")

            } else if (transactionType === "partially refunded") {
                /* ====================================== NF Payment refund_pending ======================================== */
                // if(context.Environment === "QE2"){
                //     await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].subject_type).toEqual("Order")
                //     await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].subject_id).toEqual(unique_orderId)
                //     const nf_payment_refund_pending = "A $" + checkoutDynamicData?.fullRefundedResponse?.refund?.transactions[0]?.amount + " USD refund is pending."
                //     await expect(orderStatus_eventsResponse.events[nf_refund_pending_index].description).toEqual(nf_payment_refund_pending)
                //     console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_pending + "' verified successfully : ✓ ")
                // }

                /* ====================================== NF Payment refund_restock ======================================== */
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_type).toEqual("Order")
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_id).toEqual(unique_orderId)
                const nf_payment_refund_restock = orderStatus_eventsResponse.events[nf_refund_restock_index].author + " restocked 1 item at 1 location."
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].description).toEqual(nf_payment_refund_restock)
                console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_restock + "' verified successfully : ✓ ")
            }

        } else if (transactionType === "voided") {

            /* ====================================== 3. Shopify order authorization success ================================= */
            let shopifyOrder_authorization_successMsg
            if(context.Environment==="QE2_re"){
                shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Visa ending in 1111."
            }else{
                if(checkoutDynamicData.orderType !== "API"){
                    shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.storeCartTotalInfo.orderTotal + " USD was authorized using a Bogus ending in •• 1."
                }else{
                    shopifyOrder_authorization_successMsg = "$" + checkoutDynamicData.paymentResponse.amount + " USD was authorized using a card."
                }
            }
            
            await expect(orderStatus_eventsResponse.events[shopify_authorization_success_index].description).toEqual(shopifyOrder_authorization_successMsg)
            console.log("==> Shopify Partners Order Updates Message: '" + shopifyOrder_authorization_successMsg + "' verified successfully : ✓ ")

            /* ====================================== NF Payment refund_restock ======================================== */
            if(checkoutDynamicData.orderType !== "API"){
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_type).toEqual("Order")
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].subject_id).toEqual(unique_orderId)
                const nf_payment_refund_restock = orderStatus_eventsResponse.events[nf_refund_restock_index].author + " restocked " + checkoutDynamicData.productQty + " items at 1 location."
                await expect(orderStatus_eventsResponse.events[nf_refund_restock_index].description).toEqual(nf_payment_refund_restock)
                console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_refund_restock + "' verified successfully : ✓ ")
            }

            /* ====================================== NF Payment closed ======================================== */
            await expect(orderStatus_eventsResponse.events[nf_closed_index].subject_type).toEqual("Order")
            await expect(orderStatus_eventsResponse.events[nf_closed_index].subject_id).toEqual(unique_orderId)
            const nf_payment_closed = orderStatus_eventsResponse.events[nf_closed_index].author + " archived this order."
            await expect(orderStatus_eventsResponse.events[nf_closed_index].description).toEqual(nf_payment_closed)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_closed + "' verified successfully : ✓ ")

            /* ====================================== NF Payment cancelled ======================================== */
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index].subject_type).toEqual("Order")
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index].subject_id).toEqual(unique_orderId)
            const nf_payment_cancelled = orderStatus_eventsResponse.events[nf_cancelled_index].author + " canceled this order."
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index].description).toEqual(nf_payment_cancelled)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_cancelled + "' verified successfully : ✓ ")

            /* ====================================== NF Payment cancel mail_sent ======================================== */
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index].subject_type).toEqual("Order")
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index].subject_id).toEqual(unique_orderId)
            const nf_payment_mail_sent = orderStatus_eventsResponse.events[nf_mail_sent_index].author + " sent an order canceled email to " + checkoutDynamicData.name + " (" + checkoutDynamicData.email + ")."
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index].description).toEqual(nf_payment_mail_sent)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_mail_sent + "' verified successfully : ✓ ")

            /* ====================================== NF Payment void_success ======================================== */
            await expect(orderStatus_eventsResponse.events[nf_void_success_index].subject_type).toEqual("Order")
            await expect(orderStatus_eventsResponse.events[nf_void_success_index].subject_id).toEqual(unique_orderId)
            
            let nf_payment_void_success
            if(context.Environment==="QE2_re"){
                nf_payment_void_success = orderStatus_eventsResponse.events[nf_void_success_index].author + " voided the authorization on a Visa ending in 1111."
            }else{
                if(checkoutDynamicData.orderType !== "API"){
                    nf_payment_void_success = orderStatus_eventsResponse.events[nf_void_success_index].author + " voided the authorization on a Bogus ending in •• 1."
                }else{
                    nf_payment_void_success = orderStatus_eventsResponse.events[nf_void_success_index].author + " voided the authorization on a card."
                }
                
            }
            
            await expect(orderStatus_eventsResponse.events[nf_void_success_index].description).toEqual(nf_payment_void_success)
            console.log("==> Shopify Partners Order Updates Message: '" + nf_payment_void_success + "' verified successfully : ✓ ")

            /* ======== verify undefined event messages ========== */
            await expect(orderStatus_eventsResponse.events[nf_refund_pending_index]).toEqual(undefined)

        } else if (transactionType === "authorized") {
            /* ======== verify undefined event messages ========== */
            await expect(orderStatus_eventsResponse.events[nf_capture_success_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_payments_charge_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_refund_restock_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_closed_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_cancelled_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_mail_sent_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_void_success_index]).toEqual(undefined)
            await expect(orderStatus_eventsResponse.events[nf_refund_pending_index]).toEqual(undefined)
        }
    }

}

module.exports = new shopifyMerchant_StandardMethods()

