const {expect} = require('@playwright/test');
const checkoutMethods = require('../Checkout/NF_CheckoutMethods')
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')
const hyvaStorePage = require('../../pageObjects/hyva/hyvaStore_Page.js')
const fs = require('fs');
const chkoutData = require("../../testData/chkoutData.json");
let itemname, price;

class hyvaStore_methods {


    async addProduct_ToCart_FromAllProductsPage(page, context) {
        console.log("Step Method :: addProduct_ToCart_FromAllProductsPage")
        await page.locator(hyvaStorePage.gearProductTab).hover();
        await page.locator(hyvaStorePage.bagsTabButton).click();

        //adding product to cart from all products page, the nth(listed item number)
        let productNumber = 5;
        await page.waitForSelector(hyvaStorePage.selectedBag);
        await page.locator(hyvaStorePage.addToCartButtonAllItemsPage).nth(productNumber).click();

        //Collecting Item name and Price Details
        itemname = await page.locator(hyvaStorePage.productName_allItemsPage).nth(productNumber).textContent();
        price = await page.locator(hyvaStorePage.productPrice_allItemsPage).nth(productNumber).textContent();
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.itemname1 = itemname.trim();
        chkoutdynamicData.price1 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        await page.waitForSelector(hyvaStorePage.addedToCartSuccessfulMsg);
        await expect(page.locator(hyvaStorePage.addedToCartSuccessfulMsg)).toBeVisible();
    }


    async addProduct_ToCart_FromProductIndexPage(page, context) {
        console.log("Step Method :: addProduct_ToCart_FromProductIndexPage")
        let productNumber = 7;
        await page.waitForSelector(hyvaStorePage.selectedBag);
        await page.locator(hyvaStorePage.selectedBag).nth(productNumber).click();
        await page.waitForSelector(hyvaStorePage.addToCartButton);
        await page.locator(hyvaStorePage.addToCartButton).isVisible();
        //Collecting Item name and Price Details
        itemname = await page.locator(hyvaStorePage.selectedItemName).textContent();
        price = await page.locator(hyvaStorePage.selectedItemFinalPrice).textContent();
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.itemname2 = itemname.trim();
        chkoutdynamicData.price2 = price
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2));
        await page.locator(hyvaStorePage.addToCartButton).click();
        await page.waitForSelector(hyvaStorePage.addedToCartSuccessfulMsg);
        await expect(page.locator(hyvaStorePage.addedToCartSuccessfulMsg)).toBeVisible();
    }


    async openCheckoutIframe_CartIcon(page, context) {
        console.log("Step Method :: openCheckoutIframe_CartIcon")
        await page.waitForSelector(hyvaStorePage.cartIconBtn);
        await expect(page.locator(hyvaStorePage.cartIconBtn)).toBeVisible();
        await page.locator(hyvaStorePage.cartIconBtn).click();
        await page.waitForSelector(hyvaStorePage.cartIconProceedToCheckoutBtn);
        await expect(page.locator(hyvaStorePage.cartIconProceedToCheckoutBtn)).toBeVisible();
        await page.locator(hyvaStorePage.cartIconProceedToCheckoutBtn).click();
        //if it's giving timeout exception for iframe, try catch will add wait time automatically
        try {
            await page.waitForTimeout(1000);
            await page.waitForSelector('iframe[title="NoFraud Checkout"]');
        } catch (error) {
            await page.waitForTimeout(3000);
        }
        console.log('==> Iframe opened from cart page')
    }

    async navigateTo_ShoppingCartPage(page, context) {
        console.log("Step Method :: navigateTo_ShoppingCartPage")
        console.log('==> navigating to shopping cart page');
        await page.waitForSelector(hyvaStorePage.cartIconBtn);
        await expect(page.locator(hyvaStorePage.cartIconBtn)).toBeVisible();
        await page.locator(hyvaStorePage.cartIconBtn).click()
        await page.waitForSelector(hyvaStorePage.viewAndEditCartLink);
        await page.locator(hyvaStorePage.viewAndEditCartLink).click();
        await page.waitForURL('**/cart/')
        await expect(page).toHaveURL(/cart/);
    }

    async openCheckoutIframe_CartPage(page, context) {
        console.log("Step Method :: openCheckoutIframe_CartPage")
        await this.navigateTo_ShoppingCartPage(page);
        console.log('==> opening iframe from shopping cart page proceed checkout button');
        await expect(page).toHaveURL(/cart/);
        await page.waitForSelector(hyvaStorePage.shoppingCartPageProceedToCheckoutBtn);
        await expect(page.locator(hyvaStorePage.shoppingCartPageProceedToCheckoutBtn)).toBeVisible();
        await page.waitForSelector(hyvaStorePage.shoppingCartPageProceedToCheckoutBtn);
        await page.locator(hyvaStorePage.shoppingCartPageProceedToCheckoutBtn).click();
        //wait required for opening iframe
        await page.waitForTimeout(3000);
        await page.waitForSelector('iframe[title="NoFraud Checkout"]');
        console.log('==> Iframe opened from cart page')
    }


    async userLogin_IframeCheckout(page, context) {
        console.log("Step Method :: userLogin_IframeCheckout")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame);
        const iframe = await iframeElementHandle.contentFrame();
        await iframe.waitForSelector(checkoutPage.logInBtn_iframe);
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logInBtn_iframe)).toBeVisible();
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logInBtn_iframe).click();
        await expect(page).toHaveURL(/account/);
        await page.waitForSelector(hyvaStorePage.userEmailInput);
        await expect(page.locator(hyvaStorePage.userEmailInput)).toBeEmpty();
        await page.locator(hyvaStorePage.userEmailInput).fill(chkoutData[index].customerEmail);
        await page.waitForSelector(hyvaStorePage.userPasswordInput);
        await page.locator(hyvaStorePage.userPasswordInput).fill(chkoutData[index].customerPassword);
        await page.waitForSelector(hyvaStorePage.loginBtn);
        await page.waitForTimeout(1000);
        await page.locator(hyvaStorePage.loginBtn).click();
        await page.waitForTimeout(1000);
        await page.waitForSelector(hyvaStorePage.accountInformationPage);
        await expect(page).toHaveURL(/account/);
    }

    async userLogout(page, context) {
        console.log("Step Method :: userLogout")
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn)).toBeVisible();
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn).click();
        await page.waitForSelector(hyvaStorePage.signOutDropDown);
        await expect(page.locator(hyvaStorePage.signOutDropDown)).toBeVisible();
        await page.locator(hyvaStorePage.signOutDropDown).click();
        await page.locator(hyvaStorePage.signOutBtn).click();
        await expect(page).toHaveURL(/logoutSuccess/);
    }


}

module.exports = new hyvaStore_methods();