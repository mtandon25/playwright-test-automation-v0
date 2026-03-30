const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const transactionPage = require('../../pageObjects/portal/transactionPage')


class bigCommMerchant_StandardMethods {

    async validateOrderDetails_Standard_merchantAdminStore(page, context, orderStatus) {
        console.log("Step Method :: validateOrderDetails_Standard_merchantAdminStore")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.waitForTimeout(2000)
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let response = await page.request.get(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v2/orders/${checkoutDynamicData.orderNumber}`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            }
        })
        expect(response.status()).toBe(200)
        let responseBody = await response.json()

        let response1 = await page.request.get(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v2/orders/${checkoutDynamicData.orderNumber}/shipping_addresses`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            }
        })
        let responseBody1 = await response1.json()
        let orderBilling = responseBody?.billing_address
        let transactionDetails = responseBody?.staff_notes?.match(/transaction\/[A-Za-z0-9-]+/)
        let nfStatus = (responseBody?.staff_notes.split('.', 1))[0]

        const merchantOrderInfo = {
            "customerOrderNo": (responseBody.id).toString() || "",
            "orderCurrencySymbol": responseBody?.currency_code === "USD" ? "$" : responseBody.currency_code || "",
            "customerOrderStatus": responseBody?.status || "",
            "customerEmail": responseBody1[0]?.email || "",
            "customerPhoneNumber": (responseBody1[0]?.phone)?.replace(/\D/g, "") || "",
            "customerShipping": {
                "Name": `${(responseBody1[0]?.first_name)?.replace(chkoutData[index]?.Apt, '').replace(chkoutData[index]?.PhoneNumber, '')} ${responseBody1[0]?.last_name}` || "",
                "Address": responseBody1[0]?.street_1 || "",
                "City": responseBody1[0]?.city || "",
                "State": responseBody1[0]?.state || "",
                "StateCode": responseBody1[0]?.state === "New York" ? "NY" : responseBody1[0]?.state || "",
                "Zip": responseBody1[0]?.zip || "",
                "Country": responseBody1[0]?.country || "",
                "CountryCode": responseBody1[0]?.country_iso2 || "",
                "Apt": (responseBody1[0].street_2)?.replace('#', '') || "",
                "Company": responseBody1[0]?.company || "",
                "Email": responseBody1[0]?.email || "",
                "Phone": (responseBody1[0]?.phone)?.replace(/\D/g, "") || "",
                "ShippingMethod": responseBody1[0]?.shipping_method || "",
                "ShippingAmount": Number(responseBody1[0]?.base_cost) || 0,
            },
            "customerBilling": {
                "Name": `${(responseBody1[0]?.first_name)?.replace(chkoutData[index]?.Apt, '').replace(chkoutData[index]?.PhoneNumber, '')} ${responseBody1[0]?.last_name}` || "",
                "Address": orderBilling?.street_1 || "",
                "City": orderBilling?.city || "",
                "State": orderBilling?.state || "",
                "StateCode": orderBilling?.state === "New York" ? "NY" : orderBilling?.state || "",
                "Zip": orderBilling?.zip || "",
                "Country": orderBilling?.country || "",
                "CountryCode": orderBilling?.country_iso2 || "",
                "Apt": (orderBilling?.street_2)?.replace('#', '') || "",
                "Company": orderBilling?.company || "",
                "Email": orderBilling?.email || "",
                "Phone": (orderBilling?.phone)?.replace(/\D/g, "") || "",
            },
            "customerPaymentDetails": {
                "NF_OrderStatus": nfStatus.includes("pass") ? "pass" : nfStatus.includes("fail") ? "fail" : nfStatus.includes("review") ? "review" : nfStatus.includes("Skipped due to non-CC order") ? "Skipped due to non-CC order" : "",
                "transactionNumber": transactionDetails ? transactionDetails[0]?.replace('transaction/', '') : "",
                "paymentMethod": responseBody?.payment_method || "",
                "paymentGateway_TranID": responseBody?.payment_provider_id || "",
                "paymentStatus": responseBody?.payment_status || "",
                "orderSource": responseBody?.external_source || "",
            },
            "customerOrderDetails": {
                "subtotal": Number(parseFloat(responseBody?.subtotal_ex_tax).toFixed(2)) || "",
                "subtotal_incl_tax": Number(parseFloat(responseBody?.subtotal_inc_tax).toFixed(2)) || "",
                "order_tax_amount": Number(parseFloat(responseBody?.total_tax).toFixed(2)) || "",
                "orderTotal": Number(parseFloat(responseBody?.total_inc_tax).toFixed(2)) || "",
                "orderQty": responseBody?.items_total || "",
                "storeDiscount": Number(parseFloat(responseBody?.discount_amount).toFixed(2)) || "",
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            merchantOrderInfo,
            responseBody,
            responseBody1
        }, null, 2))

        /* =================================================== Validating Order Information ======================================================= */
        expect(merchantOrderInfo.customerOrderNo).toEqual(checkoutDynamicData.orderNumber);
        if (orderStatus !== "Skipped due to non-CC order") {
            expect(merchantOrderInfo.customerOrderStatus).toBe(orderStatus)
        }

        expect(merchantOrderInfo.customerOrderDetails.orderTotal).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
        expect(merchantOrderInfo.customerOrderDetails.subtotal).toEqual(checkoutDynamicData.storeCartTotalInfo.subtotal)
        expect(merchantOrderInfo.customerOrderDetails.order_tax_amount).toEqual(checkoutDynamicData.storeCartTotalInfo.tax)
        if (checkoutDynamicData?.taxApplied === true) {
            expect(merchantOrderInfo.customerOrderDetails.order_tax_amount).toEqual(checkoutDynamicData.storeCartTotalInfo.tax)
        }
        if (checkoutDynamicData?.discountApplied === true) {
            expect(Number(merchantOrderInfo.customerOrderDetails.storeDiscount)).toEqual(checkoutDynamicData.storeCartTotalInfo.discountTotal)
        }

        expect(merchantOrderInfo.customerShipping.Name).toEqual(checkoutDynamicData.name)
        expect(merchantOrderInfo.customerShipping.Email).toEqual(checkoutDynamicData.email)
        expect(merchantOrderInfo.customerShipping.Apt).toEqual(chkoutData[index].Apt)
        expect(merchantOrderInfo.customerShipping.Address).toEqual(chkoutData[index].Address)
        expect(merchantOrderInfo.customerShipping.City).toEqual(chkoutData[index].City)
        expect(merchantOrderInfo.customerShipping.State).toEqual(chkoutData[index].State)
        expect(merchantOrderInfo.customerShipping.Country).toEqual(chkoutData[index].Country)
        expect(merchantOrderInfo.customerShipping.Zip).toEqual(chkoutData[index].Zip)

        if (checkoutDynamicData.shippingMethod !== null) {
            expect(merchantOrderInfo.customerShipping.ShippingMethod).toEqual(checkoutDynamicData.shippingMethod)
        }
        expect(merchantOrderInfo.customerShipping.ShippingAmount).toEqual(Number((checkoutDynamicData.shippingPrice).replace('$', '')))

        if (checkoutDynamicData.storePaymentGateway === "Credit Card" && merchantOrderInfo?.customerPaymentDetails?.orderSource !== "Recharge") {
            expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toContain(checkoutDynamicData.storePaymentGateway)
            expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toContain("Stripe")

        } else if (checkoutDynamicData.storePaymentGateway === "cod") {
            expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toContain(checkoutDynamicData.storePaymentType)

        } else if (merchantOrderInfo?.customerPaymentDetails?.orderSource === "Recharge") {
            expect(merchantOrderInfo.customerPaymentDetails.paymentMethod).toContain("stripe")
            expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
        }

        if (merchantOrderInfo?.customerPaymentDetails?.orderSource !== "Recharge") {

            if(checkoutDynamicData?.AutoCapture !== "" && uType !== "std_good_buyer"){
                if(checkoutDynamicData?.AutoRefund === "Enabled"){
                    expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("void")
                }else if(orderStatus === "Awaiting Payment" && checkoutDynamicData?.AutoCapture === "Disabled"){
                    expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("authorized")
                }else if(orderStatus === "Awaiting Fulfillment" && checkoutDynamicData?.AutoCapture === "Enabled"){
                    expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("captured")
                }else{
                    expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("authorized")
                }
                
            }
            else if (checkoutDynamicData?.storePaymentGateway !== "cod" && orderStatus !== "Refunded" && orderStatus !== "Partially Refunded") {
                expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("captured")
            } else if (orderStatus === "Refunded") {
                expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("refunded")
            } else if (orderStatus === "Partially Refunded") {
                expect(merchantOrderInfo.customerPaymentDetails.paymentStatus).toEqual("partially refunded")
            }

            if (uType === "std_good_buyer") {
                if (orderStatus === "Awaiting Fulfillment") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("pass")
                } else if (orderStatus === "Skipped due to non-CC order") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("Skipped due to non-CC order")
                }

            } else if (uType === "std_bad_buyer") {
                if (orderStatus === "Awaiting Fulfillment") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
                } else if (orderStatus === "Refunded" || orderStatus === "Cancelled") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
                }

            } else if (uType === "std_suspicious_buyer") {
                if (orderStatus === "Manual Verification Required") {
                    if (checkoutDynamicData?.NF_UpdatedOrderStatus === "Fail") {
                        expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
                    } else {
                        expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("review")
                    }
                } else if (orderStatus === "Refunded" || orderStatus === "Cancelled") {
                    expect(merchantOrderInfo.customerPaymentDetails.NF_OrderStatus).toEqual("fail")
                }
            }

        }
        console.log("==> " + uType + " Order details and information are validated on BigCommerce Standard Admin Store successfully : ✓ ")
    }

}

module.exports = new bigCommMerchant_StandardMethods()