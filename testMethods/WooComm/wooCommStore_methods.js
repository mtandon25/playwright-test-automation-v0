const {expect} = require('@playwright/test');
const wooCommStorePage = require('../../pageObjects/woocomm/woocommStore_page')
const fs = require('fs');
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')
const checkoutMethods = require("../Checkout/NF_CheckoutMethods");
const chkoutData = require("../../testData/chkoutData.json");
let itemname, price;

class wooCommStore_methods {


    async addProductToCart_FromWooComm_AllProductsPage(page, context, productType) {
        console.log("Step Method :: addProductToCart_FromWooComm_AllProductsPage")
        await page.waitForSelector(wooCommStorePage.shopTabBtn_header);
        await page.locator(wooCommStorePage.shopTabBtn_header).click();

        //adding product to cart from all products page, the nth(listed item number)
        if (productType === "first") {
            let productNumber = 2;
            await page.waitForSelector(wooCommStorePage.allSimpleProductsList);
            await page.locator(wooCommStorePage.allSimpleProductsList).nth(productNumber).hover();
            await page.locator(wooCommStorePage.addToCart_allSimpleProductsList).nth(productNumber).click();
            await page.waitForSelector(wooCommStorePage.addedToCart_ViewCartMsg);
            await expect(page.locator(wooCommStorePage.addedToCart_ViewCartMsg)).toBeVisible();

            //Collecting Item name and Price Details
            itemname = await page.locator(wooCommStorePage.productName_allSimpleProductsList).nth(productNumber).textContent();
            await page.locator(wooCommStorePage.allSimpleProductsList).nth(productNumber).click();
            await page.waitForSelector(wooCommStorePage.priceProductIndexPage);
            price = await page.locator(wooCommStorePage.priceProductIndexPage).textContent();
            const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
            itemdata.itemname1 = itemname.trim();
            itemdata.price1 = price
            fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2));
        } else if (productType === "second") {
            let productNumber = 4;
            await page.waitForSelector(wooCommStorePage.allSimpleProductsList);
            await page.locator(wooCommStorePage.allSimpleProductsList).nth(productNumber).hover();
            await page.locator(wooCommStorePage.addToCart_allSimpleProductsList).nth(productNumber).click();
            //await page.waitForSelector(wooCommStorePage.addedToCart_ViewCartMsg);
            await expect(page.locator(wooCommStorePage.addedToCart_ViewCartMsg)).toBeVisible();

            //Collecting Item name and Price Details
            itemname = await page.locator(wooCommStorePage.productName_allSimpleProductsList).nth(productNumber).textContent();
            await page.locator(wooCommStorePage.allSimpleProductsList).nth(productNumber).click();
            await page.waitForSelector(wooCommStorePage.priceProductIndexPage);
            price = await page.locator(wooCommStorePage.priceProductIndexPage).textContent();
            const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
            itemdata.itemname2 = itemname.trim();
            itemdata.price2 = price
            fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2));
        } else {
            console.log("invalid product Type (please add product number)............!!!!!!!!!")
        }
    }


    // async addProductToCart_FromWooComm_ProductIndexPage(page, context) {
    //     console.log("Step Method :: addProductToCart_FromWooComm_ProductIndexPage")
    //     await page.waitForSelector(wooCommStorePage.shopTabBtn_header);
    //     await page.locator(wooCommStorePage.shopTabBtn_header).click();
    //     let productNumber = 6;
    //     await page.waitForSelector(wooCommStorePage.allSimpleProductsList);
    //     await page.locator(wooCommStorePage.allSimpleProductsList).nth(productNumber).click();
    //     await page.waitForSelector(wooCommStorePage.addToCartProductIndexPage);
    //     //Collecting Item name and Price Details
    //     itemname = await page.locator(wooCommStorePage.nameProductIndexPage).textContent();
    //     price = await page.locator(wooCommStorePage.priceProductPage).textContent();
    //     const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
    //     itemdata.itemname2 = itemname.trim();
    //     itemdata.price2 = price
    //     fs.writeFileSync(context.dynamicJson, JSON.stringify(itemdata, null, 2));
    //     await page.locator(wooCommStorePage.addToCartProductIndexPage).click();
    //     await page.waitForSelector(wooCommStorePage.addedToCartSuccessfulMsg);
    //     await expect(page.locator(wooCommStorePage.addedToCartSuccessfulMsg)).toBeVisible();
    //     await expect(page.locator(wooCommStorePage.viewCartBtn_successfulMsg)).toBeVisible();
    // }

    async openCheckoutIframe_CartPage(page, context) {
        console.log("Step Method :: openCheckoutIframe_CartTabBtn")
        await page.waitForSelector(wooCommStorePage.cartBtn_header);
        await expect(page.locator(wooCommStorePage.cartBtn_header)).toBeVisible();
        await page.locator(wooCommStorePage.cartBtn_header).click();
        await page.waitForURL('**/cart/')
        await expect(page).toHaveURL(/cart/);
        await page.waitForSelector(wooCommStorePage.checkoutBtn_cartPage);
        await expect(page.locator(wooCommStorePage.checkoutBtn_cartPage)).toBeVisible();
        await page.locator(wooCommStorePage.checkoutBtn_cartPage).click();
        //if it's giving timeout exception for iframe, try catch will add wait time automatically
        try {
            await page.waitForTimeout(1000);
            await page.waitForSelector('iframe[title="NoFraud Checkout"]');
        } catch (error) {
            await page.waitForTimeout(3000);
        }
        console.log('==> Iframe opened from cart page')
    }

    async getCheckoutStore_guestCartPageInfo(page, context) {
        console.log("Step Method :: getCheckoutStore_guestCartPageInfo")
        let cartPageOrderTotal, cartPageSubTotal, cartPageCoupon, cartPageCurrencySymbol

        cartPageOrderTotal = await page.locator(wooCommStorePage.cartPageTotal).textContent();
        cartPageSubTotal = await page.locator(wooCommStorePage.cartPageSubTotal).textContent();
        let currencySymbol = await page.locator(wooCommStorePage.cartPageSubTotal).textContent()
        cartPageCurrencySymbol = currencySymbol.replace(/[\d.,\s]/g, "");
        // cartPageCoupon = await page.locator(wooCommStorePage.nameProductIndexPage).textContent();

        const checkoutDynamic = await JSON.parse(fs.readFileSync(context.dynamicJson));

        let cartPageInfoFormatted = {
            "currency": cartPageCurrencySymbol,
            "coupons": [],
            "discount": 0,
            "handling": 0,
            "shipping": 0,
            "subtotal": Number(cartPageSubTotal.replace(cartPageCurrencySymbol, '')) || 0,
            "tax": 0,
            "total": Number(cartPageOrderTotal.replace(cartPageCurrencySymbol, '')) || 0,
            "grandTotal": Number(cartPageOrderTotal.replace(cartPageCurrencySymbol, '')) || 0,
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamic,
            storeAmount: cartPageInfoFormatted
        }, null, 2));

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
        await page.waitForURL('**/my-account/')
        await expect(page).toHaveURL(/my-account/)
        await page.waitForSelector(wooCommStorePage.userEmailInput)
        await expect(page.locator(wooCommStorePage.userEmailInput)).toBeEmpty()
        await page.locator(wooCommStorePage.userEmailInput).fill(chkoutData[index].customerEmail)
        await page.waitForSelector(wooCommStorePage.userPasswordInput)
        await page.locator(wooCommStorePage.userPasswordInput).fill(chkoutData[index].customerPassword)
        await page.waitForSelector(wooCommStorePage.loginBtn)
        await page.waitForTimeout(1000)
        await page.locator(wooCommStorePage.loginBtn).click()
        await page.waitForTimeout(1000)
        await page.waitForSelector(wooCommStorePage.accountInformationPage)
        await expect(page).toHaveURL(/account/)
    }

}

module.exports = new wooCommStore_methods();