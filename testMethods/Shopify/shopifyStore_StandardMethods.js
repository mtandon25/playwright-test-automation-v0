const {expect} = require('@playwright/test')
const shopifyStorePage = require('../../pageObjects/shopify/shopifyStore_Page')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
const commonMethods = require("../commonMethods")

let itemname, price

class shopifyStore_StandardMethods {

    async addProductToCart_NavigateToCheckout(page, context) {
        console.log("Step Method :: addProductToCart_NavigateTo_ShopifyCheckout")

        await page.waitForURL('**/password')
        await expect(page).toHaveURL(/password/)

        await page.waitForSelector(shopifyStorePage.enterPassword)
        await page.locator(shopifyStorePage.enterPassword).fill(context.config.StorePass)
        await page.locator(shopifyStorePage.enterBtn).click()

        await page.waitForSelector(shopifyStorePage.shopAllBtn)
        await page.locator(shopifyStorePage.shopAllBtn).click()
        await page.waitForURL('**/collections/**')
        await expect(page).toHaveURL(/all/)
        await page.waitForSelector(shopifyStorePage.availableProduct)
        await page.locator(shopifyStorePage.availableProduct).click()
        await page.waitForURL('**/products/**')
        await expect(page).toHaveURL(/products/)
        if(context.Environment==="PROD"){
            await page.waitForSelector(shopifyStorePage.productName2)
            itemname = await page.locator(shopifyStorePage.productName2).textContent()
        }else{
            await page.waitForSelector(shopifyStorePage.productName)
            itemname = await page.locator(shopifyStorePage.productName).textContent()
        }
        
        //Collecting Item name and Price Details
        price = (await page.locator(shopifyStorePage.productPrice).textContent())?.match(/-?\d+(\.\d+)?/g)
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutDynamicData.itemname1 = itemname.trim()
        chkoutDynamicData.price1 = Number(price[0])
        await page.locator(shopifyStorePage.addToCartButton).click()
        await page.waitForSelector(shopifyStorePage.addedToCartMsg)
        await expect(page.locator(shopifyStorePage.addedToCartMsg)).toBeVisible()
        await expect(page.locator(shopifyStorePage.addedToCartMsg)).toContainText('Item added to your cart')
        await page.waitForSelector(shopifyStorePage.cartBtn)
        await page.locator(shopifyStorePage.cartBtn).click()
        await page.waitForURL('**/cart')
        await expect(page).toHaveURL(/cart/)
        if(context.Environment==="PROD"){
            await page.waitForSelector(shopifyStorePage.add_1_QtyBtn)
            await page.locator(shopifyStorePage.add_1_QtyBtn).click()
        }else{
            await page.waitForSelector(shopifyStorePage.add_1_QtyBtn2)
            await page.locator(shopifyStorePage.add_1_QtyBtn2).click()
        }
        await expect(page.locator(shopifyStorePage.total_AddedQty)).toHaveValue("2")
        chkoutDynamicData.productQty = 2
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutDynamicData, null, 2))
        await page.waitForSelector(shopifyStorePage.cartCheckoutBtn)
        await page.locator(shopifyStorePage.cartCheckoutBtn).click()
        await page.waitForURL('**/checkouts/**')
        await expect(page).toHaveURL(/checkouts/)
    }

    async fill_standardCheckoutData(page, context, paymentType) {
        console.log("Step Method :: fill_standardCheckoutData")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let fName = commonMethods.generateRandomText(4)
        let lName = uType.replace(/_/g, "")
        let email = commonMethods.generateRandomEmail(5, uType)
        chkoutdynamicData.name = fName + " " + lName
        chkoutdynamicData.email = email
        chkoutdynamicData.orderType = "WebUI"

        // await page.waitForURL('**/information')
        // await expect(page).toHaveURL(/information/)

        await page.waitForSelector(shopifyStorePage.emailInput)
        await page.locator(shopifyStorePage.emailInput).fill(email)

        if (paymentType === "BOIPS") {
            await page.waitForSelector(shopifyStorePage.selectPickUpMethod)
            await page.locator(shopifyStorePage.selectPickUpMethod).click({ force: true })
            try{
                await page.locator(shopifyStorePage.noPickupMethods).isVisible()
                await page.locator(shopifyStorePage.changeLocation).click()
                await page.waitForTimeout(2000)
                console.log("Adding country and Address!!")
                await page.locator(shopifyStorePage.selectCountry2).selectOption("US")
                await page.waitForTimeout(1000)
                await page.locator(shopifyStorePage.locationAddress).fill("123 William Street")
                await page.waitForTimeout(1000)
                await page.locator(shopifyStorePage.suggestedAddress2).click()
                await page.locator(shopifyStorePage.findStore).click()
            }catch(error){
                console.log("Location was already visible!!")
                console.log(error)
            }
            chkoutdynamicData.orderDeliveryType = "Pick up"
            fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

        } else {
            await page.waitForSelector(shopifyStorePage.selectDeliveryMethod)
            await page.locator(shopifyStorePage.selectDeliveryMethod).click({ force: true })

            await page.waitForSelector(shopifyStorePage.selectCountry)
            await page.locator(shopifyStorePage.selectCountry).selectOption(chkoutData[index].Country)

            await page.waitForSelector(shopifyStorePage.firstNameInput)
            await page.locator(shopifyStorePage.firstNameInput).fill(fName)

            await page.waitForSelector(shopifyStorePage.lastNameInput)
            await page.locator(shopifyStorePage.lastNameInput).fill(lName)

            await page.waitForSelector(shopifyStorePage.addressField1Input)
            await page.locator(shopifyStorePage.addressField1Input).fill(chkoutData[index].Address)

            try {
                await page.waitForTimeout(500)
                await page.waitForSelector(shopifyStorePage.addressSuggestions)
                await page.locator(shopifyStorePage.addressSuggestions).click()
            } catch (error) {
                console.log("Address Suggestions are not displayed")
            }

            if (await page.locator(shopifyStorePage.aptFieldBtn).isVisible()) {
                await page.locator(shopifyStorePage.aptFieldBtn).click()
            }

            await page.waitForSelector(shopifyStorePage.addressField2Input)
            await page.locator(shopifyStorePage.addressField2Input).fill(chkoutData[index].Apt)

            await page.waitForSelector(shopifyStorePage.cityInput)
            await page.locator(shopifyStorePage.cityInput).fill(chkoutData[index].City)

            await page.waitForSelector(shopifyStorePage.selectState)
            await page.locator(shopifyStorePage.selectState).selectOption(chkoutData[index].State)

            await page.waitForSelector(shopifyStorePage.zipcodeInput)
            await page.locator(shopifyStorePage.zipcodeInput).fill(chkoutData[index].Zip)

            // await page.waitForSelector(shopifyStorePage.continueShoppingBtn)
            // await page.locator(shopifyStorePage.continueShoppingBtn).click()
            //
            // await page.waitForURL('**/shipping')
            // await expect(page).toHaveURL(/shipping/)

            chkoutdynamicData.orderDeliveryType = "Ship"
            chkoutdynamicData.shippingMethod = await page.locator(shopifyStorePage.selectedShippingName).textContent()
            /* Shipping method is Free Shipping and shipping price is default */
            const shippingPrice = (await page.locator(shopifyStorePage.selectedShippingCost).textContent())?.replace("US", "");
            chkoutdynamicData.shippingPrice = shippingPrice === "Free" ? "0.00" : shippingPrice
            fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        }

        // await page.waitForSelector(shopifyStorePage.continuePaymentBtn)
        // await page.locator(shopifyStorePage.continuePaymentBtn).click()
        //
        // await page.waitForURL('**/payment')
        // await expect(page).toHaveURL(/payment/)
    }

    async fill_paymentInfo(page, context, paymentType) {
        console.log("Step Method :: fill_paymentInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        if (paymentType === "Credit Card" || paymentType === "BOIPS") {
            chkoutdynamicData.storePaymentGateway = "Credit Card"
            fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        }
        await page.waitForSelector(shopifyStorePage.paymentMethod_CC)
        await page.locator(shopifyStorePage.paymentMethod_CC).click()
        if(context.Environment==="QE2_re"){
            await page.frameLocator(shopifyStorePage.ccIframe_ccNumber).locator(shopifyStorePage.inputCcNumber).fill("4111111111111111")
        }else{
            await page.frameLocator(shopifyStorePage.ccIframe_ccNumber).locator(shopifyStorePage.inputCcNumber).fill("1")
        }
        
        await page.frameLocator(shopifyStorePage.ccIframe_NameOnCard).locator(shopifyStorePage.inputNameOnCard).fill("NoFraud")
        chkoutdynamicData.nameOnPaymentCard = "NoFraud"
        await page.frameLocator(shopifyStorePage.ccIframe_ExpMonthAndYear).locator(shopifyStorePage.inputExpMonthAndYear).fill(chkoutData[index].CCDate)
        await page.frameLocator(shopifyStorePage.ccIframe_cvv).locator(shopifyStorePage.cvvInput).fill(chkoutData[index].CVV)

        if (paymentType === "Credit Card") {
            await page.waitForSelector(shopifyStorePage.billingAddress)
            await page.locator(shopifyStorePage.billingAddress).isVisible()

        } else if (paymentType === "BOIPS") {
            let fName = commonMethods.generateRandomText(4)
            let lName = uType.replace(/_/g, "")
            chkoutdynamicData.name = fName + " " + lName
            chkoutdynamicData.shippingMethod = (await page.locator(shopifyStorePage.selectedPickUpLocation).textContent())?.split(",")[0]
            chkoutdynamicData.shippingPrice = "$0.00"
            chkoutdynamicData.pickUpPrice = 0

            await page.waitForSelector(shopifyStorePage.selectCountry)
            await page.locator(shopifyStorePage.selectCountry).selectOption(chkoutData[index].Country)

            await page.waitForSelector(shopifyStorePage.firstNameInput)
            await page.locator(shopifyStorePage.firstNameInput).fill(fName)

            await page.waitForSelector(shopifyStorePage.lastNameInput)
            await page.locator(shopifyStorePage.lastNameInput).fill(lName)

            fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))

            await page.waitForSelector(shopifyStorePage.addressField1Input)
            await page.locator(shopifyStorePage.addressField1Input).fill(chkoutData[index].Address)

            try {
                await page.waitForTimeout(500)
                await page.waitForSelector(shopifyStorePage.addressSuggestions)
                await page.locator(shopifyStorePage.addressSuggestions).click()
            } catch (error) {
                console.log("Address Suggestions are not displayed")
            }

            if (await page.locator(shopifyStorePage.aptFieldBtn).isVisible()) {
                await page.locator(shopifyStorePage.aptFieldBtn).click()
            }

            await page.waitForSelector(shopifyStorePage.addressField2Input)
            await page.locator(shopifyStorePage.addressField2Input).fill(chkoutData[index].Apt)

            await page.waitForSelector(shopifyStorePage.cityInput)
            await page.locator(shopifyStorePage.cityInput).fill(chkoutData[index].City)

            await page.waitForSelector(shopifyStorePage.selectState)
            await page.locator(shopifyStorePage.selectState).selectOption(chkoutData[index].State)

            await page.waitForSelector(shopifyStorePage.zipcodeInput)
            await page.locator(shopifyStorePage.zipcodeInput).fill(chkoutData[index].Zip)
        }
    }

    async getConnectStore_cartTotalInfo(page, context) {
        console.log("Step Method :: getConnectStore_cartTotalInfo")
        /*wait for order total to get updated properly */
        await page.waitForTimeout(2000)
        let cartPageOrderTotal, cartPageSubTotal, currencySymbol, cartPageCurrencySymbol, cartPageTaxTotal
        cartPageOrderTotal = await page.locator(shopifyStorePage.cartTotal).textContent()
        cartPageSubTotal = await page.locator(shopifyStorePage.cartSubTotal).textContent()
        cartPageTaxTotal = await page.locator(shopifyStorePage.taxTotal).textContent()
        currencySymbol = await page.locator(shopifyStorePage.currencyCode).textContent()
        cartPageCurrencySymbol = currencySymbol === "USD" ? "$" : currencySymbol

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const storeCartTotalInfo = {
            "currency": cartPageCurrencySymbol || "",
            "subtotal": Number(cartPageSubTotal?.replace(/[^0-9.]/g, '')) || "",
            "tax": Number(cartPageTaxTotal?.replace(/[^0-9.]/g, '')) || "",
            "orderTotal": Number(cartPageOrderTotal?.replace(/[^0-9.]/g, '')) || "",
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            storeCartTotalInfo
        }, null, 2))
    }

    async clickOnPayNow_placeOrder(page, context) {
        console.log("Step Method :: clickOnPayNow_placeOrder")
        await page.waitForSelector(shopifyStorePage.payNowBtn)
        await page.waitForTimeout(3000)
        try {
            await page.locator(shopifyStorePage.payNowBtn).click()
            await page.waitForTimeout(1000)
            await page.waitForSelector(shopifyStorePage.orderConfirmationNumber)
        } catch (error) {
            await page.locator(shopifyStorePage.payNowBtn).click()
            await page.waitForTimeout(2000)
            await page.waitForSelector(shopifyStorePage.orderConfirmationNumber)
        }
    }

    async payNow_placeCrossSellOrder(page, context) {
        console.log("Step Method :: payNow_placeCrossSellOrder")
        await page.waitForTimeout(3000)
        await page.waitForSelector(shopifyStorePage.discountedOffer_PayNowBtn)
        await page.locator(shopifyStorePage.discountedOffer_PayNowBtn).click()
        await page.waitForTimeout(5000)

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderConfirmationNumber = (await page.locator(shopifyStorePage.orderConfirmationNumber).textContent()).replace("You’ve paid for your order.", "").replace("Confirmation #", "").replace('View order confirmation ›', '')
        await page.locator(shopifyStorePage.viewOrderConfirmation).click()
        // if(context.Environment==="QE1" || context.Environment==="QE2"){
        //     await page.waitForURL('**/thank-you')
        //     await expect(page).toHaveURL(/thank-you/)
        // }else{
        //     await page.waitForURL('**/thank_you')
        //     await expect(page).toHaveURL(/thank_you/)
        // }
        // await page.waitForURL('**/thank-you')
        // await expect(page).toHaveURL(/thank-you/)
        await page.waitForSelector(shopifyStorePage.thankYou_title)
        await expect(page.locator(shopifyStorePage.thankYou_title)).toContainText("Thank you,")

        // const noOffer_ThankYouPage = (await page.locator(shopifyStorePage.orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ').replace("Visa ending with 1111 - $", "")
        // const cross_sell_offer_paymentMethod_ThankYouPage = (await page.locator(shopifyStorePage.discounted_orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ').replace("Visa ending with 1111 - $", "")

        // if(context.Environment==="QE1" || context.Environment==="QE2"){
        //     await page.reload();
        //     chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage2).textContent())?.trim().replace('Order ', '')
        //     await page.reload();
        // }else{
        //     chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage).textContent())?.trim().replace('Order ', '')
        //     chkoutdynamicData.paymentCapturedMessage_ThankYouPage = (await page.locator(shopifyStorePage.orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ')
        // }
        await page.reload();
        chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage2).textContent())?.trim().replace('Order ', '')
        await page.reload();
        // chkoutdynamicData.paymentCaptured_IntialMessage = (await page.locator(shopifyStorePage.orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ')
        // chkoutdynamicData.paymentCaptured_IntialAmount = Number(parseFloat(noOffer_ThankYouPage).toFixed(2))
        // chkoutdynamicData.paymentCaptured_SecondMessage = (await page.locator(shopifyStorePage.discounted_orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ')
        // chkoutdynamicData.paymentCaptured_SecondAmount = Number(parseFloat(cross_sell_offer_paymentMethod_ThankYouPage).toFixed(2))
        // chkoutdynamicData.paymentCapturedMessage_ThankYouPage = "Visa ending with 1111 - $" + Number(parseFloat(Number(noOffer_ThankYouPage) + Number(cross_sell_offer_paymentMethod_ThankYouPage)).toFixed(2))

        let thankYouPage_ProductTotal = await page.locator(shopifyStorePage.thankYouPage_item2_discounted).textContent()
        let thankYouPage_SubTotal = await page.locator(shopifyStorePage.thankYouPage_SubTotal).textContent()
        let thankYouPage_TaxTotal = await page.locator(shopifyStorePage.thankYouPage_taxTotal).textContent()
        let thankYouPage_OrderTotal = await page.locator(shopifyStorePage.thankYouPage_Total).textContent()
        let thankYouPage_shippingTotal = (await page.locator(shopifyStorePage.thankYouPage_shippingTotal).textContent()).trim()

        chkoutdynamicData.price2 = Number(parseFloat(thankYouPage_ProductTotal?.replace(/[^0-9.]/g, '')).toFixed(2))
        chkoutdynamicData.storeCartTotalInfo.subtotal = Number(parseFloat(thankYouPage_SubTotal?.replace(/[^0-9.]/g, '')).toFixed(2))
        chkoutdynamicData.storeCartTotalInfo.orderTotal = Number(parseFloat(thankYouPage_OrderTotal?.replace(/[^0-9.]/g, '')).toFixed(2))
        chkoutdynamicData.storeCartTotalInfo.tax = Number(parseFloat(thankYouPage_TaxTotal?.replace(/[^0-9.]/g, '')).toFixed(2))
        chkoutdynamicData.shippingPriceUpdated = thankYouPage_shippingTotal === "Free" ? 0 : thankYouPage_shippingTotal
        chkoutdynamicData.purchaseType = "Upsell & Cross Sell"

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async Order_verifyThankYouPage(page, context) {
        console.log("Step Method :: Order_verifyThankYouPage")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderConfirmationNumber = (await page.locator(shopifyStorePage.orderConfirmationNumber).textContent())?.replace("You’ve paid for your order.", "").replace("Confirmation #", "").replace('View order confirmation ›', '')
        await page.locator(shopifyStorePage.viewOrderConfirmation).click()
        // if(context.Environment==="QE1" || context.Environment==="QE2"){
        //     await page.waitForURL('**/thank-you')
        //     await expect(page).toHaveURL(/thank-you/)
        // }else{
        //     await page.waitForURL('**/thank_you')
        //     await expect(page).toHaveURL(/thank_you/)
        // }
        // await page.waitForURL('**/thank-you')
        // await expect(page).toHaveURL(/thank-you/)
        
        if (await page.locator(shopifyStorePage.oneTimeOfferPopUp).isVisible()) {
            await page.locator(shopifyStorePage.oneTimeOfferPopUpCloseBtn).click()
        }
        await page.waitForSelector(shopifyStorePage.thankYou_title)
        await expect(page.locator(shopifyStorePage.thankYou_title)).toContainText("Thank you,")
        // if(context.Environment==="QE1" || context.Environment==="QE2"){
        //     await page.reload();
        //     chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage2).textContent())?.trim().replace('Order ', '')
        // }else{
        //     chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage).textContent())?.trim().replace('Order ', '')
        //     chkoutdynamicData.paymentCapturedMessage_ThankYouPage = (await page.locator(shopifyStorePage.orderConfirmation_paymentMethod).textContent())?.trim().replace(/^\s+/gm, '').replace(/\s+/g, ' ')
        // }
        await page.reload();
        chkoutdynamicData.orderNumber = (await page.locator(shopifyStorePage.orderNumber_thankYouPage2).textContent())?.trim().replace('Order ', '')
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async Order_api(page, context, paymentType){

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let fName = commonMethods.generateRandomText(4)
        let lName = uType.replace(/_/g, "")
        let email = commonMethods.generateRandomEmail(5, uType)
        chkoutdynamicData.name = fName + " " + lName
        chkoutdynamicData.email = email
        chkoutdynamicData.orderType = "API"

        let ApiBodyData={
            "order": {
             "line_items":[{
                "title":"Big Brown Bear Boots",
                "price":10,
                "grams":"1300",
                "quantity":1,
                "tax_lines":[{
                    "price": 1,
                    "rate":0.1,
                    "title":"State tax" }]
                }],
                "customer": {
                "first_name": fName,
                "last_name": lName,
                "email": email
                },
                "billing_address": {
                "first_name": fName,
                "last_name": lName,
                "address1": chkoutData[index].Address,
                "address2": chkoutData[index].Apt,
                "city": chkoutData[index].City,
                "province": chkoutData[index].State,
                "country": chkoutData[index].Country,
                "zip": chkoutData[index].Zip
                },
                "shipping_address": {
                "first_name": fName,
                "last_name": lName,
                "address1": chkoutData[index].Address,
                "address2": chkoutData[index].Apt,
                "city": chkoutData[index].City,
                "province": chkoutData[index].State,
                "country": chkoutData[index].Country,
                "zip": chkoutData[index].Zip
                },
                "email": email,
                "transactions": [
                {
                    "kind": 'authorization',
                    "status": 'success',
                    "amount": 21.0,         
                    "currency": "USD"
                },
                ],
                "financial_status": 'authorized',
                "shipping_lines": [{
                    "title": "Economy",
                    "price": 10.00,
                    "code": "Economy"
                }]
            }
        }

        const response = await page.request.post(`${context.config.baseUrl}/admin/api/2025-07/orders.json`, {
            headers: {
                'X-Shopify-Access-Token': context.config.shopifyAccessToken,
                'Content-Type': 'application/json',
            },
            data: ApiBodyData
        })
        await expect(response.status()).toBe(201)
        const data = await response.json()
        chkoutdynamicData.shippingPrice = "10.00"
        chkoutdynamicData.shippingMethod = "Economy"
        chkoutdynamicData.orderNumber = data.order.name
        chkoutdynamicData.orderConfirmationNumber = data.order.confirmation_number
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

    }
}

module.exports = new shopifyStore_StandardMethods()