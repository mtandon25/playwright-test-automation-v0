const {expect} = require('@playwright/test')
const fs = require('fs')


class bigComm_MerchantRefunds {

    async bigCommStore_getRefundingProductDetails(page, context) {
        console.log("Step Method :: bigCommStore_refundTransaction")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let orderNo
         if (context.Gateway === "STANDARD") {
             orderNo = checkoutDynamicData.orderNumber
         } else {
             orderNo = checkoutDynamicData.orderNumber[0]
         }
        const response = await page.request.get(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v2/orders/${orderNo}/products`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            }
        })
        await expect(response.status()).toBe(200)
        const refundingProductDetails = await response.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            refundingProductDetails
        }, null, 2))
    }

    async bigCommStoreCheckout_refundTransaction(page, context, refundType) {
        console.log("Step Method :: bigCommStoreCheckout_refundTransaction")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const refundingProductDetails = checkoutDynamicData.refundingProductDetails
        let orderNo, defineRefundBody, shippingRefund
        const isShipping = checkoutDynamicData?.checkoutIframeAmount?.shipping > 0
        if (context.Gateway === "STRIPE" || context.Gateway === "NMI" || context.Gateway === "AUTHORIZE" || context.Gateway === "BRAINTREE") {
            orderNo = checkoutDynamicData.orderNumber[0]

            if (refundType === "full refund") {
                if (isShipping) {
                    defineRefundBody = {
                        "items": [
                            {"item_type": "PRODUCT", "item_id": refundingProductDetails[0].id, "quantity": 1},
                            {"item_type": "PRODUCT", "item_id": refundingProductDetails[1].id, "quantity": 1},
                            {
                                "item_type": "SHIPPING",
                                "item_id": refundingProductDetails[0].order_address_id,
                                "amount": checkoutDynamicData?.checkoutIframeAmount?.shipping
                            }
                        ]
                    }
                } else {
                    defineRefundBody = {
                        "items": [
                            {"item_type": "PRODUCT", "item_id": refundingProductDetails[0].id, "quantity": 1},
                            {"item_type": "PRODUCT", "item_id": refundingProductDetails[1].id, "quantity": 1}
                        ]
                    }
                }

            } else if (refundType === "partial refund") {
                defineRefundBody = {
                    "items": [{"item_type": "PRODUCT", "item_id": refundingProductDetails[0].id, "quantity": 1}]
                }
            }
        }

        let defineBigCommRefund = await page.request.post(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/orders/${orderNo}/payment_actions/refund_quotes`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            },
            data: defineRefundBody
        })
        await expect(defineBigCommRefund.status()).toBe(200)
        const defineBigCommRefundDetails = await defineBigCommRefund.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            defineBigCommRefundDetails
        }, null, 2))

        let ApiBodyData
        if (context.Gateway === "STRIPE" || context.Gateway === "NMI" || context.Gateway === "AUTHORIZE" || context.Gateway === "BRAINTREE") {
            let shippingCost = checkoutDynamicData?.checkoutIframeAmount?.shipping
            if (refundType === "full refund") {
                if (isShipping) {
                    ApiBodyData = {
                        "items": [
                            {"item_id": refundingProductDetails[0].id, "item_type": "PRODUCT", "quantity": 1},
                            {"item_id": refundingProductDetails[1].id, "item_type": "PRODUCT", "quantity": 1},
                            {
                                "item_id": refundingProductDetails[1].order_address_id,
                                "item_type": "SHIPPING",
                                "amount": shippingCost
                            }
                        ],
                        "payments": defineBigCommRefundDetails.data.refund_methods[0]
                    }
                } else {
                    ApiBodyData = {
                        "items": [
                            {"item_id": refundingProductDetails[0].id, "item_type": "PRODUCT", "quantity": 1},
                            {"item_id": refundingProductDetails[1].id, "item_type": "PRODUCT", "quantity": 1}
                        ],
                        "payments": defineBigCommRefundDetails.data.refund_methods[0]
                    }
                }

            } else if (refundType === "partial refund") {
                ApiBodyData = {
                    "items": [{"item_id": refundingProductDetails[0].id, "item_type": "PRODUCT", "quantity": 1}],
                    "payments": defineBigCommRefundDetails.data.refund_methods[0]
                }
            }
        }

        let processRefund = await page.request.post(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/orders/${orderNo}/payment_actions/refunds`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            },
            data: ApiBodyData
        })
        expect(processRefund.status()).toBe(200)
        const nf_refundedAmount = defineBigCommRefundDetails?.data?.total_refund_amount || 0
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            nf_refundedAmount
        }, null, 2))
    }

    async bigCommStoreStandard_refundTransaction(page, context, refundType) {
        console.log("Step Method :: bigCommStoreStandard_refundTransaction")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const refundingProductDetails = checkoutDynamicData.refundingProductDetails
        let orderNo, defineRefundBody

        if (checkoutDynamicData.merchantOrderInfo.customerPaymentDetails.paymentMethod.includes("Stripe") && context.Gateway === "STANDARD") {
            orderNo = checkoutDynamicData.orderNumber

            if (refundType === "full refund") {
                defineRefundBody = {
                    "items": [
                        {
                            "item_type": "PRODUCT",
                            "item_id": refundingProductDetails[0].id,
                            "quantity": 2
                        }
                    ]
                }
            } else {
                defineRefundBody = {
                    "items": [
                        {
                            "item_type": "PRODUCT",
                            "item_id": refundingProductDetails[0].id,
                            "quantity": 1
                        }
                    ]
                }
            }
        }

        let defineBigCommRefund = await page.request.post(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/orders/${orderNo}/payment_actions/refund_quotes`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            },
            data: defineRefundBody
        })
        await expect(defineBigCommRefund.status()).toBe(200)
        const defineBigCommRefundDetails = await defineBigCommRefund.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            defineBigCommRefundDetails
        }, null, 2))

        let ApiBodyData
        if (context.Gateway === "STANDARD") {
            if (refundType === "full refund") {
                ApiBodyData = {
                    "items": [
                        {"item_id": refundingProductDetails[0].id, "item_type": "PRODUCT", "quantity": 2}],
                    "payments": defineBigCommRefundDetails.data.refund_methods[0],
                    "merchant_calculated_override": {
                        "total_amount": defineBigCommRefundDetails?.data?.total_refund_amount,
                        "total_tax": defineBigCommRefundDetails?.data?.total_refund_tax_amount
                    }
                }
            } else {
                ApiBodyData = {
                    "items": [
                        {"item_id": refundingProductDetails[0].id, "item_type": "PRODUCT", "quantity": 1}],
                    "payments": defineBigCommRefundDetails.data.refund_methods[0]
                }
            }
        }

        let processRefund = await page.request.post(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/orders/${orderNo}/payment_actions/refunds`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            },
            data: ApiBodyData
        })
        expect(processRefund.status()).toBe(200)

    }

}

module.exports = new bigComm_MerchantRefunds()