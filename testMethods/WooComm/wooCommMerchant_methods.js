const {expect} = require('@playwright/test');
const wooCommStorePage = require('../../pageObjects/woocomm/woocommStore_page')
const woocommStoreAdminPage = require("../../pageObjects/woocomm/woocommStoreAdmin_page")
const fs = require('fs');
const chkoutData = require("../../testData/chkoutData.json");


class wooCommMerchant_methods {

    async validateOrderDetails_WooComm_merchantAdminStore(page, context, orderStatus, checkoutSettings) {
        console.log("Step Method :: validateOrderDetails_WooComm_merchantAdminStore")
        console.log("==> Verifying order details are presented on Woo Comm Merchant Store BE Store")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType;
        let orderNo = checkoutDynamicData['orderNumber'][0];
        console.log("==> ************** Order No is = " + orderNo + " **************");
        let response = await page.request.get(`${context.config.baseUrl}/wp-json/wc/v3/orders/${orderNo}`, {
            headers: {
                "Authorization": 'Basic ' + Buffer.from(context.config.consumer_key + ':' + context.config.consumer_secret).toString('base64'),
                "Content-Type": 'application/json',
            }
        });
        expect(response.status()).toBe(200);
        let responseBody = await response.json();

        /* ========================= Order data presented on Merchant Admin BE  ============================= */
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let tranGatewayIdIndex = responseBody.meta_data.findIndex(tranGatewayIdIndex => tranGatewayIdIndex.key === "_nofraud_gt_transaction_id");
        let tranGatewayIndex = responseBody.meta_data.findIndex(tranGatewayIndex => tranGatewayIndex.key === "_nofraud_order_gateway");
        let tranCardIndex = responseBody.meta_data.findIndex(tranCardIndex => tranCardIndex.key === "_nofraud_card_order_details");
        let tranStatusIndex = responseBody.meta_data.findIndex(tranStatusIndex => tranStatusIndex.key === "_nofraud_checkout_status");
        let tranIdIndex = responseBody.meta_data.findIndex(tranIdIndex => tranIdIndex.key === "_nofraud_transaction_id");


        const merchantOrderInfo = {
            "customerOrderNo": responseBody.id || "",
            "orderCurrencySymbol": responseBody.currency === "USD" ? "$" : responseBody.currency || "",
            "customerOrderStatus": responseBody.status || "",
            "customerEmail": responseBody.billing.email || "",
            "customerPhoneNumber": responseBody.billing.phone?.replace(/\D/g, '') || "",
            "customerShipping": {
                "Name": `${responseBody.shipping.first_name} ${responseBody.shipping.last_name}` || "",
                "Address": responseBody.shipping.address_1 || "",
                "City": responseBody.shipping.city || "",
                "State": responseBody.shipping.state === "NY" ? "New York" : responseBody.shipping.state || "",
                "StateCode": responseBody.shipping.state || "",
                "Zip": responseBody.shipping.postcode || "",
                "Country": responseBody.shipping.country === "US" ? "United States" : responseBody.shipping.country || "",
                "CountryCode": responseBody.shipping.country || "",
                "Apt": (responseBody.shipping.address_2)?.replace('#', '') || "",
                "Company": responseBody.shipping.company || "",
                "Email": responseBody.shipping.email || "",
                "Phone": responseBody.shipping.phone?.replace(/\D/g, '') || "",
                "ShippingMethod": responseBody.shipping_lines[0].method_title || "",
                "ShippingAmount": Number(responseBody.shipping_lines[0].total) || "",
            },
            "customerBilling": {
                "Name": `${responseBody.billing.first_name} ${responseBody.billing.last_name}` || "",
                "Address": responseBody.billing.address_1 || "",
                "City": responseBody.billing.city || "",
                "State": responseBody.billing.state === "NY" ? "New York" : responseBody.shipping.state || "",
                "StateCode": responseBody.billing.state || "",
                "Zip": responseBody.billing.postcode || "",
                "Country": responseBody.billing.country === "US" ? "United States" : responseBody.billing.country || "",
                "CountryCode": responseBody.billing.country || "",
                "Apt": (responseBody.billing.address_2)?.replace('#', '') || "",
                "Company": responseBody.billing.company || "",
                "Email": responseBody.billing.email || "",
                "Phone": responseBody.billing.phone?.replace(/\D/g, '') || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": responseBody.meta_data[tranStatusIndex]?.value || "",
                "paymentGateway": responseBody.meta_data[tranGatewayIndex]?.value || "",
                "paymentGateway_TranID": responseBody.meta_data[tranGatewayIdIndex]?.value || "",
                "transactionNumber": responseBody.meta_data[tranIdIndex]?.value || "",
                "paymentMethodInfo": responseBody.payment_method?.toLowerCase() === "nofraud checkout" || responseBody.payment_method?.toLowerCase() === "nofraud" ? "NoFraud Checkout" : "",
                "paymentCardLast4Digits": responseBody.meta_data[tranCardIndex]?.value || "",
            },
            "customerOrderDetails": {
                "Product1": responseBody.line_items[0].name || "",
                "Price1": Number(parseFloat(responseBody.line_items[0]?.subtotal).toFixed(2)) || "",
                "product1_tax1": Number(parseFloat(responseBody.line_items[0]?.total_tax).toFixed(2)) || "",
                "product1_qty": responseBody.line_items[0].quantity || "",
                "price1_incl_tax": Number(parseFloat(responseBody.line_items[0]?.price).toFixed(2)) || "",

                "Product2": responseBody.line_items[1]?.name || "",
                "Price2": Number(parseFloat(responseBody.line_items[1]?.subtotal).toFixed(2)) || "",
                "product2_tax2": Number(parseFloat(responseBody.line_items[1]?.total_tax).toFixed(2)) || "",
                "product2_qty": responseBody.line_items[1]?.quantity || "",
                "price2_incl_tax": Number(parseFloat(responseBody.line_items[1]?.price).toFixed(2)) || "",

                "subtotal": Number(parseFloat(responseBody.subtotal).toFixed(2)) || "",
                "subtotal_incl_tax": Number(parseFloat(responseBody.subtotal_incl_tax).toFixed(2)) || "",
                "order_tax_amount": Number(parseFloat(responseBody.total_tax).toFixed(2)) || "",
                "orderTotal": Number(parseFloat(responseBody.total).toFixed(2)) || "",
                "orderQty": responseBody.line_items[0].quantity + responseBody.line_items[1]?.quantity || "",
                "storeDiscount": ""
            },
            "nf_checkout_settings": {
                "coupon_code": responseBody.coupon_lines[0]?.code || "",
                "coupon_discountAmount": Number(parseFloat(responseBody.discount_total).toFixed(2)) || "",
                "order_notes": responseBody?.customer_note || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            merchantOrderInfo,
            merchantStoreBE: responseBody
        }, null, 2))

