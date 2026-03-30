const {expect} = require('@playwright/test')
const checkoutMethods = require('../Checkout/NF_CheckoutMethods')
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')
const magentoStorePage = require('../../pageObjects/magento/magentoStore_Page')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json")
let itemname, price


class checkoutStore_methods {

    async addProduct_ToCart_FromAllProductsPage(page, context) {
        console.log("Step Method :: addProduct_ToCart_FromAllProductsPage")
        await page.locator(magentoStorePage.gearProductTab).hover()
        await page.locator(magentoStorePage.bagsTabButton).click()

        //adding product to cart from all products page, the nth(listed item number)
        let productNumber = 3
        await page.waitForSelector(magentoStorePage.selectedBag)
        await page.locator(magentoStorePage.selectedBag).nth(productNumber).hover()
        await page.locator(magentoStorePage.addToCartButtonAllItemsPage).nth(productNumber).click()

        //Collecting Item name and Price Details
        itemname = await page.locator(magentoStorePage.productName_allItemsPage).nth(productNumber).textContent()
        price = await page.locator(magentoStorePage.productPrice_allItemsPage).nth(productNumber).textContent()
        const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
        itemdata.itemname1 = itemname.trim()
        itemdata.price1 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2))
        await page.waitForTimeout(3000)
        // await page.waitForSelector(magentoStorePage.addedToCartSuccessfulMsg)
        // await expect(page.locator(magentoStorePage.addedToCartSuccessfulMsg)).toBeVisible()
    }


    async addProduct_ToCart_FromProductIndexPage(page, context) {
        console.log("Step Method :: addProduct_ToCart_FromProductIndexPage")
        let productNumber = 4
        await page.waitForSelector(magentoStorePage.selectedBag)
        await page.locator(magentoStorePage.selectedBag).nth(productNumber).click()
        await page.waitForSelector(magentoStorePage.addToCartButton)
        await page.locator(magentoStorePage.addToCartButton).isVisible()
        //Collecting Item name and Price Details
        itemname = await page.locator(magentoStorePage.selectedItemName).textContent()
        price = await page.locator(magentoStorePage.selectedItemFinalPrice).textContent()
        const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
        itemdata.itemname2 = itemname.trim()
        itemdata.price2 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2))
        await page.locator(magentoStorePage.addToCartButton).click()
        await page.waitForSelector(magentoStorePage.addedToCartSuccessfulMsg)
        await expect(page.locator(magentoStorePage.addedToCartSuccessfulMsg)).toBeVisible()
    }


    async openCheckoutIframe_CartIcon(page, context) {
        console.log("Step Method :: openCheckoutIframe_CartIcon")
        await page.waitForSelector(magentoStorePage.cartIconBtn)
        await expect(page.locator(magentoStorePage.cartIconBtn)).toBeVisible()
        await page.locator(magentoStorePage.cartIconBtn).click()
        await page.waitForSelector(magentoStorePage.cartIconProceedToCheckoutBtn)
        await expect(page.locator(magentoStorePage.cartIconProceedToCheckoutBtn)).toBeVisible()
        await page.locator(magentoStorePage.cartIconProceedToCheckoutBtn).click()
        //if it's giving timeout exception for iframe, try catch will add wait time automatically
        try {
            await page.waitForTimeout(1000)
            await page.waitForSelector('iframe[title="NoFraud Checkout"]')
        } catch (error) {
            await page.waitForTimeout(3000)
        }
        console.log('==> Iframe opened from cart page')
    }

    async navigateTo_ShoppingCartPage(page, context) {
        console.log("Step Method :: navigateTo_ShoppingCartPage")
        console.log('==> navigating to shopping cart page')
        await page.waitForSelector(magentoStorePage.shoppingCartBtn)
        await expect(page.locator(magentoStorePage.shoppingCartBtn)).toBeVisible()
        await page.locator(magentoStorePage.shoppingCartBtn).click()
        await page.waitForURL('**/cart/')
        await expect(page).toHaveURL(/cart/)
    }


    async openCheckoutIframe_CartPage(page, context) {
        console.log("Step Method :: openCheckoutIframe_CartPage")
        await this.navigateTo_ShoppingCartPage(page)
        console.log('==> opening iframe from shopping cart page proceed checkout button')
        await expect(page).toHaveURL(/cart/)
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        if (context.Environment !== "PROD" &&
            uType !== "returning_guest_good_buyer" &&
            uType !== "returning_guest_good_buyer_update" &&
            context.Platform !== "AdobeCC") {
            await page.locator(magentoStorePage.shippingProtectionBtn).click()
        }
        await page.waitForSelector(magentoStorePage.shoppingCartPageProceedToCheckoutBtn)
        await expect(page.locator(magentoStorePage.shoppingCartPageProceedToCheckoutBtn)).toBeVisible()
        await page.locator(magentoStorePage.shoppingCartPageProceedToCheckoutBtn).click()
        //wait required for opening iframe
        await page.waitForTimeout(3000)
        await page.waitForSelector('iframe[title="NoFraud Checkout"]')
        console.log('==> Iframe opened from cart page')
    }


    async userLogin_IframeCheckout(page, context) {
        console.log("Step Method :: userLogin_IframeCheckout")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframe = await iframeElementHandle.contentFrame()
        await iframe.waitForSelector(checkoutPage.logInBtn_iframe)
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logInBtn_iframe)).toBeVisible()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logInBtn_iframe).click()
        await expect(page).toHaveURL(/account/)
        await page.waitForSelector(magentoStorePage.userEmailInput)
        await expect(page.locator(magentoStorePage.userEmailInput)).toBeEmpty()
        await page.locator(magentoStorePage.userEmailInput).fill(chkoutData[index].customerEmail)
        await page.waitForSelector(magentoStorePage.userPasswordInput)
        await page.locator(magentoStorePage.userPasswordInput).fill(chkoutData[index].customerPassword)
        await page.waitForSelector(magentoStorePage.loginBtn)
        await page.waitForTimeout(1000)
        await page.locator(magentoStorePage.loginBtn).click()
        await page.waitForTimeout(1000)
        await page.waitForSelector(magentoStorePage.accountInformationPage)
        await expect(page).toHaveURL(/account/)
    }

    async userLogout(page, context) {
        console.log("Step Method :: userLogout")
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn)).toBeVisible()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn).click()
        await page.waitForSelector(magentoStorePage.signOutDropDown)
        await expect(page.locator(magentoStorePage.signOutDropDown)).toBeVisible()
        await page.locator(magentoStorePage.signOutDropDown).click()
        await page.locator(magentoStorePage.signOutBtn).click()
        await expect(page).toHaveURL(/logoutSuccess/)
    }

    async getCheckoutStore_guest_customerCartPageInfo(page, context) {
        console.log("Step Method :: getCheckoutStore_CartPageInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        let uType = chkoutdynamicData.userType

        let responseBody
        if (uType === "logged_in_good_buyer") {

            const customerResponseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/customer/token?username=${chkoutData[index].customerEmail}&password=${chkoutData[index].customerPassword}`)

            const customerBearerToken = await customerResponseToken.json()
            fs.writeFileSync(context.dynamicJson, JSON.stringify({
                ...chkoutdynamicData,
                customerBearerToken
            }, null, 2))

            const loggedInUserResponse = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/carts/mine/totals`,
                {
                    headers: {
                        "Authorization": `Bearer ${customerBearerToken}`,
                        "Content-Type": 'application/json',
                    }
                })

            expect(loggedInUserResponse.status()).toBe(200)
            responseBody = await loggedInUserResponse.json()

        } else {
            let guestUserResponse = await page.request.get(`${context.config.baseUrl}/rest/default/V1/guest-carts/${chkoutdynamicData?.checkoutId}/totals`,
                {
                    headers: {
                        "Content-Type": 'application/json',
                    }
                })
            expect(guestUserResponse.status()).toBe(200)
            responseBody = await guestUserResponse.json()
        }

        const parseCoupon = () => {
            if (responseBody.coupon_code) {
                return [
                    {
                        "amount": responseBody?.discount_amount
                    },
                    {
                        "code": responseBody?.coupon_code
                    }
                ]
            }
            return []
        }

        let formattedInfo = {
            "currency": responseBody?.base_currency_code === "USD" ? "$" : responseBody?.base_currency_code,
            "coupons": parseCoupon(responseBody?.coupons),
            "discount": responseBody?.discount_amount,
            "handling": 0,
            "shipping": responseBody?.base_shipping_amount,
            "subtotal": responseBody?.subtotal,
            "tax": responseBody?.tax_amount,
            "total": responseBody?.base_grand_total,
            "grandTotal": responseBody?.base_grand_total,
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            cartPageInfo: responseBody,
            storeAmount: formattedInfo
        }, null, 2))

    }

    async getCheckoutStore_customerCartPageInfo(page, context) {
        console.log("Step Method :: getCheckoutStore_cartPageInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        let customerResponseToken = await page.request.post(`${context.config.baseUrl}/index.php/rest/V1/integration/customer/token?username=${chkoutData[index].customerEmail}&password=${chkoutData[index].customerPassword}`)

        let customerBearerToken = await customerResponseToken.json()
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            customerBearerToken
        }, null, 2))

        let loggedInUserResponse = await page.request.get(`${context.config.baseUrl}/index.php/rest/V1/carts/mine/totals`,
            {
                headers: {
                    "Authorization": `Bearer ${customerBearerToken}`,
                    "Content-Type": 'application/json',
                }
            })

        expect(loggedInUserResponse.status()).toBe(200)
        let responseBody = await loggedInUserResponse.json()
        const parseCoupon = () => {
            if (responseBody.coupon_code) {
                return [
                    {
                        "amount": responseBody.discount_amount
                    },
                    {
                        "code": responseBody.coupon_code
                    }
                ]
            }
            return []
        }

        let formattedInfo = {
            "currency": responseBody.base_currency_code === "USD" ? "$" : responseBody.base_currency_code,
            "coupons": parseCoupon(responseBody.coupons),
            "discount": responseBody.discount_amount,
            "handling": 0,
            "shipping": responseBody.base_shipping_amount,
            "subtotal": responseBody.subtotal,
            "tax": responseBody.tax_amount,
            "total": responseBody.base_grand_total,
            "grandTotal": responseBody.base_grand_total,
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            cartPageInfo: responseBody,
            storeAmount: formattedInfo
        }, null, 2))

    }

    async getCheckoutStore_guestCartPageInfo(page, context) {
        console.log("Step Method :: getCheckoutStore_cartPageInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let responseBody
        const checkoutId = chkoutdynamicData.checkoutId
        let guestUserResponse = await page.request.get(`${context.config.baseUrl}/rest/default/V1/guest-carts/${checkoutId}/totals`,
            {
                headers: {
                    "Content-Type": 'application/json',
                }
            })
        expect(guestUserResponse.status()).toBe(200)
        responseBody = await guestUserResponse.json()
        const parseCoupon = () => {
            if (responseBody.coupon_code) {
                return [
                    {
                        "amount": responseBody.discount_amount
                    },
                    {
                        "code": responseBody.coupon_code
                    }
                ]
            }
            return []
        }

        let formattedInfo = {
            "currency": responseBody.base_currency_code === "USD" ? "$" : responseBody.base_currency_code,
            "coupons": parseCoupon(responseBody.coupons),
            "discount": responseBody.discount_amount,
            "handling": 0,
            "shipping": responseBody.base_shipping_amount,
            "subtotal": responseBody.subtotal,
            "tax": responseBody.tax_amount,
            "total": responseBody.base_grand_total,
            "grandTotal": responseBody.base_grand_total,
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            cartPageInfo: responseBody,
            storeAmount: formattedInfo
        }, null, 2))

    }


}

module.exports = new checkoutStore_methods()