const {expect} = require('@playwright/test');
const magentoStorePage = require('../../pageObjects/magento/magentoStore_Page')
const magentoNFConnectPage = require('../../pageObjects/magento/magentoNFConnect_Page')
const commonMethods = require("../commonMethods");
const fs = require('fs');
const chkoutData = require("../../testData/chkoutData.json");
let itemname, price;

class connectStore_methods {


    async addProductToCart_NavigateToCheckout(page, context, qtyProducts) {
        console.log("Step Method :: addProductToCart_NavigateToCheckout")
        await page.locator(magentoStorePage.gearProductTab).hover();
        await page.locator(magentoStorePage.bagsTabButton).click();
        //adding product to cart from all products page, the nth(listed item number)
        let productNumber = 2;
        await page.waitForSelector(magentoStorePage.selectedBag);
        await page.locator(magentoStorePage.selectedBag).nth(productNumber).hover();
        await page.locator(magentoStorePage.addToCartButtonAllItemsPage).nth(productNumber).click();
        //Collecting Item name and Price Details
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson));
        itemname = await page.locator(magentoStorePage.productName_allItemsPage).nth(productNumber).textContent();
        price = await page.locator(magentoStorePage.productPrice_allItemsPage).nth(productNumber).textContent();
        chkoutdynamicData.itemname1 = itemname.trim();
        chkoutdynamicData.price1 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        await page.waitForSelector(magentoStorePage.addedToCartSuccessfulMsg);
        await expect(page.locator(magentoStorePage.addedToCartSuccessfulMsg)).toBeVisible();
        if (qtyProducts === 2) {
            await page.locator(magentoStorePage.selectedBag).nth(2).hover();
            await page.locator(magentoStorePage.addToCartButtonAllItemsPage).nth(2).click();
        }
        await page.waitForSelector(magentoStorePage.cartIconBtn);
        await expect(page.locator(magentoStorePage.cartIconBtn)).toBeVisible();
        await page.locator(magentoStorePage.cartIconBtn).click();
        await page.waitForSelector(magentoStorePage.cartIconProceedToCheckoutBtn);
        await expect(page.locator(magentoStorePage.cartIconProceedToCheckoutBtn)).toBeVisible();
        await page.locator(magentoStorePage.cartIconProceedToCheckoutBtn).click();
        await page.waitForTimeout(2000);
        await expect(page).toHaveURL(/checkout/);
        await expect(page).toHaveURL(/#shipping/);
    }

    async fill_standardCheckoutData(page, context) {
        console.log("Step Method :: fill_standardCheckoutData")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType;
        let index = chkoutData.findIndex(item => item.UserType === uType);
        let fName = commonMethods.generateRandomText(4);
        let lName = uType.replace(/_/g, "");
        let email = commonMethods.generateRandomEmail(5, uType)
        chkoutdynamicData.name = fName + " " + lName;
        chkoutdynamicData.email = email;
        try{
            await page.waitForSelector(magentoNFConnectPage.emailInput);
        }catch(error){
            await page.reload()
            console.log("Trying to reload the page as email field didn't load")
            await page.waitForSelector(magentoNFConnectPage.emailInput);
        }
        await page.locator(magentoNFConnectPage.emailInput).fill(email);
        await page.waitForSelector(magentoNFConnectPage.firstNameInput);
        await page.locator(magentoNFConnectPage.firstNameInput).fill(fName);
        await page.waitForSelector(magentoNFConnectPage.lastNameInput);
        await page.locator(magentoNFConnectPage.lastNameInput).fill(lName);
        await page.waitForSelector(magentoNFConnectPage.companyInput);
        await page.locator(magentoNFConnectPage.companyInput).fill(chkoutData[index].Company);
        await page.waitForSelector(magentoNFConnectPage.addressField1Input);
        await page.locator(magentoNFConnectPage.addressField1Input).fill(chkoutData[index].Address);
        await page.waitForSelector(magentoNFConnectPage.addressField2Input);
        await page.locator(magentoNFConnectPage.addressField2Input).fill(chkoutData[index].Apt);
        await page.waitForSelector(magentoNFConnectPage.selectCountry);
        await page.locator(magentoNFConnectPage.selectCountry).selectOption(chkoutData[index].Country);
        await page.waitForSelector(magentoNFConnectPage.selectState);
        await page.locator(magentoNFConnectPage.selectState).selectOption(chkoutData[index].State);
        await page.waitForSelector(magentoNFConnectPage.cityInput);
        await page.locator(magentoNFConnectPage.cityInput).fill(chkoutData[index].City);
        await page.waitForSelector(magentoNFConnectPage.zipcodeInput);
        await page.locator(magentoNFConnectPage.zipcodeInput).fill(chkoutData[index].Zip);
        await page.waitForSelector(magentoNFConnectPage.phoneNumberInput);
        await page.locator(magentoNFConnectPage.phoneNumberInput).fill(chkoutData[index].PhoneNumber);
        await page.waitForSelector(magentoNFConnectPage.selectFixedShipping);
        await page.locator(magentoNFConnectPage.selectFixedShipping).click();
        chkoutdynamicData.shippingMethod = await page.locator(magentoNFConnectPage.selectedShippingName).textContent();
        chkoutdynamicData.shippingPrice = await page.locator(magentoNFConnectPage.selectedShippingCost).textContent();
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        await page.waitForSelector(magentoNFConnectPage.clickNextBtn);
        await page.locator(magentoNFConnectPage.clickNextBtn).click();
        await page.waitForTimeout(4000);
    }

    async fill_paymentInfo(page, context, paymentType) {
        console.log("Step Method :: fill_paymentInfo_and_placeAnOrder")
        await expect(page).toHaveURL(/#payment/);
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType;
        let index = chkoutData.findIndex(item => item.UserType === uType);
        chkoutdynamicData.storePaymentGateway = paymentType;
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        if (paymentType === "Credit Card (Authorize.Net CIM)") {
            await page.waitForSelector(magentoNFConnectPage.paymentMethod_AuthNet);
            await page.locator(magentoNFConnectPage.paymentMethod_AuthNet).click();
            await page.waitForSelector(magentoNFConnectPage.inputCcNumber_AuthNet);
            await page.locator(magentoNFConnectPage.inputCcNumber_AuthNet).fill(chkoutData[index].CCNumber);
            await page.waitForSelector(magentoNFConnectPage.selectExpMonth_AuthNet);
            await page.locator(magentoNFConnectPage.selectExpMonth_AuthNet).selectOption(chkoutData[index].Billing_exp_month === "07" ? "07 - July" : chkoutData[index].Billing_exp_date);
            await page.waitForSelector(magentoNFConnectPage.selectExpYear_AuthNet);
            await page.locator(magentoNFConnectPage.selectExpYear_AuthNet).selectOption("20" + chkoutData[index].Billing_exp_year);
            await page.waitForSelector(magentoNFConnectPage.cvvInput_AuthNet);
            await page.locator(magentoNFConnectPage.cvvInput_AuthNet).fill(chkoutData[index].CVV);
        }else if(paymentType === "Stripe"){
            await page.locator(magentoNFConnectPage.paymentMethod_Stripe).click();
            await page.frameLocator(magentoNFConnectPage.stripeiframe).locator(magentoNFConnectPage.stripeCCnumber).fill(chkoutData[index].CCNumber);
            await page.frameLocator(magentoNFConnectPage.stripeiframe).locator(magentoNFConnectPage.stripeCCexpdate).fill("11/2030");
            await page.frameLocator(magentoNFConnectPage.stripeiframe).locator(magentoNFConnectPage.stripeCCcvv).fill(chkoutData[index].CVV);
        }else{
            await page.locator(magentoNFConnectPage.paymentMethod_Braintree).click();
            await page.frameLocator(magentoNFConnectPage.braintreeiframe).locator(magentoNFConnectPage.inputCcNumber_Braintree).fill(chkoutData[index].CCNumber);
            await page.frameLocator(magentoNFConnectPage.braintreeiframe_exp).locator(magentoNFConnectPage.inputExpDate_Braintree).fill("11/2030");
            await page.frameLocator(magentoNFConnectPage.braintreeiframe_cvv).locator(magentoNFConnectPage.inputCvv_Braintree).fill(chkoutData[index].CVV);
        }
    }

    async getMagentoCartId(page, context) {
        const getCartIdData = async (data) => {
            if (data.url().includes('estimate-shipping-methods')) {
                let requiredId = data.url().split('/')
                const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
                chkoutdynamicData.checkoutId = requiredId[7];
                fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
                page.removeListener('request', getCartIdData);
            }
        };
        page.on('request', getCartIdData);
    }

    async getConnectStore_cartTotalInfo(page, context) {
        console.log("Step Method :: getConnectStore_cartTotalInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let cartTotal = await page.request.get(`${context.config.baseUrl}/rest/default/V1/guest-carts/${chkoutdynamicData.checkoutId}/totals`,
            {
                headers: {
                    "Content-Type": 'application/json',
                }
            });
        let cartPageResponse = await cartTotal.json();
        let storeCartTotalInfo = {
            "currency": cartPageResponse?.base_currency_code === "USD" ? "$" : cartPageResponse?.base_currency_code,
            "orderTotal": cartPageResponse?.grand_total,
            "subtotal": cartPageResponse?.subtotal,
            "tax": cartPageResponse?.tax_amount,
            "orderItemName1": cartPageResponse?.items[0]?.name,
            "orderItemPrice1": cartPageResponse?.items[0]?.price,
            "orderItemQty1": cartPageResponse?.items_qty,
            "discount": cartPageResponse?.discount_amount,
            "shippingPrice": cartPageResponse?.base_shipping_amount,
            "shippingMethod": (cartPageResponse?.total_segments[1]?.title)?.replace("Shipping & Handling (", "").replace(")", ""),
        };
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData, cartPageResponse, storeCartTotalInfo
        }, null, 2));
    }

    async placeOrder_VerifyThankYouPage(page, context) {
        try{
            await page.waitForSelector(magentoNFConnectPage.placeOrderBtn_Braintree);
            await page.locator(magentoNFConnectPage.placeOrderBtn_Braintree).click();
        }catch(error){
            console.log("Gateway is Auth.net")
            await page.waitForSelector(magentoNFConnectPage.placeOrderBtn_AuthNet);
            await page.locator(magentoNFConnectPage.placeOrderBtn_AuthNet).click();
        }
        await page.waitForTimeout(2000)
        await page.waitForURL('**/success/')
        await expect(page).toHaveURL(/success/);
        await page.waitForSelector(magentoNFConnectPage.successPageTitle);
        await expect(page.locator(magentoNFConnectPage.successPageTitle)).toContainText("Thank you for your purchase!");
        await page.waitForSelector(magentoNFConnectPage.orderSuccessOrderNumber);
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderNumber = await page.locator(magentoNFConnectPage.orderSuccessOrderNumber).textContent();
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
    }

}

module.exports = new connectStore_methods();