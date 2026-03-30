const {expect} = require('@playwright/test')
const bigCommStandardPage = require('../../pageObjects/bigcommerce/bigCommStandard_Page')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const commonMethods = require("../commonMethods")
let itemname, price


class bigCommStore_StandardMethods {

    async addProductToCart_NavigateToCheckout(page, context) {
        console.log("Step Method :: addProductToCart_NavigateTo_BigComm_StandardCheckout")

        await page.waitForSelector(bigCommStandardPage.shopAllBtn)
        await page.locator(bigCommStandardPage.shopAllBtn).click()

        await page.waitForURL('**/shop-all/**')
        await expect(page).toHaveURL(/shop-all/)

        const productNumber = 2
        await page.waitForSelector(bigCommStandardPage.availableProductsList)
        itemname = await page.locator(bigCommStandardPage.productName_productsList).nth(productNumber).textContent()
        try{
            price = await page.locator(bigCommStandardPage.productPrice_productsList).nth(productNumber).textContent()
        }catch(error){
            price = await page.locator(bigCommStandardPage.productPrice_productsList2).nth(productNumber).textContent()
        }
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutDynamicData.itemname1 = itemname.trim()
        chkoutDynamicData.price1 = Number(parseFloat(price.replace('$', '')).toFixed(2))

        await page.locator(bigCommStandardPage.availableProductsList).nth(productNumber).hover()
        await page.locator(bigCommStandardPage.addToCartBtn_productsList).nth(productNumber).click()

        await page.waitForURL('**/cart**')
        await expect(page).toHaveURL(/cart/)

        await page.waitForSelector(bigCommStandardPage.increaseCartQty)
        await page.locator(bigCommStandardPage.increaseCartQty).click()
        chkoutDynamicData.itemQty = 2
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutDynamicData, null, 2))

        await page.waitForSelector(bigCommStandardPage.checkoutBtn)
        await page.locator(bigCommStandardPage.checkoutBtn).click()

        await page.waitForURL('**/checkout')
        await expect(page).toHaveURL(/checkout/)

        await page.waitForSelector(bigCommStandardPage.checkoutPageHeader)
        await expect(page.locator(bigCommStandardPage.checkoutPageHeader)).toBeVisible()
        await expect(page.locator(bigCommStandardPage.checkoutPageHeader)).toContainText('NoFraud')
        await expect(page.locator(bigCommStandardPage.checkoutPageHeader)).toContainText('Standard')

    }

    async fill_standardCheckoutData(page, context) {
        console.log("Step Method :: fill_standardCheckoutData")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let fName = commonMethods.generateRandomText(4)
        let lName = uType.replace(/_/g, "")
        let email = commonMethods.generateRandomEmail(5, uType)
        chkoutdynamicData.name = fName + " " + lName
        chkoutdynamicData.email = email

        await page.waitForURL('**/checkout')
        await expect(page).toHaveURL(/checkout/)

        await page.waitForSelector(bigCommStandardPage.emailInput)
        await page.locator(bigCommStandardPage.emailInput).fill(email)

        await page.waitForSelector(bigCommStandardPage.continueBtn_email)
        await page.locator(bigCommStandardPage.continueBtn_email).click()
        await page.waitForTimeout(2500)

        await page.waitForSelector(bigCommStandardPage.firstNameInput)
        await page.locator(bigCommStandardPage.firstNameInput).fill(fName)
        await page.waitForTimeout(500)

        await page.waitForSelector(bigCommStandardPage.lastNameInput)
        await page.locator(bigCommStandardPage.lastNameInput).fill(lName)
        await page.waitForTimeout(500)
        
        // await page.waitForSelector(bigCommStandardPage.companyNameInput)
        // await page.locator(bigCommStandardPage.companyNameInput).fill(chkoutData[index].Company)

        // await page.waitForSelector(bigCommStandardPage.phoneNumberInput)
        // await page.locator(bigCommStandardPage.phoneNumberInput).fill(chkoutData[index].PhoneNumber)

        await page.waitForSelector(bigCommStandardPage.addressField1Input)
        await page.locator(bigCommStandardPage.addressField1Input).fill(chkoutData[index].Address)

        await page.waitForSelector(bigCommStandardPage.aptInput)
        await page.locator(bigCommStandardPage.aptInput).fill(chkoutData[index].Apt)

        await page.waitForSelector(bigCommStandardPage.cityInput)
        await page.locator(bigCommStandardPage.cityInput).fill(chkoutData[index].City)

        await page.waitForSelector(bigCommStandardPage.countrySelectInput)
        await page.locator(bigCommStandardPage.countrySelectInput).selectOption(chkoutData[index].Country)

        await page.waitForSelector(bigCommStandardPage.stateSelectInput)
        await page.locator(bigCommStandardPage.stateSelectInput).selectOption(chkoutData[index].State)

        await page.waitForSelector(bigCommStandardPage.postalCodeInput)
        await page.locator(bigCommStandardPage.postalCodeInput).fill(chkoutData[index].Zip)

        await page.waitForTimeout(1000)

        await page.waitForSelector(bigCommStandardPage.billingSameAsShippingAddressInput)
        await expect(page.locator(bigCommStandardPage.billingSameAsShippingAddressInput)).toHaveValue("true")

        await page.waitForTimeout(2000)

        /* Shipping method is Free Shipping and shipping price is default */
        chkoutdynamicData.shippingMethod = await page.locator(bigCommStandardPage.selectedShippingMethod).textContent()
        chkoutdynamicData.shippingPrice = await page.locator(bigCommStandardPage.selectedShippingPrice).textContent()
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

        await page.waitForSelector(bigCommStandardPage.continueBtn_payment)
        await page.locator(bigCommStandardPage.continueBtn_payment).click()
        await page.waitForTimeout(1000)
    }

    async fill_paymentInfo(page, context, paymentType) {
        console.log("Step Method :: fill_paymentInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        await page.waitForURL('**/checkout')
        await expect(page).toHaveURL(/checkout/)

        if (paymentType === "Cash on Delivery") {
            chkoutdynamicData.storePaymentGateway = "cod"
            chkoutdynamicData.storePaymentType = paymentType
            await page.waitForSelector(bigCommStandardPage.cod_paymentMethod)
            await page.locator(bigCommStandardPage.cod_paymentMethod).click()

            await page.waitForSelector(bigCommStandardPage.paymentMethodSelected)
            await expect(page.locator(bigCommStandardPage.paymentMethodSelected)).toContainText(paymentType)

        } else {
            chkoutdynamicData.storePaymentGateway = paymentType
            await page.waitForSelector(bigCommStandardPage.paymentMethodSelected)
            const selectedPaymentMethod = await page.locator(bigCommStandardPage.paymentMethodSelected).textContent()
            if (paymentType === "Credit Card") {
                if (selectedPaymentMethod !== "Credit Card") {
                    await page.waitForSelector(bigCommStandardPage.creditCard_paymentMethod)
                    await page.locator(bigCommStandardPage.creditCard_paymentMethod).click()
                }
                await expect(page.locator(bigCommStandardPage.paymentMethodSelected)).toContainText(paymentType)
                await page.frameLocator(bigCommStandardPage.ccIframe).locator(bigCommStandardPage.inputCcNumber).fill(chkoutData[index].CCNumber)
                await page.frameLocator(bigCommStandardPage.ccIframe).locator(bigCommStandardPage.inputExpMonthAndYear).fill(chkoutData[index].CCDate)
                await page.frameLocator(bigCommStandardPage.ccIframe).locator(bigCommStandardPage.cvvInput).fill(chkoutData[index].CVV)
            }
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async getConnectStore_cartTotalInfo(page, context) {
        console.log("Step Method :: getConnectStore_cartTotalInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        let cartPageDiscountTotal, cartPageTaxTotal, cartPageOrderTotal, cartPageSubTotal, cartPageProductTotal,
            currencySymbol, cartPageCurrencySymbol
        cartPageProductTotal = await page.locator(bigCommStandardPage.cartProductsTotal).textContent()
        cartPageSubTotal = await page.locator(bigCommStandardPage.cartSubTotal).textContent()
        cartPageOrderTotal = await page.locator(bigCommStandardPage.cartTotal).textContent()
        currencySymbol = await page.locator(bigCommStandardPage.currencyCode).textContent()
        cartPageCurrencySymbol = currencySymbol.includes("(USD)") ? "$" : currencySymbol

        try {
            cartPageTaxTotal = await page.locator(bigCommStandardPage.taxTotal).textContent()
            chkoutdynamicData.taxApplied = true
        } catch (error) {
            console.log("==> No Tax is applied")
            chkoutdynamicData.taxApplied = false
        }

        try {
            cartPageDiscountTotal = await page.locator(bigCommStandardPage.discountTotal).textContent()
            chkoutdynamicData.discountApplied = true
        } catch (error) {
            console.log("==> No Discount is applied")
            chkoutdynamicData.discountApplied = false
        }

        const storeCartTotalInfo = {
            "currency": cartPageCurrencySymbol || "",
            "productPrice": Number(parseFloat(cartPageProductTotal?.replace(/[^0-9.]/g, '')).toFixed(2)) || "",
            "subtotal": Number(parseFloat(cartPageSubTotal?.replace(/[^0-9.]/g, '')).toFixed(2)) || "",
            "discountTotal": Number(parseFloat(cartPageDiscountTotal?.replace(/[^0-9.]/g, '')).toFixed(2)) || "",
            "tax": Number(parseFloat(cartPageTaxTotal?.replace(/[^0-9.]/g, '')).toFixed(2)) || "",
            "orderTotal": Number(parseFloat(cartPageOrderTotal?.replace(/[^0-9.]/g, '')).toFixed(2)) || "",
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            storeCartTotalInfo
        }, null, 2))
    }

    async clickOnPayNow_placeOrder(page, context) {
        console.log("Step Method :: clickOnPayNow_placeOrder")
        await page.waitForSelector(bigCommStandardPage.placeOrderBtn)
        await page.waitForTimeout(2000)
        try {
            await page.locator(bigCommStandardPage.placeOrderBtn).click()
            await page.waitForTimeout(1000)
            await page.waitForURL('**/order-confirmation')
        } catch (error) {
            await page.locator(bigCommStandardPage.placeOrderBtn).click()
            await page.waitForTimeout(2000)
        }
    }

    async Order_verifyThankYouPage(page, context) {
        console.log("Step Method :: Order_verifyThankYouPage")

        await page.waitForURL('**/order-confirmation')
        await expect(page).toHaveURL(/order-confirmation/)

        await page.waitForSelector(bigCommStandardPage.orderCNF_msg)
        await expect(page.locator(bigCommStandardPage.orderCNF_msg)).toBeVisible()
        await expect(page.locator(bigCommStandardPage.orderCNF_msg)).toContainText("Thank you")

        await page.waitForSelector(bigCommStandardPage.orderNumber_thankYouPage)
        await expect(page.locator(bigCommStandardPage.orderNumber_thankYouPage)).toBeVisible()

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderNumber = await page.locator(bigCommStandardPage.orderNumber_thankYouPage).textContent()
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async addRechargeProductToCart_NavigateToCheckout(page, context) {
        console.log("Step Method :: addRechargeProductToCart_NavigateToCheckout")
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        await page.waitForSelector(bigCommStandardPage.shopAllBtn)
        await page.locator(bigCommStandardPage.shopAllBtn).click()

        await page.waitForURL('**/shop-all/**')
        await expect(page).toHaveURL(/shop-all/)

        await page.waitForSelector(bigCommStandardPage.rechargeProductName)
        itemname = await page.locator(bigCommStandardPage.rechargeProductName).textContent()
        try{
            price = await page.locator(bigCommStandardPage.rechargeProductPrice).textContent()
        }catch(error){
            price = await page.locator(bigCommStandardPage.rechargeProductPrice2).textContent()
        }
        chkoutDynamicData.itemname1 = itemname.trim()
        chkoutDynamicData.price1 = Number(parseFloat(price.replace('$', '')).toFixed(2))

        await page.waitForSelector(bigCommStandardPage.rechargeProductQuickView)
        await page.locator(bigCommStandardPage.rechargeProductQuickView).hover()
        await page.locator(bigCommStandardPage.rechargeProductQuickView).click()

        await page.waitForSelector(bigCommStandardPage.rechargeProduct_AddToCart)
        await page.locator(bigCommStandardPage.rechargeProduct_AddToCart).click()

        await page.waitForSelector(bigCommStandardPage.rechargeProduct_proceedToCheckout)
        await page.locator(bigCommStandardPage.rechargeProduct_proceedToCheckout).click()

        await page.waitForURL('**/r/**')
        await expect(page).toHaveURL(/r/)
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutDynamicData, null, 2))
    }

    async fill_standardCheckoutData_RechargeProduct(page, context) {
        console.log("Step Method :: fill_standardCheckoutData")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let fName = commonMethods.generateRandomText(4)
        let lName = uType.replace(/_/g, "")
        let email = commonMethods.generateRandomEmail(5, uType)
        chkoutdynamicData.name = fName + " " + lName
        chkoutdynamicData.email = email
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))

        await page.waitForSelector(bigCommStandardPage.emailInput_recharge)
        await page.locator(bigCommStandardPage.emailInput_recharge).fill(email)
        await page.waitForTimeout(500)

        await page.waitForSelector(bigCommStandardPage.firstNameInput_recharge)
        await page.locator(bigCommStandardPage.firstNameInput_recharge).fill(fName)
        await page.waitForTimeout(500)

        await page.waitForSelector(bigCommStandardPage.lastNameInput_recharge)
        await page.locator(bigCommStandardPage.lastNameInput_recharge).fill(lName)
        await page.waitForTimeout(500)

        await page.waitForSelector(bigCommStandardPage.addressField1Input_recharge)
        await page.locator(bigCommStandardPage.addressField1Input_recharge).fill(chkoutData[index].Address)

        await page.waitForSelector(bigCommStandardPage.aptInput_recharge)
        await page.locator(bigCommStandardPage.aptInput_recharge).fill(chkoutData[index].Apt)

        await page.waitForSelector(bigCommStandardPage.cityInput_recharge)
        await page.locator(bigCommStandardPage.cityInput_recharge).fill(chkoutData[index].City)

        await page.waitForSelector(bigCommStandardPage.countrySelectInput_recharge)
        await page.locator(bigCommStandardPage.countrySelectInput_recharge).selectOption(chkoutData[index].Country)

        await page.waitForSelector(bigCommStandardPage.stateSelectInput_recharge)
        await page.locator(bigCommStandardPage.stateSelectInput_recharge).selectOption(chkoutData[index].State)

        await page.waitForSelector(bigCommStandardPage.postalCodeInput_recharge)
        await page.locator(bigCommStandardPage.postalCodeInput_recharge).fill(chkoutData[index].Zip)

        await page.waitForSelector(bigCommStandardPage.phoneNumberInput_recharge)
        await page.locator(bigCommStandardPage.phoneNumberInput_recharge).fill(chkoutData[index].PhoneNumber)

        await page.waitForSelector(bigCommStandardPage.continueButton_recharge)
        await page.locator(bigCommStandardPage.continueButton_recharge).click()
        await page.waitForTimeout(2000)

        await page.waitForURL('**/pay/**')
        await expect(page).toHaveURL(/pay/)
    }

    async getConnectStore_cartTotalInfoRechargeProduct(page, context) {
        console.log("Step Method :: getConnectStore_cartTotalInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        await expect(page).toHaveURL(/pay/)

        /* Collecting Details of Order */
        chkoutdynamicData.shippingMethod = null
        chkoutdynamicData.shippingPrice = await page.locator(bigCommStandardPage.shippingPrice_recharge).textContent()
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

        let cartPageTaxTotal, cartPageOrderTotal, cartPageSubTotal, cartPageProductTotal, currencySymbol,
            cartPageCurrencySymbol
        cartPageProductTotal = await page.locator(bigCommStandardPage.cartProductsTotal_recharge).textContent()
        cartPageSubTotal = await page.locator(bigCommStandardPage.cartSubTotal_recharge).textContent()
        cartPageOrderTotal = await page.locator(bigCommStandardPage.cartTotal_recharge).textContent()
        currencySymbol = await page.locator(bigCommStandardPage.currencyCode_recharge).textContent()
        cartPageCurrencySymbol = currencySymbol.includes("USD") ? "$" : currencySymbol

        try {
            cartPageTaxTotal = await page.locator(bigCommStandardPage.taxTotal_recharge).textContent()
            chkoutdynamicData.taxApplied = true
        } catch (error) {
            console.log("==> No Tax is applied")
            chkoutdynamicData.taxApplied = false
        }

        const storeCartTotalInfo = {
            "currency": cartPageCurrencySymbol || "",
            "productPrice": Number(cartPageProductTotal?.replace(cartPageCurrencySymbol, '')) || "",
            "subtotal": Number(cartPageSubTotal?.replace(cartPageCurrencySymbol, '')) || "",
            "tax": Number(cartPageTaxTotal?.replace(cartPageCurrencySymbol, '')) || "",
            "orderTotal": Number(cartPageOrderTotal?.replace(cartPageCurrencySymbol, '')) || "",
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            storeCartTotalInfo
        }, null, 2))
    }

    async fill_paymentInfo_RechargeProduct(page, context, paymentType) {
        console.log("Step Method :: fill_paymentInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        await page.waitForURL('**/pay/**')
        await expect(page).toHaveURL(/pay/)

        if (paymentType === "Credit Card") {
            chkoutdynamicData.storePaymentGateway = paymentType
            await page.waitForSelector(bigCommStandardPage.selectedPayment)
            await expect(page.locator(bigCommStandardPage.selectedPayment)).toBeChecked()
            chkoutdynamicData.nameOnCard = "RechargePaymentUser"
            await page.locator(bigCommStandardPage.nameOnCard_recharge).clear()
            await page.locator(bigCommStandardPage.nameOnCard_recharge).fill("RechargePaymentUser")
            await page.frameLocator(bigCommStandardPage.inputCcNumberIframe_recharge).locator(bigCommStandardPage.inputCcNumber_recharge).fill(chkoutData[index].CCNumber)
            await page.frameLocator(bigCommStandardPage.inputExpMonthAndYearIframe_recharge).locator(bigCommStandardPage.inputExpMonthAndYear_recharge).fill(chkoutData[index].CCDate)
            await page.frameLocator(bigCommStandardPage.cvvIframe_recharge).locator(bigCommStandardPage.cvvInput_recharge).fill(chkoutData[index].CVV)
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async clickOnPayNow_placeOrderAndVerifyThankYouPage_rechargeOrder(page, context) {
        console.log("Step Method :: clickOnPayNow_placeOrderAndVerifyThankYouPage_rechargeOrder")
        await page.waitForSelector(bigCommStandardPage.placeOrderBtn_recharge)
        try {
            await page.locator(bigCommStandardPage.placeOrderBtn_recharge).click()
            await page.waitForTimeout(1000)
            await page.waitForURL('**/thanks/**')
        } catch (error) {
            await page.locator(bigCommStandardPage.placeOrderBtn_recharge).click()
            await page.waitForTimeout(2000)
        }
        await page.waitForURL('**/thanks/**')
        await expect(page).toHaveURL(/thanks/)

        await page.waitForSelector(bigCommStandardPage.orderCNF_msg_rechargeOrder)
        await expect(page.locator(bigCommStandardPage.orderCNF_msg_rechargeOrder)).toBeVisible()
        await expect(page.locator(bigCommStandardPage.orderCNF_msg_rechargeOrder)).toContainText("Thank you for your purchase")

        try {
            await page.waitForTimeout(3000)
            await page.reload()
            await page.waitForSelector(bigCommStandardPage.orderNumber_rechargeOrder)
        } catch (error) {
            await page.waitForTimeout(2000)
            await page.reload()
        }

        await page.waitForSelector(bigCommStandardPage.orderNumber_rechargeOrder)
        await expect(page.locator(bigCommStandardPage.orderNumber_rechargeOrder)).toBeVisible()

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderNumber = (await page.locator(bigCommStandardPage.orderNumber_rechargeOrder).textContent())?.replace('Order #', '')
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

}

module.exports = new bigCommStore_StandardMethods()