        /* ========================= Validating Order & Account Information ============================= */
        expect(merchantOrderInfo.customerOrderNo).toEqual(Number(checkoutDynamicData['orderNumber'][0]));
        expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus);
        expect(merchantOrderInfo.customerBilling.Email).toEqual((checkoutDynamicData.email).toLowerCase());

        console.log("==> " + uType + " Order & Account Information are validated successfully : ✓ ");

        /* ========================= Validating Address Information ============================= */

        expect(merchantOrderInfo.customerShipping.Name).toEqual(checkoutDynamicData.name);
        expect(merchantOrderInfo.customerShipping.Address).toEqual(chkoutData[index].Address);
        expect(merchantOrderInfo.customerShipping.Apt).toEqual(chkoutData[index].Apt);
        expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City);
        expect(merchantOrderInfo.customerShipping.StateCode).toEqual(chkoutData[index].StateCode);
        expect(merchantOrderInfo.customerShipping.Country).toEqual(chkoutData[index].Country);

        if (checkoutDynamicData.createCartResponce.settings?.zipPlus4?.isEnabled === true) {
            /*verifying smarty 9 digit zip on store backend*/
            const merchantStore_displayed_9digitZip = (merchantOrderInfo.customerShipping.Zip).split("-")[0];
            const zipcode_length = (merchantOrderInfo.customerShipping.Zip).length
            expect(merchantStore_displayed_9digitZip).toEqual(chkoutData[index].Zip);
            expect(zipcode_length).toEqual(10);
            console.log("==> smarty 9 digit zip is validated successfully : ✓ ")
        } else {
            expect(merchantOrderInfo.customerShipping.Zip).toEqual(chkoutData[index].Zip);
        }

        if (checkoutDynamicData.email.substring(0, 6) !== "review" &&
            uType !== "logged_in_good_buyer" &&
            uType !== "returning_guest_good_buyer_update" &&
            uType !== "demo_scenario4_buyer" && uType !== "demo_scenario6_buyer") {
            expect(merchantOrderInfo.customerBilling.Name).toEqual(checkoutDynamicData.name);
            // expect(merchantOrderInfo.customerBilling.Company).toEqual(chkoutData[index].Company);
            expect(merchantOrderInfo.customerBilling.Address).toEqual(chkoutData[index].Address);
            expect(merchantOrderInfo.customerBilling.Apt).toEqual(chkoutData[index].Apt);
            expect(merchantOrderInfo.customerBilling.City).toEqual(chkoutData[index].City);
            expect(merchantOrderInfo.customerBilling.StateCode).toEqual(chkoutData[index].StateCode);
            expect(merchantOrderInfo.customerBilling.Country).toEqual(chkoutData[index].Country);

            if (checkoutDynamicData.createCartResponce.settings?.zipPlus4?.isEnabled === true) {
                /*verifying smarty 9 digit zip on store backend*/
                const merchantStore_displayed_9digitZip = (merchantOrderInfo.customerBilling.Zip).split("-")[0];
                const zipcode_length = (merchantOrderInfo.customerBilling.Zip).length
                expect(merchantStore_displayed_9digitZip).toEqual(chkoutData[index].Zip);
                // expect(zipcode_length).toEqual(10); /* Remove validation for billing address*/
                console.log("==> smarty 9 digit zip is validated successfully : ✓ ")
            } else {
                expect(merchantOrderInfo.customerBilling.Zip).toEqual(chkoutData[index].Zip);
            }
        }

        console.log("==> " + uType + " Transaction Address Information are validated successfully : ✓ ");

        /* ========================= Validating Payment & Shipping Method ============================= */
        expect(merchantOrderInfo.customerShipping.ShippingMethod).toEqual((checkoutDynamicData.shippingMethod));
        expect(Number(merchantOrderInfo.customerShipping.ShippingAmount)).toEqual(checkoutDynamicData.checkoutIframeAmount.shipping);
        expect(merchantOrderInfo.orderCurrencySymbol).toBe(checkoutDynamicData.checkoutIframeAmount.currency);
        console.log("==> " + uType + " Payment & Shipping Method Information are validated successfully : ✓ ");

        /* ========================= Validating Enabled Checkout Settings ============================= */
        if (checkoutSettings === "Enabled") {
            // expect(merchantOrderInfo.nf_checkout_settings.order_notes).toEqual(checkoutDynamicData.orderNotes);
            expect(merchantOrderInfo.nf_checkout_settings.coupon_code).toEqual(checkoutDynamicData.couponCode);
            console.log("==> " + uType + " order placing with NF Checkout Settings Enabled Information validated successfully : ✓ ");
        }
        if (checkoutDynamicData.createCartResponce.settings?.contactPhone?.isEnabled === true ||
            checkoutDynamicData.createCartResponce.settings?.plugins?.newsletter?.consent?.hasSms === true) {
            expect(merchantOrderInfo.customerPhoneNumber).toEqual(checkoutDynamicData.addedPhoneNumber);
        }

        /* ========================= Verify Items Order Total Details ============================= */
        expect(merchantOrderInfo.customerOrderDetails.Product1).toEqual((checkoutDynamicData.itemname1))
        expect(merchantOrderInfo.customerOrderDetails.Product2).toEqual((checkoutDynamicData.itemname2))
        expect(merchantOrderInfo.customerOrderDetails.Price1).toEqual(Number(parseFloat((checkoutDynamicData.price1).replace("$", "")).toFixed(2)))
        expect(merchantOrderInfo.customerOrderDetails.Price2).toEqual(Number(parseFloat((checkoutDynamicData.price2).replace("$", "")).toFixed(2)))
        expect(merchantOrderInfo.customerOrderDetails.orderTotal).toEqual(Number(parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2)))

        expect(merchantOrderInfo.customerPaymentDetails.paymentMethodInfo).toEqual("NoFraud Checkout");

        if (checkoutDynamicData?.NF_UpdatedOrderStatus === "Fail" && uType === 'new_guest_suspicious_buyer') {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail");
        } else if (checkoutDynamicData?.NF_UpdatedOrderStatus === "Pass" && uType === 'new_guest_suspicious_buyer') {
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass");
        } else {
            if (orderStatus !== 'processing' && uType === 'new_guest_suspicious_buyer') {
                expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("review");
            } else {
                expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass");
            }
        }
        console.log("==> " + uType + " Ordered Items & OrderTotal Details Information are validated successfully : ✓ ");
        console.log("==> *******__________Correct order details are presented on Woo Commerce Merchant Admin BE ____________********")
    }


    async wooCommCheckoutStoreAdminProcess_refundingTransaction(page, context, refundType) {
        console.log("Step Method :: wooCommCheckoutStoreAdminProcess_refundingTransaction")
        //Login to merchant admin store
        await page.goto(context.config.merchantAdminUrl)
        await page.waitForSelector(woocommStoreAdminPage.userNameInput);
        await page.locator(woocommStoreAdminPage.userNameInput).clear()
        await expect(page.locator(woocommStoreAdminPage.userNameInput)).toBeEmpty()
        await page.locator(woocommStoreAdminPage.userNameInput).fill(context.config.merchantUser)
        await page.waitForTimeout(1000)
        await page.waitForSelector(woocommStoreAdminPage.passwordInput);
        await page.locator(woocommStoreAdminPage.passwordInput).fill(context.config.merchantPass);
        await page.waitForSelector(woocommStoreAdminPage.signInBtn);
        await page.locator(woocommStoreAdminPage.signInBtn).click();
        await page.waitForTimeout(1000)
        //Search for Transaction

        await page.waitForSelector(woocommStoreAdminPage.myAccountDetails);
        await expect(page.locator(woocommStoreAdminPage.myAccountDetails)).toBeVisible();
        await page.locator(woocommStoreAdminPage.woocommTab).click();
        await page.waitForSelector(woocommStoreAdminPage.ordersTabBtn);
        await page.locator(woocommStoreAdminPage.ordersTabBtn).click();
        await page.waitForTimeout(1000);
        await page.waitForSelector(woocommStoreAdminPage.searchOrdersTab);
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.locator(woocommStoreAdminPage.searchOrdersTab).fill(checkoutDynamicData.orderNumber[0]);
        await page.locator(woocommStoreAdminPage.orderSearchBtn).click();
        //Transaction page
        await page.waitForSelector(woocommStoreAdminPage.orderStatusViewBtn)
        await page.locator(woocommStoreAdminPage.orderStatusViewBtn).click()
        await page.waitForTimeout(1000)
        //Refund Transaction
        await page.waitForSelector(woocommStoreAdminPage.refundOrderBtn)
        await page.locator(woocommStoreAdminPage.refundOrderBtn).click()

        checkoutDynamicData.refundType = refundType
        if (refundType === "full refund") {
            await page.waitForSelector(woocommStoreAdminPage.refundFirstItemQtyInput);
            await page.locator(woocommStoreAdminPage.refundFirstItemQtyInput).fill("1")

            await page.waitForSelector(woocommStoreAdminPage.refundSecondItemQtyInput);
            await page.locator(woocommStoreAdminPage.refundSecondItemQtyInput).fill("1")

            await page.waitForSelector(woocommStoreAdminPage.refundReasonInput)
            await page.locator(woocommStoreAdminPage.refundReasonInput).fill("full refunding for testing")
            checkoutDynamicData.orderRefundReason = "full refunding for testing"
            await page.on('dialog', dialog => dialog.accept())
            await page.waitForSelector(woocommStoreAdminPage.refundProcessBtn)
            await page.locator(woocommStoreAdminPage.refundProcessBtn).click()

            await page.waitForSelector(woocommStoreAdminPage.refundedRow)
            await expect(page.locator(woocommStoreAdminPage.refundedRow)).toBeVisible()
            await page.waitForSelector(woocommStoreAdminPage.refundFullStatus)
            await expect(page.locator(woocommStoreAdminPage.refundFullStatus)).toBeVisible()

        } else if (refundType === "partial refund") {
            await page.waitForSelector(woocommStoreAdminPage.refundFirstItemQtyInput);
            await page.locator(woocommStoreAdminPage.refundFirstItemQtyInput).fill("1")

            await page.waitForSelector(woocommStoreAdminPage.refundReasonInput)
            await page.locator(woocommStoreAdminPage.refundReasonInput).fill("partial refunding for testing")
            checkoutDynamicData.orderRefundReason = "partial refunding for testing"
            await page.on('dialog', dialog => dialog.accept())
            await page.waitForSelector(woocommStoreAdminPage.refundProcessBtn)
            await page.locator(woocommStoreAdminPage.refundProcessBtn).click()

            await page.waitForSelector(woocommStoreAdminPage.refundedRow)
            await expect(page.locator(woocommStoreAdminPage.refundedRow)).toBeVisible()
            await page.waitForSelector(woocommStoreAdminPage.refundPartialStatus)
            await expect(page.locator(woocommStoreAdminPage.refundPartialStatus)).toBeVisible()
        }

        checkoutDynamicData.refundedAmount = await page.locator(woocommStoreAdminPage.refundedRowAmount).textContent()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...checkoutDynamicData}, null, 2))
        console.log("==> Store Admin processed order " + refundType + " successfully : ✓ ")
    }

    async verifyRefundedOrderDetails_woocommAdminStore(page, context, orderStatus) {
        console.log("Step Method :: verifyRefundedOrderDetails_woocommAdminStore")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType;
        let orderNo = checkoutDynamicData['orderNumber'][0];
        console.log("==> ************** Order No is = " + orderNo + " **************");
        let response = await page.request.get(`${context.config.baseUrl}/wp-json/wc/v3/orders/${orderNo}`, {
            headers: {
                "Authorization": 'Basic ' + btoa(context.config.consumer_key + ':' + context.config.consumer_secret),
                "Content-Type": 'application/json',
            }
        });
        expect(response.status()).toBe(200);
        let responseBody = await response.json();

        /* ========================= Order data presented on Merchant Admin BE  ============================= */

        const refundedOrderInfo = {
            "customerOrderNo": responseBody.id || "",
            "orderCurrencySymbol": responseBody.currency === "USD" ? "$" : responseBody.currency || "",
            "customerOrderStatus": responseBody.status || "",
            "customerEmail": responseBody.billing.email || "",
            "customerPhoneNumber": responseBody.billing.phone || "",
            "refunds": {
                "refundId": responseBody.refunds[0]?.id || "",
                "refundReason": responseBody.refunds[0]?.reason || "",
                "refundAmount": Number(parseFloat((responseBody.refunds[0]?.total).replace('-', '')).toFixed(2)) || "",
            },
            "customerOrderDetails": {
                "subtotal": Number(parseFloat(responseBody.subtotal).toFixed(2)) || "",
                "subtotal_incl_tax": Number(parseFloat(responseBody.subtotal_incl_tax).toFixed(2)) || "",
                "orderTotal": Number(parseFloat(responseBody.total).toFixed(2)) || "",
                "orderQty": responseBody.line_items[0].quantity + responseBody.line_items[1]?.quantity || "",
            },
            "customerShipping": {
                "Name": `${responseBody.shipping.first_name} ${responseBody.shipping.last_name}` || "",
                "Address": responseBody.shipping.address_1 || "",
                "City": responseBody.shipping.city || "",
                "State": responseBody.shipping.state === "NY" ? "New York" : responseBody.shipping.state || "",
                "StateCode": responseBody.shipping.state || "",
                "Zip": responseBody.shipping.postcode || "",
                "Country": responseBody.shipping.country === "US" ? "United States" : responseBody.shipping.country || "",
                "CountryCode": responseBody.shipping.country || "",
                "Apt": (responseBody.shipping.address_2)?.replace('#', '') || "",
                "Company": responseBody.shipping.company || "",
                "Email": responseBody.shipping.email || "",
                "Phone": responseBody.shipping.phone?.replace(/\D/g, '') || "",
                "ShippingMethod": responseBody.shipping_lines[0].method_title || "",
                "ShippingAmount": Number(responseBody.shipping_lines[0].total) || "",
            },
            "customerBilling": {
                "Name": `${responseBody.billing.first_name} ${responseBody.billing.last_name}` || "",
                "Address": responseBody.billing.address_1 || "",
                "City": responseBody.billing.city || "",
                "State": responseBody.billing.state === "NY" ? "New York" : responseBody.shipping.state || "",
                "StateCode": responseBody.billing.state || "",
                "Zip": responseBody.billing.postcode || "",
                "Country": responseBody.billing.country === "US" ? "United States" : responseBody.billing.country || "",
                "CountryCode": responseBody.billing.country || "",
                "Apt": (responseBody.billing.address_2)?.replace('#', '') || "",
                "Company": responseBody.billing.company || "",
                "Email": responseBody.billing.email || "",
                "Phone": responseBody.billing.phone?.replace(/\D/g, '') || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            refundedOrderInfo,
            refundResponseBody: responseBody
        }, null, 2))

        /* ========================= Validating Refunded Transaction Information ============================= */
        expect(refundedOrderInfo.customerOrderStatus).toBe(orderStatus);
        if (checkoutDynamicData?.refundType === "partial refund") {
            expect(refundedOrderInfo.refunds.refundAmount).toEqual(Number(parseFloat((checkoutDynamicData.price1).replace("$", "")).toFixed(2)));
            // expect(refundedOrderInfo.refunds.refundReason).toBe(checkoutDynamicData.orderRefundReason);
            expect(refundedOrderInfo.customerOrderNo).toEqual(Number(checkoutDynamicData['orderNumber'][0]));
            expect(refundedOrderInfo.customerEmail).toEqual((checkoutDynamicData.email).toLowerCase());
        } else {
            expect(refundedOrderInfo.refunds.refundAmount).toEqual(Number(parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2)));
            expect(refundedOrderInfo.refunds.refundReason).toBe(checkoutDynamicData.orderRefundReason);
            expect(refundedOrderInfo.customerOrderNo).toEqual(Number(checkoutDynamicData['orderNumber'][0]));
            expect(refundedOrderInfo.customerEmail).toEqual((checkoutDynamicData.email).toLowerCase());
        }
        console.log("==> " + uType + " Refunded Transaction Account Information are validated successfully : ✓ ");

        /* ========================= Verify Items Order Total Details ============================= */
        expect(refundedOrderInfo.customerOrderDetails.orderTotal).toEqual(Number(parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2)));
        console.log("==> " + uType + " Refunded Transaction Items & OrderTotal Details Information are validated successfully : ✓ ");
        console.log("==> *******__________Refunded Transaction details are verified successfully____________********")
    }

}

module.exports = new wooCommMerchant_methods();