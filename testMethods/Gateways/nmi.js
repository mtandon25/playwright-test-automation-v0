const {expect} = require('@playwright/test');
const fs = require("fs");
const {parseStringPromise} = require('xml2js');


class nmiGateway_methods {

    async verifyResponseOfNmiGateway(page, context, paymentType) {
        if (paymentType === "refund") {
            console.log("===> verify Refund Response Of NMI Gateway")
            await this.verifyRefundStatus_NMI_Gateway(page, context, paymentType)
        }
        console.log("Step Method :: verifyResponseOfNmiGateway")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson));
        const uType = checkoutDynamicData.userType
        const transactionID = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID;
        const authGateway = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway;
        if (context.Platform !== "BIGCOMMERCE") {
            await expect(authGateway).toContain("nmi")
        }
        let nmiGatewayResponse = await page.request.get(`https://secure.networkmerchants.com/api/query.php?transaction_id=${transactionID}&security_key=7sQZmV3C7G8p4g82zq67f7FB44p5S7Fh`,
            {
                headers: {
                    'Content-Type': 'application/xml',
                },
            });
        expect(nmiGatewayResponse.status()).toEqual(200)
        const nmiGatewayResponse_text = await nmiGatewayResponse.text();
        const gateWayResponse = nmiGatewayResponse_text.trim();
        /*Convert XML to JSON*/
        const paymentGateWayResponse = await parseStringPromise(gateWayResponse);
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            paymentGateWayResponse
        }, null, 2));

        console.log("<=========================> Verifying payment gateway Status on NMI gateway <===============================>");
        const paymentGateway = paymentGateWayResponse.nm_response.transaction[0]
        expect(paymentGateway.transaction_id[0]).toEqual(transactionID);
        expect(paymentGateway.currency[0] === "USD" ? "$" : paymentGateway.currency[0]).toEqual(checkoutDynamicData.checkoutIframeAmount.currency);
        expect(paymentGateway.action[0].amount[0]).toEqual(parseFloat(checkoutDynamicData.checkoutIframeAmount.total).toFixed(2));
        expect(paymentGateway.action[0].response_text[0]).toEqual("SUCCESS");
        expect(paymentGateway.action[0].action_type[0]).toEqual("auth");
     if (paymentType === "voided"){
            expect(paymentGateway.action[1]?.amount[0]).toEqual(parseFloat(checkoutDynamicData.checkoutIframeAmount.grandTotal).toFixed(2));
            expect(paymentGateway.action[1]?.response_text[0]).toEqual("SUCCESS");
            expect(paymentGateway.action[1]?.action_type[0]).toEqual("void");
        }else if (paymentType === "authorized"){
            expect(paymentGateway.action[0].action_type[0]).toEqual("auth");
        }else {
            expect(paymentGateway.action[1]?.amount[0]).toEqual(parseFloat(checkoutDynamicData.checkoutIframeAmount.grandTotal).toFixed(2));
            expect(paymentGateway.action[1]?.response_text[0]).toEqual("SUCCESS");
            expect(paymentGateway.action[1]?.action_type[0]).toEqual("capture");
        }
        expect((paymentGateway.email[0]).toLowerCase()).toEqual((checkoutDynamicData.email).toLowerCase());
        expect(paymentGateway.transaction_type[0]).toEqual("cc");

        const creditCardType = checkoutDynamicData?.ccType === "Amex" ? "American Express" : checkoutDynamicData?.ccType
        expect((paymentGateway.cc_type[0]).toLowerCase()).toEqual((creditCardType).toLowerCase());
        expect((paymentGateway.cc_number[0]).slice(-4)).toEqual((checkoutDynamicData?.ccNumber).slice(-4));
        console.log("==> NMI Transaction payment Details are verified successfully : ✓ ");

        // ========================= Verifying Billing Details =============================
        const orderInfo = checkoutDynamicData.merchantOrderInfo;
        expect(paymentGateway.first_name[0] + " " + paymentGateway.last_name[0]).toEqual(orderInfo.customerBilling.Name);
        if (context.Platform === "BIGCOMMERCE") {
            try{
                expect(paymentGateway.address_1[0]).toEqual(orderInfo.customerBilling.Address + " " + orderInfo.customerBilling.Apt)
            }catch(error){
                expect(paymentGateway.address_1[0]).toEqual(orderInfo.customerBilling.Address)
            }
            expect(paymentGateway.city[0]).toEqual(orderInfo.customerBilling.City);
            expect(paymentGateway.state[0]).toEqual(orderInfo.customerBilling.State);
            expect(paymentGateway.postal_code[0]).toEqual(orderInfo.customerBilling.Zip);
            expect(paymentGateway.country[0]).toEqual(orderInfo.customerBilling.CountryCode);
        }else{
            expect(orderInfo.customerBilling.Address + orderInfo.customerBilling.Apt).toContain(paymentGateway.address_1[0])
            expect(paymentGateway.city[0]).toEqual(orderInfo.customerBilling.City);
            expect(paymentGateway.state[0]).toEqual(orderInfo.customerBilling.StateCode);
            expect(paymentGateway.postal_code[0]).toEqual(orderInfo.customerBilling.Zip);
            expect(paymentGateway.country[0]).toEqual(orderInfo.customerBilling.CountryCode);
        }

        if (uType !== "logged_in_good_buyer" && context.Platform !== "BIGCOMMERCE") {
            expect((paymentGateway.address_2[0]).replace("#", "")).toEqual(orderInfo.customerBilling.Apt);
        }
        console.log("==> NMI Transaction billing Details are verified successfully : ✓ ");

        // ========================= Verifying Shipping Details =============================
        expect(paymentGateway.shipping_first_name[0] + " " + paymentGateway.shipping_last_name[0]).toEqual(orderInfo.customerShipping.Name);
        if (context.Platform === "BIGCOMMERCE"){
            expect(paymentGateway.shipping_address_1[0]).toEqual(orderInfo.customerShipping.Address +" "+ orderInfo.customerShipping.Apt);
            expect(paymentGateway.shipping_city[0]).toEqual(orderInfo.customerShipping.City);
            expect(paymentGateway.shipping_state[0]).toEqual(orderInfo.customerShipping.State);
            expect(paymentGateway.shipping_postal_code[0]).toEqual(orderInfo.customerShipping.Zip);
            expect(paymentGateway.shipping_country[0]).toContain(orderInfo.customerShipping.Country);
        }else{
            expect(paymentGateway.shipping_address_1[0]).toEqual(orderInfo.customerShipping.Address);
            expect(paymentGateway.shipping_city[0]).toEqual(orderInfo.customerShipping.City);
            expect(paymentGateway.shipping_state[0]).toEqual(orderInfo.customerShipping.StateCode);
            expect(paymentGateway.shipping_postal_code[0]).toEqual(orderInfo.customerShipping.Zip);
            expect(paymentGateway.shipping_country[0]).toEqual(orderInfo.customerShipping.CountryCode);
        }

        if (uType !== "logged_in_good_buyer" && context.Platform !== "BIGCOMMERCE") {
            expect((paymentGateway.shipping_address_2[0]).replace('#', '')).toEqual(orderInfo.customerShipping.Apt);
        }
        console.log("==> NMI Transaction Shipping Details are verified successfully : ✓ ");
        console.log("\n");

    }

    async verifyRefundStatus_NMI_Gateway(page, context, paymentType) {
        console.log("Step Method :: verifyRefundStatus_NMI_Gateway")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson));
        const transactionID = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway_TranID;
        const authGateway = checkoutDynamicData?.merchantOrderInfo?.customerPaymentDetails?.paymentGateway;
        if (context.Platform !== "BIGCOMMERCE") {
            expect(authGateway).toEqual("nmi")
        } else {
            console.log("==> waiting 5 sec time for Bigcommerce to update refund status on NMI gateway......!!!")
            await page.waitForTimeout(5000)
        }
        let nmiGatewayResponse = await page.request.get(`https://secure.networkmerchants.com/api/query.php?transaction_id=${transactionID}&security_key=${context.nmi.securityKey}`,
            {
                headers: {
                    'Content-Type': 'application/xml',
                },
            });
        expect(nmiGatewayResponse.status()).toEqual(200)
        const nmiGatewayResponse_text = await nmiGatewayResponse.text();
        const gateWayResponse = nmiGatewayResponse_text.trim();
        /* Convert XML to JSON */
        const refundPayment_GateWayResponse = await parseStringPromise(gateWayResponse);
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            refundPayment_GateWayResponse
        }, null, 2));

        /*====================================================== Verifying payment Refund Status =======================================================================*/
        console.log("<=========================> Verifying payment Refund Status on NMI gateway <===============================>");


        /*===================================== Verifying Refunded Transaction & Payment Details on NMI ================================*/

        const refundedTransaction = refundPayment_GateWayResponse.nm_response.transaction[1]
        if (paymentType === "refund") {
            expect(refundedTransaction?.action[0]?.amount[0]).toEqual("-" + parseFloat(checkoutDynamicData?.checkoutIframeAmount?.grandTotal).toFixed(2))
        } else {
            expect(refundedTransaction?.action[0]?.amount[0]).toEqual("-" + parseFloat(checkoutDynamicData?.nf_refundedAmount).toFixed(2))
        }

        expect(refundedTransaction.currency[0] === "USD" ? "$" : refundedTransaction.paymentGateway.currency[0]).toEqual(checkoutDynamicData.checkoutIframeAmount.currency);
        expect(refundedTransaction.action[0].response_text[0]).toEqual("SUCCESS");
        expect(refundedTransaction.action[0].action_type[0]).toEqual("refund");
        expect(refundedTransaction.transaction_type[0]).toEqual("cc");
        expect(refundedTransaction.email[0]).toEqual((checkoutDynamicData.email));
        expect(refundedTransaction.cc_type[0]).toEqual(checkoutDynamicData.ccType);
        expect((refundedTransaction.cc_number[0]).slice(-4)).toEqual((checkoutDynamicData.ccNumber).slice(-4));
        console.log("==> Refunded Transaction payment Details on NMI are verified successfully : ✓ ");

        if (context.Platform !== "BIGCOMMERCE" && context.Platform !== "WOOCOMMERCE") {

            //========================= Verifying Refunded Transaction Billing Details on NMI =============================
            const refundOrderInfo = checkoutDynamicData.refundedOrderInfo;
            expect(refundedTransaction.first_name[0] + " " + refundedTransaction.last_name[0]).toEqual(refundOrderInfo.customerBilling.Name);
            expect(refundedTransaction.address_1[0]).toEqual(refundOrderInfo.customerBilling.Address);
            expect((refundedTransaction.address_2[0]).replace("#", "")).toEqual(refundOrderInfo.customerBilling.Apt);
            expect(refundedTransaction.city[0]).toEqual(refundOrderInfo.customerBilling.City);
            expect(refundedTransaction.state[0]).toEqual(refundOrderInfo.customerBilling.StateCode);
            expect(refundedTransaction.postal_code[0]).toEqual(refundOrderInfo.customerBilling.Zip);
            expect(refundedTransaction.country[0]).toEqual(refundOrderInfo.customerBilling.CountryCode);
            console.log("==> Refunded Transaction Billing Details on NMI are verified successfully : ✓ ");

            // ========================= Verifying Refund Shipping Details =============================
            expect(refundedTransaction.shipping_first_name[0] + " " + refundedTransaction.shipping_last_name[0]).toEqual(refundOrderInfo.customerShipping.Name);
            expect(refundedTransaction.shipping_address_1[0]).toEqual(refundOrderInfo.customerShipping.Address);
            expect((refundedTransaction.shipping_address_2[0]).replace("#", "")).toEqual(refundOrderInfo.customerShipping.Apt);
            expect(refundedTransaction.shipping_city[0]).toEqual(refundOrderInfo.customerShipping.City);
            expect(refundedTransaction.shipping_state[0]).toEqual(refundOrderInfo.customerShipping.StateCode);
            expect(refundedTransaction.shipping_postal_code[0]).toEqual(refundOrderInfo.customerShipping.Zip);
            expect(refundedTransaction.shipping_country[0]).toEqual(refundOrderInfo.customerShipping.CountryCode);
            console.log("==> Refunded Transaction Shipping Details on NMI are verified successfully : ✓ ");
        }
    }
}

module.exports = new nmiGateway_methods();