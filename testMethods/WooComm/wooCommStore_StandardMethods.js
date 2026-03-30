const {expect} = require('@playwright/test');
const wooCommStorePage = require('../../pageObjects/woocomm/woocommStore_page')
const fs = require('fs');
const chkoutData = require("../../testData/chkoutData.json");
const commonMethods = require("../commonMethods");
let itemname, price;

class wooCommStore_StandardMethods {


    async addProductToCart_NavigateToCheckout(page, context) {
        console.log("Step Method :: addProductToCart_FromWooComm_ProductIndexPage")
            try{
                await page.waitForSelector(wooCommStorePage.continueBtn)
                await page.locator(wooCommStorePage.continueBtn).click()
                await console.log("Continue button present!!!")
            }catch(error){
                console.log(" Continue button is not present!!!")
            }
        await page.waitForSelector(wooCommStorePage.shopTabBtn_header_stdStore);
        await page.locator(wooCommStorePage.shopTabBtn_header_stdStore).click();
        await page.waitForURL('**/shop/')
        await expect(page).toHaveURL(/shop/);
        let productNumber = 4;
        await page.waitForSelector(wooCommStorePage.allSimpleProductsList_stdStore);
        await page.locator(wooCommStorePage.allSimpleProductsList_stdStore).nth(productNumber).click();
        await page.waitForSelector(wooCommStorePage.addToCartProductIndexPage);
        //Collecting Item name and Price Details
        itemname = await page.locator(wooCommStorePage.nameProductIndexPage).textContent();
        price = await page.locator(wooCommStorePage.priceProductIndexPage).textContent();
        const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
        itemdata.itemname1 = itemname.trim();
        itemdata.price1 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2));
        await page.locator(wooCommStorePage.addToCartProductIndexPage).click();

        try{
            await page.waitForSelector(wooCommStorePage.addedToCartSuccessfulMsg);
            await expect(page.locator(wooCommStorePage.addedToCartSuccessfulMsg)).toBeVisible();
            await expect(page.locator(wooCommStorePage.viewCartBtn_successfulMsg)).toBeVisible();
        } catch (e){
            await page.waitForSelector(wooCommStorePage.addedToCartSuccessfulMsg2);
            await expect(page.locator(wooCommStorePage.addedToCartSuccessfulMsg2)).toBeVisible();
        }

        await page.waitForSelector(wooCommStorePage.checkoutBtn_header_stdStore);
        await page.locator(wooCommStorePage.checkoutBtn_header_stdStore).click();
        await page.waitForURL('**/checkout/')
        await expect(page).toHaveURL(/checkout/);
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
        var shipping
        await page.waitForSelector(wooCommStorePage.firstNameInput);
        await page.locator(wooCommStorePage.firstNameInput).fill(fName);
        await page.waitForSelector(wooCommStorePage.lastNameInput);
        await page.locator(wooCommStorePage.lastNameInput).fill(lName);
        await page.waitForSelector(wooCommStorePage.companyInput);
        await page.locator(wooCommStorePage.companyInput).fill(chkoutData[index].Company);
        await page.waitForSelector(wooCommStorePage.selectCountry);
        await page.locator(wooCommStorePage.selectCountry).selectOption(chkoutData[index].Country === "United States" ? "United States (US)" : chkoutData[index].Country);
        await page.waitForSelector(wooCommStorePage.addressField1Input);
        await page.locator(wooCommStorePage.addressField1Input).fill(chkoutData[index].Address);
        await page.waitForSelector(wooCommStorePage.addressField2Input);
        await page.locator(wooCommStorePage.addressField2Input).fill(chkoutData[index].Apt);
        await page.waitForSelector(wooCommStorePage.cityInput);
        await page.locator(wooCommStorePage.cityInput).fill(chkoutData[index].City);
        await page.waitForSelector(wooCommStorePage.selectState);
        await page.locator(wooCommStorePage.selectState).selectOption(chkoutData[index].State);
        await page.waitForSelector(wooCommStorePage.zipcodeInput);
        await page.locator(wooCommStorePage.zipcodeInput).fill(chkoutData[index].Zip);
        await page.waitForSelector(wooCommStorePage.phoneNumberInput);
        await page.locator(wooCommStorePage.phoneNumberInput).fill(chkoutData[index].PhoneNumber);
        await page.waitForSelector(wooCommStorePage.emailInput);
        await page.locator(wooCommStorePage.emailInput).fill(email);
        await page.waitForSelector(wooCommStorePage.selectFreeShipping);
        await page.locator(wooCommStorePage.selectFreeShipping).click();
        shipping = await page.locator(wooCommStorePage.selectedShippingName).textContent();
        // if(context.Environment==="QE2"){
        //     await page.waitForTimeout(5000)
        //     await page.waitForSelector(wooCommStorePage.emailInput2)
        //     await page.locator(wooCommStorePage.emailInput2).fill(email)
        //     await page.locator(wooCommStorePage.selectCountry2).selectOption(chkoutData[index].Country === "United States" ? "United States (US)" : chkoutData[index].Country)
        //     await page.locator(wooCommStorePage.firstNameInput2).fill(fName)
        //     await page.locator(wooCommStorePage.lastNameInput2).fill(lName)
        //     await page.locator(wooCommStorePage.addressField1Input2).fill(chkoutData[index].Address)
        //     await page.locator(wooCommStorePage.aptbutton).click()
        //     await page.waitForSelector(wooCommStorePage.addressField2Input2)
        //     await page.locator(wooCommStorePage.addressField2Input2).fill(chkoutData[index].Apt)
        //     await page.locator(wooCommStorePage.cityInput2).fill(chkoutData[index].City)
        //     await page.locator(wooCommStorePage.selectState2).selectOption(chkoutData[index].State)
        //     await page.locator(wooCommStorePage.zipcodeInput2).fill(chkoutData[index].Zip)
        //     await page.locator(wooCommStorePage.phoneNumberInput2).fill(chkoutData[index].PhoneNumber)
        //     await page.locator(wooCommStorePage.selectFreeShipping2).click()
        //     shipping = await page.locator(wooCommStorePage.selectedShippingName2).textContent()
        // }else{
        //     await page.waitForSelector(wooCommStorePage.firstNameInput);
        //     await page.locator(wooCommStorePage.firstNameInput).fill(fName);
        //     await page.waitForSelector(wooCommStorePage.lastNameInput);
        //     await page.locator(wooCommStorePage.lastNameInput).fill(lName);
        //     await page.waitForSelector(wooCommStorePage.companyInput);
        //     await page.locator(wooCommStorePage.companyInput).fill(chkoutData[index].Company);
        //     await page.waitForSelector(wooCommStorePage.selectCountry);
        //     await page.locator(wooCommStorePage.selectCountry).selectOption(chkoutData[index].Country === "United States" ? "United States (US)" : chkoutData[index].Country);
        //     await page.waitForSelector(wooCommStorePage.addressField1Input);
        //     await page.locator(wooCommStorePage.addressField1Input).fill(chkoutData[index].Address);
        //     await page.waitForSelector(wooCommStorePage.addressField2Input);
        //     await page.locator(wooCommStorePage.addressField2Input).fill(chkoutData[index].Apt);
        //     await page.waitForSelector(wooCommStorePage.cityInput);
        //     await page.locator(wooCommStorePage.cityInput).fill(chkoutData[index].City);
        //     await page.waitForSelector(wooCommStorePage.selectState);
        //     await page.locator(wooCommStorePage.selectState).selectOption(chkoutData[index].State);
        //     await page.waitForSelector(wooCommStorePage.zipcodeInput);
        //     await page.locator(wooCommStorePage.zipcodeInput).fill(chkoutData[index].Zip);
        //     await page.waitForSelector(wooCommStorePage.phoneNumberInput);
        //     await page.locator(wooCommStorePage.phoneNumberInput).fill(chkoutData[index].PhoneNumber);
        //     await page.waitForSelector(wooCommStorePage.emailInput);
        //     await page.locator(wooCommStorePage.emailInput).fill(email);
        //     await page.waitForSelector(wooCommStorePage.selectFreeShipping);
        //     await page.locator(wooCommStorePage.selectFreeShipping).click();
        //     shipping = await page.locator(wooCommStorePage.selectedShippingName).textContent();
        // }
        chkoutdynamicData.shippingMethod = shipping;
        /* Shipping method is Free Shipping and shipping price is default */
        chkoutdynamicData.shippingPrice = shipping === "Free shipping" ? "$0.00" : shipping;
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        await expect(page).toHaveURL(/checkout/);
        await page.waitForTimeout(2000)
    }

    async fill_paymentInfo(page, context, paymentType) {
        console.log("Step Method :: fill_paymentInfo_and_placeAnOrder")
        await expect(page).toHaveURL(/checkout/);
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType;
        let index = chkoutData.findIndex(item => item.UserType === uType);

            if(context.config.Gateway === "SquareSync"){
                chkoutdynamicData.storePaymentGateway = "SquareSync"
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.inputCcNumber_squaresync).clear()
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.inputCcNumber_squaresync).fill(chkoutData[index].CCNumber)
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.inputExpMonthAndYear_squaresync).clear()
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.inputExpMonthAndYear_squaresync).fill(chkoutData[index].CCDate)
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.cvvInput_squaresync).clear()
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.cvvInput_squaresync).fill(chkoutData[index].CVV)
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.zip_squaresync).clear()
                await page.frameLocator(wooCommStorePage.paymentMethodIframe_squaresync).locator(wooCommStorePage.zip_squaresync).fill(chkoutData[index].Zip)
            }else if(context.config.Gateway === "Braintree"){
                chkoutdynamicData.storePaymentGateway = "Braintree Credit Card"
                await page.locator("li[class='wc_payment_method payment_method_braintree_credit_card']").click({ position: { x: 10, y: 2 } })
                await page.waitForTimeout(2000)
                await page.locator("//input[@id='wc-braintree-credit-card-test-amount']").clear()
                await page.locator("//input[@id='wc-braintree-credit-card-test-amount']").fill((chkoutdynamicData.storeCartTotalInfo.orderTotal).toString())
                await page.frameLocator("#braintree-hosted-field-number").locator("#credit-card-number").fill(chkoutData[index].CCNumber)
                await page.frameLocator("#braintree-hosted-field-expirationDate").locator("#expiration").clear()
                await page.frameLocator("#braintree-hosted-field-expirationDate").locator("#expiration").fill(chkoutData[index].CCDate)
                await page.frameLocator("#braintree-hosted-field-cvv").locator("#cvv").clear()
                await page.frameLocator("#braintree-hosted-field-cvv").locator("#cvv").fill(chkoutData[index].CVV)
            }else if (paymentType === "Credit Card (Stripe)" || context.config.Gateway === "STRIPE") {
                chkoutdynamicData.storePaymentGateway = "Credit Card (Stripe)"
                await page.waitForSelector(wooCommStorePage.paymentMethod_Stripe);
                await page.locator(wooCommStorePage.paymentMethod_Stripe).click();
                if(context.Environment === "PROD" || context.Environment === "PROD_HPOS"){
                    await page.frameLocator(wooCommStorePage.inputCcNumber_iframe2).locator(wooCommStorePage.inputCcNumber_Stripe).fill(chkoutData[index].CCNumber);
                    await page.frameLocator(wooCommStorePage.inputExpMonthAndYear_iframe2).locator(wooCommStorePage.inputExpMonthAndYear_Stripe).fill(chkoutData[index].CCDate)
                    await page.frameLocator(wooCommStorePage.cvvInput_iframe2).locator(wooCommStorePage.cvvInput_Stripe).fill(chkoutData[index].CVV);
                }else{
                    await page.frameLocator(wooCommStorePage.inputCcNumber_iframe).locator(wooCommStorePage.inputCcNumber_Stripe).fill(chkoutData[index].CCNumber);
                    await page.frameLocator(wooCommStorePage.inputExpMonthAndYear_iframe).locator(wooCommStorePage.inputExpMonthAndYear_Stripe).fill(chkoutData[index].CCDate)
                    await page.frameLocator(wooCommStorePage.cvvInput_iframe).locator(wooCommStorePage.cvvInput_Stripe).fill(chkoutData[index].CVV);
                }
            }else{
                chkoutdynamicData.storePaymentGateway = "SkyVerge Authorize.net Debit/Credit Card"
                await page.waitForSelector(wooCommStorePage.paymentMethod_authNet);
                await page.locator(wooCommStorePage.paymentMethod_authNet).click();
                await page.locator(wooCommStorePage.inputCcNumber_authNet).clear()
                await page.locator(wooCommStorePage.inputCcNumber_authNet).fill(chkoutData[index].CCNumber)
                await page.locator(wooCommStorePage.inputExpMonthAndYear_authNet).clear()
                await page.locator(wooCommStorePage.inputExpMonthAndYear_authNet).fill(chkoutData[index].CCDate)
                await page.locator(wooCommStorePage.cvvInput_authNet).clear()
                await page.locator(wooCommStorePage.cvvInput_authNet).fill(chkoutData[index].CVV)
            }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
    }

    async getConnectStore_cartTotalInfo(page, context) {
        console.log("Step Method :: getConnectStore_cartTotalInfo")
        let cartPageOrderTotal, cartPageSubTotal, currencySymbol, cartPageCurrencySymbol, cartPageTaxTotal, cartPageProductTotal;
        cartPageOrderTotal = await page.locator(wooCommStorePage.cartPageTotal).textContent();
        cartPageSubTotal = await page.locator(wooCommStorePage.cartPageSubTotal).textContent();
        cartPageProductTotal = await page.locator(wooCommStorePage.cartItemsTotal).textContent();
        currencySymbol = await page.locator(wooCommStorePage.cartPageSymbol).textContent()
        cartPageCurrencySymbol = currencySymbol.replace(/[\d.,\s]/g, "");
        try {
            cartPageTaxTotal = await page.locator(wooCommStorePage.cartPageTaxRate).textContent();
        } catch (error) {
            console.log("==> No Tax Rate was displayed!!!!")
        }

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const storeCartTotalInfo = {
            "currency": cartPageCurrencySymbol || "",
            "productPrice": Number(cartPageProductTotal?.replace(cartPageCurrencySymbol, '')) || 0,
            "orderTotal": Number(cartPageOrderTotal?.replace(cartPageCurrencySymbol, '')) || 0,
            "subtotal": Number(cartPageSubTotal?.replace(cartPageCurrencySymbol, '')) || 0,
            "tax": Number(cartPageTaxTotal?.replace(cartPageCurrencySymbol, '')) || 0,
        };
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            storeCartTotalInfo
        }, null, 2));
    }

    async placeOrder_VerifyThankYouPage(page, context) {
        try{
            if(context.config.Gateway === "SquareSync"){
                await page.waitForSelector(wooCommStorePage.placeOrderBtn_squaresync);
                await page.locator(wooCommStorePage.placeOrderBtn_squaresync).click();
            }else if(context.config.Gateway === "Braintree"){
                await page.frameLocator("#Cardinal-CCA-IFrame").locator(".input-field").fill("1234")
                await page.frameLocator("#Cardinal-CCA-IFrame").locator("//input[@value='SUBMIT']").click()
            }else{
                await page.waitForSelector(wooCommStorePage.placeOrderBtn_Stripe);
                await page.waitForTimeout(5000)
                await page.locator(wooCommStorePage.placeOrderBtn_Stripe).click();
            }
            await page.waitForURL('**/order-received/**', { timeout: 60000 })
        }catch(error){
            console.log("Trying payment again.....")
            if(context.config.Gateway === "SquareSync"){
                await page.waitForSelector(wooCommStorePage.placeOrderBtn_squaresync);
                await page.locator(wooCommStorePage.placeOrderBtn_squaresync).click();
            }else if(context.config.Gateway === "Braintree"){
                await page.frameLocator("#Cardinal-CCA-IFrame").locator(".input-field").fill("1234")
                await page.frameLocator("#Cardinal-CCA-IFrame").locator("//input[@value='SUBMIT']").click()
            }else{
                await page.waitForSelector(wooCommStorePage.placeOrderBtn_Stripe);
                await page.locator(wooCommStorePage.placeOrderBtn_Stripe).click();
            }
            await page.waitForURL('**/order-received/**', { timeout: 60000 })
        }
        await expect(page).toHaveURL(/order-received/);
        await page.waitForSelector(wooCommStorePage.successPageTitle);
        await expect(page.locator(wooCommStorePage.successPageTitle)).toContainText("Order received");
        await page.waitForSelector(wooCommStorePage.orderSuccessOrderNumber);
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderNumber = await page.locator(wooCommStorePage.orderSuccessOrderNumber).textContent();
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
    }

}

module.exports = new wooCommStore_StandardMethods();