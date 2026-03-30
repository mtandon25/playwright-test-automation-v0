const {expect} = require('@playwright/test')
const fs = require('fs')
require('dotenv').config()
const chkoutData = require('../../testData/chkoutData.json')
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')
const iFrameNF_Methods = require('../../testMethods/Checkout/iFrameNF_Methods')
const nf_CheckoutMethods = require('../../testMethods/Checkout/NF_CheckoutMethods')


class NF_CheckoutMethods_Mobile {

    async verify_orderDetails_nfMobileCheckoutIframe(page, context){
        console.log("Step Method :: verify_orderDetails_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let nf_iFrameState
        try{
            nf_iFrameState = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile).textContent()
        }catch(error){
            nf_iFrameState = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logout_Btn_iframe).textContent()
        }

        /*=============================================== Verify Order Details Section  ============================================*/
        let itemName, itemsQty, miniCartItemsQty, miniCartOrderTotal

        miniCartItemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shoppingIconCart_no_of_items_iframe_mobile).textContent()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartBtn_iframe_mobile).click()

        itemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.qtyItems).textContent()
        itemName = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first().textContent()
        let price1 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price1).replace('$', '') + '$' : chkoutdynamicData.price1
        let price2 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price2).replace('$', '') + '$' : chkoutdynamicData.price2

        if (itemsQty === "2 Items") {
            await expect(Number(miniCartItemsQty)).toEqual(2)
            if (itemName === chkoutdynamicData.itemname2) {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname2)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price2)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).nth(1)).toHaveText(chkoutdynamicData.itemname1)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).nth(1)).toHaveText(price1)
            } else if (itemName === chkoutdynamicData.itemname1) {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname1)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price1)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).nth(1)).toHaveText(chkoutdynamicData.itemname2)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).nth(1)).toHaveText(price2)
            }
        } else {
            await expect(Number(miniCartItemsQty)).toEqual(1)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname1)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price1)
        }
        console.log("==> Mobile Checkout Order Details Section validated successfully: ✓ ")

        /*===================================== Verify mini cart order totals with submit button section order totals ==================================*/
        let orderSubTotal_miniCartView, orderTotal_miniCartView, orderSubTotal_submitButtonView,
            orderTotal_submitButtonView

        orderSubTotal_miniCartView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_miniCartView_mobile).textContent()
        orderTotal_miniCartView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_miniCartView_mobile).textContent()

        await page.waitForTimeout(1000)
        await page.touchscreen.tap(1, 1);

        if (nf_iFrameState === "Log-out") {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_collapsed).click()
            orderSubTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_active_nearSubmitButton_mobile).textContent()
            orderTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_active_nearSubmitButton_mobile).textContent()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_opened).click()
        } else {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_inactive_collapsed).click()
            orderSubTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_inactive_nearSubmitButton_mobile).textContent()
            orderTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_inactive_nearSubmitButton_mobile).textContent()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_inactive_opened).click()
        }

        miniCartOrderTotal = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartOrderTotal_iframe_mobile).textContent()
        //scenario updated minicart and cart total will be different await expect(miniCartOrderTotal).toEqual(orderTotal_submitButtonView)
        await expect(orderSubTotal_miniCartView).toEqual(orderSubTotal_submitButtonView)
        await expect(orderTotal_miniCartView).toEqual(orderTotal_submitButtonView)
        console.log("==> Mobile Checkout Order Totals validated successfully: ✓ ")
    }

    async navigate_usingBackNavigationButton(page) {
        console.log("Step Method :: navigate_usingBackNavigationButton")
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.backNavigation_nfIframe_mobile)).toBeVisible()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.backNavigation_nfIframe_mobile).click()
        /* Mandate timeout to avoid iframe closing failure */
        await page.waitForTimeout(1000)
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckoutHeader)).toBeHidden()
        console.log('==> Checkout NF Iframe is closed')
    }

    async get_nfIframeOrderTotals_miniCartView_mobile(page, context) {
        console.log("Step Method :: getAndCompare_nfIframeOrderTotals_miniCartView_mobile")
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const iframeLocator = await page.frameLocator(checkoutPage.iFrame)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartBtn_iframe_mobile).click()

        // ============= Order total info ===================
        const originOrderTotal = await iframeLocator.locator(checkoutPage.orderTotal_miniCartView_mobile).textContent()
        const orderTotal = Number(originOrderTotal.match(/-?\d+(\.\d+)?/g))

        // ================ Tax info ========================
        const originTax = await iframeLocator.locator(checkoutPage.tax_miniCartView_mobile).textContent()
        const tax = Number(originTax.match(/-?\d+(\.\d+)?/g))

        // ================ Subtotal info ===================
        const originSubtotal = await iframeLocator.locator(checkoutPage.subtotal_miniCartView_mobile).textContent()
        const subtotal = Number(originSubtotal.match(/-?\d+(\.\d+)?/g))

        // ================ Shipping info ===================
        const originShipping = await iframeLocator.locator(checkoutPage.shipping_miniCartView_mobile).textContent()
        const shipping = Number(originShipping.match(/-?\d+(\.\d+)?/g))

        // =============== Discount info ====================
        const isDiscountAmount = chkoutDynamicData?.storeAmount?.discount > 0
        let discount = 0
        if (isDiscountAmount) {
            const originDiscount = await iframeLocator.locator(checkoutPage.discount_miniCartView_mobile).textContent()
            discount = Number(originDiscount.match(/-?\d+(\.\d+)?/g))
        }
        // ============= Coupon block info ===================
        const isCouponApplied = chkoutDynamicData?.createCartResponce?.settings?.coupon?.isEnabled === true && chkoutDynamicData?.couponApplied === true
        let couponCode, couponAmount
        if (isCouponApplied) {
            couponCode = await iframeLocator.locator(checkoutPage.couponCode_miniCartView_mobile).textContent()
            const originCouponAmount = await iframeLocator.locator(checkoutPage.couponAmount_miniCartView_mobile).textContent()
            couponAmount = Number(originCouponAmount.match(/-?\d+(\.\d+)?/g))
        }
        // ==================== Symbol =======================
        const iframeSymbol = originOrderTotal.match('/[^\\d.]+/')

        // ================ Handling info ====================
        const isHandlingAmount = chkoutDynamicData?.cartPageInfo?.handlingCostTotal > 0
        let handling = 0
        if (isHandlingAmount) {
            const originHandling = await iframeLocator.locator("(//span[text()='Handling']/following-sibling::span)[3]").textContent()
            handling = Number(originHandling.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Shipping protection ================
        const isShippingProtection = chkoutDynamicData?.createCartResponce?.plugin?.shippingProtection?.sku
        let shippingProtection
        if (isShippingProtection) {
            const originShippingProtection = await iframeLocator.locator('.protect-total', {hasText: 'Package Protect'}).first().textContent()
            shippingProtection = Number(originShippingProtection.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Signature required ================
        const isSignatureRequired = chkoutDynamicData?.createCartResponce?.plugin?.customerSignature?.sku
        let signatureRequired
        if (isSignatureRequired) {
            const originSignatureRequired = await iframeLocator.locator('.protect-total', {hasText: 'Signature Required'}).first().textContent()
            signatureRequired = Number(originSignatureRequired.match(/-?\d+(\.\d+)?/g))
        }

        await page.waitForTimeout(1000)
        await page.touchscreen.tap(1, 1);

        const checkoutIframeAmount = {
            "currency": iframeSymbol || '$',
            "coupons": isCouponApplied ? {'amount': couponAmount, 'code': couponCode} : [],
            "discount": discount,
            "handling": handling,
            "shipping": shipping || 0,
            "subtotal": subtotal || 0,
            "tax": tax || 0,
            "total": orderTotal || 0,
            "grandTotal": orderTotal || 0,
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutDynamicData,
            checkoutIframeAmount
        }, null, 2))

    }

    async get_nfIframeOrderTotals_submitBtnView_mobile(page, context) {
        console.log("Step Method :: getAndCompare_nfIframeOrderTotals_submitBtnView_mobile")
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const iframeLocator = await page.frameLocator(checkoutPage.iFrame)

        try{
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_collapsed).click()
        } catch (e){
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_opened)).toBeVisible()
        }

        // ============= Order total info ===================
        const originOrderTotal = await iframeLocator.locator(checkoutPage.orderTotal_active_nearSubmitButton_mobile).textContent()
        const orderTotal = Number(originOrderTotal.match(/-?\d+(\.\d+)?/g))

        // ================ Tax info ========================
        const originTax = await iframeLocator.locator(checkoutPage.tax_active_nearSubmitButton_mobile).textContent()
        const tax = Number(originTax.match(/-?\d+(\.\d+)?/g))

        // ================ Subtotal info ===================
        const originSubtotal = await iframeLocator.locator(checkoutPage.subtotal_active_nearSubmitButton_mobile).textContent()
        const subtotal = Number(originSubtotal.match(/-?\d+(\.\d+)?/g))

        // ================ Shipping info ===================
        const originShipping = await iframeLocator.locator(checkoutPage.shipping_active_nearSubmitButton_mobile).textContent()
        const shipping = Number(originShipping.match(/-?\d+(\.\d+)?/g))

        // =============== Discount info ====================
        const isDiscountAmount = chkoutDynamicData?.storeAmount?.discount > 0
        let discount = 0
        if (isDiscountAmount) {
            const originDiscount = await iframeLocator.locator(checkoutPage.discount_active_nearSubmitButton_mobile).textContent()
            discount = Number(originDiscount.match(/-?\d+(\.\d+)?/g))
        }
        // ============= Coupon block info ===================
        const isCouponApplied = chkoutDynamicData?.createCartResponce?.settings?.coupon?.isEnabled === true && chkoutDynamicData?.couponApplied === true
        let couponCode, couponAmount
        if (isCouponApplied) {
            couponCode = await iframeLocator.locator(checkoutPage.couponCode_active_nearSubmitButton_mobile).textContent()
            const originCouponAmount = await iframeLocator.locator(checkoutPage.couponAmount_active_nearSubmitButton_mobile).textContent()
            couponAmount = Number(originCouponAmount.match(/-?\d+(\.\d+)?/g))
        }
        // ==================== Symbol =======================
        const iframeSymbol = originOrderTotal.match('/[^\\d.]+/')

        // ================ Handling info ====================
        const isHandlingAmount = chkoutDynamicData?.cartPageInfo?.handlingCostTotal > 0
        let handling = 0
        if (isHandlingAmount) {
            const originHandling = await iframeLocator.locator("(//span[text()='Handling']/following-sibling::span)[3]").textContent()
            handling = Number(originHandling.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Shipping protection ================
        const isShippingProtection = chkoutDynamicData?.createCartResponce?.plugin?.shippingProtection?.sku
        let shippingProtection
        if (isShippingProtection) {
            const originShippingProtection = await iframeLocator.locator('.protect-total', {hasText: 'Package Protect'}).first().textContent()
            shippingProtection = Number(originShippingProtection.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Signature required ================
        const isSignatureRequired = chkoutDynamicData?.createCartResponce?.plugin?.customerSignature?.sku
        let signatureRequired
        if (isSignatureRequired) {
            const originSignatureRequired = await iframeLocator.locator('.protect-total', {hasText: 'Signature Required'}).first().textContent()
            signatureRequired = Number(originSignatureRequired.match(/-?\d+(\.\d+)?/g))
        }

        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_opened).click()

        const checkoutIframeAmount_miniCart = {
            "currency": iframeSymbol || '$',
            "coupons": isCouponApplied ? {'amount': couponAmount, 'code': couponCode} : [],
            "discount": discount,
            "handling": handling,
            "shipping": shipping || 0,
            "subtotal": subtotal || 0,
            "tax": tax || 0,
            "total": orderTotal || 0,
            "grandTotal": orderTotal || 0,
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutDynamicData,
            checkoutIframeAmount_miniCart
        }, null, 2))

    }

    async get_nfIframeOrderTotals_thankYouPage_mobile(page, context) {
        console.log("Step Method :: getAndCompare_nfIframeOrderTotals_thankYouPage_mobile")
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const iframeLocator = await page.frameLocator(checkoutPage.iFrame)

        // ============= Order total info ===================
        const originOrderTotal = await iframeLocator.locator(checkoutPage.orderTotal_thankYouPage_mobile).textContent()
        const orderTotal = Number(originOrderTotal.match(/-?\d+(\.\d+)?/g))

        // ================ Tax info ========================
        const originTax = await iframeLocator.locator(checkoutPage.tax_thankYouPage_mobile).textContent()
        const tax = Number(originTax.match(/-?\d+(\.\d+)?/g))

        // ================ Subtotal info ===================
        const originSubtotal = await iframeLocator.locator(checkoutPage.subtotal_thankYouPage_mobile).textContent()
        const subtotal = Number(originSubtotal.match(/-?\d+(\.\d+)?/g))

        // ================ Shipping info ===================
        const originShipping = await iframeLocator.locator(checkoutPage.shipping_thankYouPage_mobile).textContent()
        const shipping = Number(originShipping.match(/-?\d+(\.\d+)?/g))

        // =============== Discount info ====================
        const isDiscountAmount = chkoutDynamicData?.storeAmount?.discount > 0
        let discount = 0
        if (isDiscountAmount) {
            const originDiscount = await iframeLocator.locator(checkoutPage.discount_thankYouPage_mobile).textContent()
            discount = Number(originDiscount.match(/-?\d+(\.\d+)?/g))
        }
        // ============= Coupon block info ===================
        const isCouponApplied = chkoutDynamicData?.createCartResponce?.settings?.coupon?.isEnabled === true && chkoutDynamicData?.couponApplied === true
        let couponCode, couponAmount
        if (isCouponApplied) {
            couponCode = await iframeLocator.locator(checkoutPage.couponCode_thankYouPage_mobile).textContent()
            const originCouponAmount = await iframeLocator.locator(checkoutPage.couponAmount_thankYouPage_mobile).textContent()
            couponAmount = Number(originCouponAmount.match(/-?\d+(\.\d+)?/g))
        }
        // ==================== Symbol =======================
        const iframeSymbol = originOrderTotal.match('/[^\\d.]+/')

        // ================ Handling info ====================
        const isHandlingAmount = chkoutDynamicData?.cartPageInfo?.handlingCostTotal > 0
        let handling = 0
        if (isHandlingAmount) {
            const originHandling = await iframeLocator.locator("(//span[text()='Handling']/following-sibling::span)[3]").textContent()
            handling = Number(originHandling.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Shipping protection ================
        const isShippingProtection = chkoutDynamicData?.createCartResponce?.plugin?.shippingProtection?.sku
        let shippingProtection
        if (isShippingProtection) {
            const originShippingProtection = await iframeLocator.locator('.protect-total', {hasText: 'Package Protect'}).first().textContent()
            shippingProtection = Number(originShippingProtection.match(/-?\d+(\.\d+)?/g))
        }
        // ============== Signature required ================
        const isSignatureRequired = chkoutDynamicData?.createCartResponce?.plugin?.customerSignature?.sku
        let signatureRequired
        if (isSignatureRequired) {
            const originSignatureRequired = await iframeLocator.locator('.protect-total', {hasText: 'Signature Required'}).first().textContent()
            signatureRequired = Number(originSignatureRequired.match(/-?\d+(\.\d+)?/g))
        }


        const checkoutIframeAmount = {
            "currency": iframeSymbol || '$',
            "coupons": isCouponApplied ? {'amount': couponAmount, 'code': couponCode} : [],
            "discount": discount,
            "handling": handling,
            "shipping": shipping || 0,
            "subtotal": subtotal || 0,
            "tax": tax || 0,
            "total": orderTotal || 0,
            "grandTotal": orderTotal || 0,
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutDynamicData,
            checkoutIframeAmount
        }, null, 2))

    }


    /* Old Methods @deprecated */
    // async verify_nfCheckout_Header(page, context){
    //     console.log("Step Method :: verify_nfCheckout_Header")
    //     /*====================== Validating No Fraud Checkout Iframe Header ====================*/
    //     const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
    //     const iframe = await iframeElementHandle.contentFrame()
    //
    //     await iframe.waitForSelector(checkoutPage.nfCheckoutHeader)
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckoutHeader)).toBeVisible()
    //
    //     await iframe.waitForSelector(checkoutPage.nfCheckout_headerMainName)
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toBeVisible()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toHaveText('Checkout')
    //
    //     await iframe.waitForSelector(checkoutPage.nfCheckout_headerAdditionalText)
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerAdditionalText)).toBeVisible()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerAdditionalText)).toHaveText('Powered by')
    //
    //     await iframe.waitForSelector(checkoutPage.nfCheckout_headerText_companyName)
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerText_companyName)).toBeVisible()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerText_companyName)).toHaveText('NOFRAUD')
    //
    //     console.log("==> Checkout Iframe header section is validated successfully: ✓ ")
    // }

    // async validateMobileIframeUI(page, context) {
    //     console.log("Step Method :: validateIframeUI")
    //     const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
    //     let uType = chkoutdynamicData.userType
    //     let index = chkoutData.findIndex(item => item.UserType === uType)
    //
    //     /*===================================== Validating No Fraud Checkout Iframe Elements ==================================*/
    //
    //     /*Wait for 5 sec timout to avoid iframe loading failures*/
    //     await page.waitForTimeout(5000)
    //     await this.verify_nfCheckout_Header(page, context)
    //
    //     let nf_iFrameState = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile).textContent()
    //     if (nf_iFrameState === "Log-in") {
    //         await Promise.all([
    //             await iFrameNF_Methods.emailField(page, "Empty"),
    //             await iFrameNF_Methods.nameField(page, "Inactive"),
    //             await iFrameNF_Methods.shippingAddressField(page, "Inactive"),
    //             await iFrameNF_Methods.ccDetails(page, "Inactive"),
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.disabledSubmitButton)).toBeVisible()
    //         ])
    //     } else if (nf_iFrameState === "Log-out") {
    //         console.log("======================= Wait for 5 sec time to load loggedIn User Iframe and Information  ====================")
    //         await page.waitForTimeout(5000)
    //         await Promise.all([
    //             await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email),
    //             await iFrameNF_Methods.nameField(page, "LoggedIn", chkoutData[index].FirstName + " " + chkoutData[index].LastName),
    //             await iFrameNF_Methods.shippingAddressField(page, "Active"),
    //             await iFrameNF_Methods.ccDetails(page, "Active"),
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //         ])
    //     } else {
    //         throw new Error(" Invalid state type........!!!!!!")
    //     }
    //     console.log("==> Mobile Checkout Iframe filling sections validated successfully: ✓ ")
    //
    //     /*=============================================== Verify Order Details Section  ============================================*/
    //     let itemName, itemsQty, miniCartItemsQty, miniCartOrderTotal
    //
    //     miniCartItemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shoppingIconCart_no_of_items_iframe_mobile).textContent()
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartBtn_iframe_mobile).click()
    //
    //     itemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.qtyItems).textContent()
    //     itemName = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first().textContent()
    //     let price1 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price1).replace('$', '') + '$' : chkoutdynamicData.price1
    //     let price2 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price2).replace('$', '') + '$' : chkoutdynamicData.price2
    //
    //     if (itemsQty === "2 Items") {
    //         await expect(Number(miniCartItemsQty)).toEqual(2)
    //         if (itemName === chkoutdynamicData.itemname2) {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname2)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price2)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).nth(1)).toHaveText(chkoutdynamicData.itemname1)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).nth(1)).toHaveText(price1)
    //         } else if (itemName === chkoutdynamicData.itemname1) {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname1)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price1)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).nth(1)).toHaveText(chkoutdynamicData.itemname2)
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).nth(1)).toHaveText(price2)
    //         }
    //     } else {
    //         await expect(Number(miniCartItemsQty)).toEqual(1)
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname1)
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price1)
    //     }
    //     console.log("==> Mobile Checkout Order Details Section validated successfully: ✓ ")
    //
    //     /*===================================== Verify mini cart order totals with submit button section order totals ==================================*/
    //     let orderSubTotal_miniCartView, orderTotal_miniCartView, orderSubTotal_submitButtonView,
    //         orderTotal_submitButtonView
    //
    //     orderSubTotal_miniCartView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_miniCartView_mobile).textContent()
    //     orderTotal_miniCartView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_miniCartView_mobile).textContent()
    //
    //     await page.waitForTimeout(1000)
    //     await page.touchscreen.tap(1, 1);
    //
    //     if (nf_iFrameState === "Log-out") {
    //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_collapsed).click()
    //         orderSubTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_active_nearSubmitButton_mobile).textContent()
    //         orderTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_active_nearSubmitButton_mobile).textContent()
    //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_active_opened).click()
    //     } else {
    //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_inactive_collapsed).click()
    //         orderSubTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.subtotal_inactive_nearSubmitButton_mobile).textContent()
    //         orderTotal_submitButtonView = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderTotal_inactive_nearSubmitButton_mobile).textContent()
    //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cartTotalsBtn_inactive_opened).click()
    //     }
    //
    //     miniCartOrderTotal = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartOrderTotal_iframe_mobile).textContent()
    //     await expect(miniCartOrderTotal).toEqual(orderTotal_submitButtonView)
    //     await expect(orderSubTotal_miniCartView).toEqual(orderSubTotal_submitButtonView)
    //     await expect(orderTotal_miniCartView).toEqual(orderTotal_submitButtonView)
    //     console.log("==> Mobile Checkout Order Totals validated successfully: ✓ ")
    //
    //     /*===================================== Verify section below submit order (Terms of Use & Privacy Policy for 'Save My Info')  ==================================*/
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.byPressingSubmit_statement)).toContainText("By Pressing  Submit Order  you agree toNoFraud'sTerms of Use")
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.saveMyInfoCheckBox_statement)).toHaveText("Save my info to speed up future ordersPrivacy Policy.")
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.termsOfUseLink_submitOrder).click()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('Checkout terms of use - By NoFraud')
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.privacyPolicyLink_submitOrder).click()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('NoFraud Privacy Policy')
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()
    //
    //     /*===================================== Verify Helpful links Section  ==================================*/
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.termsOfUseLink_helpfulLinksSection).click()
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('Checkout terms of use - By NoFraud')
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()
    //     console.log("==> Terms of Use & Privacy Policy links are validated successfully: ✓ ")
    //     console.log("************************** No Fraud Mobile Checkout UI verification is completed successfully ***************************")
    // }
}

module.exports = new NF_CheckoutMethods_Mobile()