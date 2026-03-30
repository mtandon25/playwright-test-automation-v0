const {expect} = require('@playwright/test')
const fs = require('fs')
require('dotenv').config()
const chkoutData = require('../../testData/chkoutData.json')

const bigcomThankYouPage = require('../../pageObjects/bigcommerce/bigcomThankYouPage')
const paypalPage = require('../../pageObjects/gateways/paypal.js')
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')

const commonMethods = require('../../testMethods/commonMethods')
const iFrameNF_Methods = require('../../testMethods/Checkout/iFrameNF_Methods')
const magentoCheckoutPage = require("../../pageObjects/magento/magentoCheckout_Page");
const checkoutMethods_Mobile = require("./NF_CheckoutMethods_Mobile");
const bigcomHomePage = require("../../pageObjects/bigcommerce/bigcomHomePage");
let end,response,start

class NF_CheckoutMethods {

    async verify_header_nfCheckoutIframe(page, context){
        console.log("Step Method :: verify_header_nfCheckoutIframe")

        /*====================== Validating No Fraud Checkout Iframe Header ====================*/
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframe = await iframeElementHandle.contentFrame()

        await iframe.waitForSelector(checkoutPage.nfCheckoutHeader)
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckoutHeader)).toBeVisible()

        // if(context.Environment === 'PROD' && context.Gateway === 'STRIPE'){
        //     await iframe.waitForSelector(checkoutPage.nfCheckout_headerLogoName)
        //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerLogoName)).toBeVisible()
        //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerCheckout_Logo)).toHaveText('Checkout')
        // }else{
        //     await iframe.waitForSelector(checkoutPage.nfCheckout_headerMainName)
        //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toBeVisible()
        //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toHaveText('Checkout')   
        // }

        await iframe.waitForSelector(checkoutPage.nfCheckout_headerMainName)
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toBeVisible()
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckout_headerMainName)).toHaveText('Checkout')   

        console.log("==> NF Checkout Iframe header section is validated successfully: ✓ ")
    }

    async verify_emptyFields_nfCheckoutIframe(page, context){
        console.log("Step Method :: verify_emptyFields_nfCheckoutIframe")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        if (chkoutdynamicData?.viewport === "mobile") {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile)).toHaveText("Log-in")
        } else {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_Btn_iframe)).toHaveText("Log-in")
        }
        await Promise.all([
            await iFrameNF_Methods.emailField(page, "Empty"),
            await iFrameNF_Methods.nameField(page, "Inactive"),
            await iFrameNF_Methods.shippingAddressField(page, "Inactive"),
            await iFrameNF_Methods.ccDetails(page, "Inactive"),
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.disabledSubmitButton)).toBeVisible()
        ])
        console.log("==> NF Checkout Empty Iframe validated successfully: ✓ ")
    }

    async verify_loggedInFields_nfCheckoutIframe(page, context){
        console.log("Step Method :: verify_loggedInFields_nfCheckoutIframe")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        if (chkoutdynamicData?.viewport === "mobile") {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logout_Btn_iframe)).toHaveText("Log-out")
        } else {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logout_Btn_iframe)).toHaveText("Log-out")
        }

        if(uType === "logged_in_good_buyer") {
            await Promise.all([
                await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email),
                await iFrameNF_Methods.nameField(page, "LoggedIn", chkoutData[index].FirstName + " " + chkoutData[index].LastName),
                await iFrameNF_Methods.shippingAddressField(page, "Active"),
                await iFrameNF_Methods.ccDetails(page, "Active","logged_in_user"),
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
            ])
        } else {
            if(chkoutdynamicData?.loggedInUserAccountType === "no address fields") {
                await Promise.all([
                    await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
                    await iFrameNF_Methods.nameField(page, "Empty"),
                    await iFrameNF_Methods.shippingAddressField(page, "Empty"),
                    await iFrameNF_Methods.ccDetails(page, "Empty"),
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
                ])
            } else if(chkoutdynamicData?.loggedInUserAccountType === "required address fields") {
                const user_address = chkoutdynamicData?.newCustomerAddress[0]
                await Promise.all([
                    await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
                    await iFrameNF_Methods.nameField(page, "LoggedIn", user_address?.first_name +" "+user_address?.last_name),
                    await iFrameNF_Methods.shippingAddressField(page, "Active"),
                    await iFrameNF_Methods.ccDetails(page, "Active"),
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
                ])
                chkoutdynamicData.name = user_address?.first_name +" "+user_address?.last_name
                fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

            } else if(chkoutdynamicData?.loggedInUserAccountType === "multiple addresses fields" ||
                chkoutdynamicData?.loggedInUserAccountType === "delete one of address fields") {
                const user_address = chkoutdynamicData?.newCustomerAddress[1]
                await Promise.all([
                    await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
                    await iFrameNF_Methods.nameField(page, "LoggedIn", user_address?.first_name +" "+user_address?.last_name),
                    await iFrameNF_Methods.apt_Field(page, "Filled", user_address?.address2),
                    await iFrameNF_Methods.company_Field(page, "Filled", user_address?.company),
                    await iFrameNF_Methods.shippingAddressField(page, "Active"),
                    await iFrameNF_Methods.ccDetails(page, "Active"),
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
                ])
                chkoutdynamicData.name = user_address?.first_name +" "+user_address?.last_name
                fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
            }
        }
        console.log("==> NF Checkout LoggedIn User Iframe validated successfully: ✓ ")
    }

    async close_nfCheckoutIframe(page, context) {
        console.log("Step Method :: close_nfCheckoutIframe")
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn)).toBeVisible()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn).click()
        /* Mandate timeout to avoid iframe closing failure */
        await page.waitForTimeout(1000)
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckoutHeader)).toBeHidden()
        if(context.Environment === "QE1"){
            await page.reload()
            await page.waitForTimeout(1000)
        }
        console.log("==> NF Checkout Iframe is closed successfully: ✓ ")
    }

    async verify_orderDetails_nfCheckoutIframe(page, context){
        console.log("Step Method :: verify_orderDetails_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))

        /*=============================================== Verify Order Details Section  ============================================*/
        let itemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.qtyItems).textContent()
        let iframe_itemName1 = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first().textContent()
        let iframe_price1 = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first().textContent()
        let price1 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price1)?.replace('$', '') + '$' : chkoutdynamicData?.price1
        let price2 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price2)?.replace('$', '') + '$' : chkoutdynamicData?.price2

        if (itemsQty === "2 Items") {
            let iframe_itemName2 = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).nth(1).textContent()
            let iframe_price2 = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).nth(1).textContent()
            console.log(iframe_itemName2)
            if (iframe_itemName1 === chkoutdynamicData.itemname2) {
                await expect(iframe_itemName1).toEqual(chkoutdynamicData.itemname2)
                await expect(iframe_price1).toEqual(price2)
                await expect(iframe_itemName2).toEqual(chkoutdynamicData.itemname1)
                await expect(iframe_price2).toEqual(price1)

            } else if (iframe_itemName1 === chkoutdynamicData.itemname1) {
                await expect(iframe_itemName1).toEqual(chkoutdynamicData.itemname1)
                await expect(iframe_price1).toEqual(price1)
                await expect(iframe_itemName2).toEqual(chkoutdynamicData.itemname2)
                await expect(iframe_price2).toEqual(price2)

            }

        } else {
            await expect(iframe_itemName1).toEqual(chkoutdynamicData.itemname1)
            await expect(iframe_price1).toEqual(price1)

        }
        console.log("==> NF Checkout Iframe order details section is validated successfully: ✓ ")
    }

    async verify_helpfulLinks_nfCheckoutIframe(page, context){
        console.log("Step Method :: verify_helpfulLinks_nfCheckoutIframe")

        /*================= Verify section below submit order (Terms of Use & Privacy Policy for 'Save My Info')  =====================*/
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.byPressingSubmit_statement)).toContainText("Powered by NoFraud by pressing  Submit Order  you agree toNoFraud'sTerms of Use")
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.saveMyInfoCheckBox_statement)).toHaveText("Save my info to speed up future ordersPrivacy Policy.")
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.termsOfUseLink_submitOrder).click()
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('Checkout terms of use - By NoFraud')
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.privacyPolicyLink_submitOrder).click()
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('NoFraud Privacy Policy')
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()

        /*============= Verify Helpful links Section  ===============*/
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.termsOfUseLink_helpfulLinksSection).click()
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_header)).toHaveText('Checkout terms of use - By NoFraud')
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.helpfulLinks_closeBtn).click()

        console.log("==> NF Checkout Iframe Terms of Use & Privacy Policy links are validated successfully: ✓ ")
    }

    async verify_nfCheckoutIframeEmptyUI(page, context, start1){
        console.log("Step Method :: verify_nfCheckoutIframeEmptyUI")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.waitForTimeout(5000) /* Timeout to load state of iframe*/
        await this.verify_header_nfCheckoutIframe(page, context)

        if((context.Environment).includes("PERFORMANCE")){
            end = Date.now()
            response = (end - start1) / 1000
            console.log("checkout iframe load -> all fields available -" + response + "s")
        }
        await this.verify_emptyFields_nfCheckoutIframe(page, context)
        

        if (chkoutdynamicData?.viewport === "mobile") {
            await checkoutMethods_Mobile.verify_orderDetails_nfMobileCheckoutIframe(page, context)
        } else {
            await this.verify_orderDetails_nfCheckoutIframe(page, context)
        }
        await this.verify_helpfulLinks_nfCheckoutIframe(page, context)
    }

    async verify_nfCheckoutIframe_LoggedInUI(page, context, start1){
        console.log("Step Method :: verify_nfCheckoutIframe_LoggedInUI")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.waitForTimeout(7000) /* Timeout to load state of iframe*/
        await this.verify_header_nfCheckoutIframe(page, context)

        if((context.Environment).includes("PERFORMANCE")){
            end = Date.now()
            response = (end - start1) / 1000
            console.log("checkout iframe load -> all fields available -" + response + "s")
        }
        await this.verify_loggedInFields_nfCheckoutIframe(page, context)

        if (chkoutdynamicData?.viewport === "mobile") {
            await checkoutMethods_Mobile.verify_orderDetails_nfMobileCheckoutIframe(page, context)
        } else {
            await this.verify_orderDetails_nfCheckoutIframe(page, context)
        }
        await this.verify_helpfulLinks_nfCheckoutIframe(page, context)
    }

    async fill_userEmailInfo_checkoutIframe(page, context, emailType) {
        console.log("Step Method :: fill_userEmailInfo_checkoutIframe")
        let uType, index, email, randomEmail
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        uType = chkoutdynamicData.userType
        index = chkoutData.findIndex(item => item.UserType === uType)
        randomEmail = commonMethods.generateRandomEmail(5, uType)

        /*===================================== adding email information of checkout user ==================================*/
        email = emailType === "mailinatorEmail" ? randomEmail.replace("nofraud.com", "mailinator.com") : randomEmail
        if (uType === "new_guest_good_buyer_incorrect") {
            expect(await iFrameNF_Methods.emailField(page, "InvalidError", chkoutData[index].IncorrectEmail))
        }
        if (uType === "returning_guest_good_buyer_update") {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.resetBtn).click()
        }
        await iFrameNF_Methods.emailField(page, "Enter", email)
        chkoutdynamicData.email = email
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async verify_userEmailInfo_nfCheckoutIframe(page, context) {
        console.log("Step Method :: verifyAndFill_userEmailInfo_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /*===================================== verify email information of checkout user ==================================*/
        if (uType === "returning_guest_good_buyer") {
            expect(await iFrameNF_Methods.emailField(page, "Enter", chkoutdynamicData?.email))
            await page.waitForTimeout(1000)
            await iFrameNF_Methods.emailField(page, "Filled", chkoutdynamicData?.email)

        } else if (uType === "returning_guest_good_buyer_update") {
            expect(await iFrameNF_Methods.emailField(page, "Enter", chkoutdynamicData?.email))
            await page.waitForTimeout(1000)
            await iFrameNF_Methods.emailField(page, "Filled", chkoutdynamicData?.email)

        } else if (uType === "logged_in_good_buyer") {
            expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email))
            chkoutdynamicData.email = chkoutData[index].Email

        } else if (uType === "new_logged_in_good_buyer") {
            expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email))
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> User Email information is verified for "+uType+" on NF Checkout Iframe successfully: ✓ ")
    }

    async fill_user_ShippingName_checkoutIframe(page, context) {
        console.log("Step Method :: fill_user_ShippingName_checkoutIframe")
        let uType, index, name
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        uType = chkoutdynamicData.userType
        index = chkoutData.findIndex(item => item.UserType === uType)
        name = commonMethods.generateRandomFullName(5, uType)

        /*===================================== filling Shipping Name of checkout user ==================================*/
        if (uType === "new_guest_good_buyer_incorrect") {
            expect(await iFrameNF_Methods.nameField(page, "InvalidError", chkoutData[index].IncorrectName))
        }

        if (uType === "new_logged_in_good_buyer") {
            expect(await iFrameNF_Methods.nameField(page, "LoggedInEnter", name))
        } else {
            expect(await iFrameNF_Methods.nameField(page, "Enter", name))
        }
        chkoutdynamicData.name = name

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> User Shipping Name information is filled on NF Checkout Iframe successfully: ✓ ")
    }

    async verify_userShippingName_nfCheckoutIframe(page, context) {
        console.log("Step Method :: verifyAndFill_userShippingName_nfCheckoutIframe")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /*===================================== verify Shipping Name of checkout user ==================================*/
        if (uType === "returning_guest_good_buyer") {
            await iFrameNF_Methods.nameField(page, "Filled", chkoutdynamicData?.name)

        } else if (uType === "returning_guest_good_buyer_update") {
            await iFrameNF_Methods.nameField(page, "Filled", chkoutdynamicData?.name)

        } else if (uType === "logged_in_good_buyer") {
            expect(await iFrameNF_Methods.nameField(page, "LoggedIn", chkoutData[index].FirstName + " " + chkoutData[index].LastName))
            chkoutdynamicData.name = chkoutData[index].FirstName + " " + chkoutData[index].LastName

        } else if (uType === "new_logged_in_good_buyer") {
            expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.newCustomerAddress[0]?.first_name+ " " + chkoutdynamicData?.newCustomerAddress[0]?.last_name))
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> User Shipping Name information is verified for "+uType+" on NF Checkout Iframe successfully: ✓ ")
    }

    async fill_userShippingAddress_nfCheckoutIframe(page, context) {
        console.log("Step Method :: fill_userShippingAddress_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /*===================================== filling shipping Address information of checkout user ====================*/
        const checkoutShippingAddress = chkoutData[index].Address + "," + chkoutData[index].City + "," + chkoutData[index].StateCode + "," + chkoutData[index].Zip + "," + chkoutData[index].CountryCode
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress).fill(checkoutShippingAddress)

        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedShippingAddress).click()
        } catch (error) {
            console.log("**** Address Suggestions are not displayed!!! *****")
            console.log("***** Trying again to click on address suggestions ***")
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedShippingAddress2).click()
        }

        await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].Address+", ")
        await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].City)
        await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].Zip)
        try {
            await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].StateCode)
        } catch (error) {
            await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].State)
        }

        chkoutdynamicData.shippingAddress = checkoutShippingAddress
        chkoutdynamicData.Address = chkoutData[index].Address
        chkoutdynamicData.City = chkoutData[index].City
        chkoutdynamicData.StateCode = chkoutData[index].StateCode
        chkoutdynamicData.State = chkoutData[index].State
        chkoutdynamicData.Zip = chkoutData[index].Zip
        chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
        chkoutdynamicData.Country = chkoutData[index].Country

        if (chkoutData[index].Apt !== "") {
            await iFrameNF_Methods.shippingAddressField(page, "NotIncluded", chkoutData[index]?.Apt)
            await iFrameNF_Methods.apt_Field(page, "Enter", chkoutData[index]?.Apt)
            chkoutdynamicData.Apt = chkoutData[index]?.Apt
        }

        if (chkoutData[index].Company !== "") {
            await iFrameNF_Methods.shippingAddressField(page, "NotIncluded", chkoutData[index]?.Company)
            await iFrameNF_Methods.company_Field(page, "Enter", chkoutData[index]?.Company)
            chkoutdynamicData.Company = chkoutData[index]?.Company
        }

        if (uType?.split("_")[0] !== "demo"){
            await page.waitForTimeout(3000) //remove it after updating the below line
            //await page.waitForResponse(response => response.url().endsWith('with_shipping_address') && response.status() === 200) need to change
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> NF Checkout Iframe User Shipping information is filled Successfully: ✓ ")
    }

    async fill_userShippingAddress_ManualEntry_nfCheckoutIframe(page, context) {
        console.log("Step Method :: fill_userShippingAddress_ManualEntry_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /*===================================== filling shipping Address information using individual fields ====================*/
        if (uType === "logged_in_good_buyer" || uType === "returning_guest_good_buyer_update") {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.clearAutoFillingShipping).click()
        }

        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress).fill(chkoutData[index].Address)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cantFindAddress_enterManually_Btn).click()

        if (uType === "logged_in_good_buyer") {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit_ManualEntry).clear()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName_ManualEntry).clear()
        }
        const countryFullName = chkoutData[index].CountryCode === "US" ? "United States" : chkoutData[index].Country
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.countrySelect_manualEntry).selectOption(countryFullName)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit_ManualEntry).fill(chkoutData[index].Apt)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName_ManualEntry).fill(chkoutData[index].Company)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.postalCode_manualEntry_input).fill(chkoutData[index].Zip)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.city_manualEntry_input).fill(chkoutData[index].City)
        await page.waitForTimeout(2000)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.stateSelect_manualEntry).selectOption(chkoutData[index].StateCode)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.saveAddressBtn_enterManually_Btn).click()
        //await page.waitForResponse(response => response.url().endsWith('with_shipping_address') && response.status() === 200) need to change

        const checkoutShippingAddress = chkoutData[index].Address + "," + chkoutData[index].City + "," + chkoutData[index].StateCode + "," + chkoutData[index].Zip + "," + chkoutData[index].CountryCode

        await iFrameNF_Methods.verify_shippingAddressInfo(page, "Filled", chkoutData[index])
        chkoutdynamicData.shippingAddress = checkoutShippingAddress
        chkoutdynamicData.Address = chkoutData[index].Address
        chkoutdynamicData.Apt = chkoutData[index].Apt
        chkoutdynamicData.City = chkoutData[index].City
        chkoutdynamicData.StateCode = chkoutData[index].StateCode
        chkoutdynamicData.State = chkoutData[index].State
        chkoutdynamicData.Zip = chkoutData[index].Zip
        chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
        chkoutdynamicData.Country = chkoutData[index].Country
        chkoutdynamicData.Company = chkoutData[index].Company

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> "+uType+" User information is filled using individual address fields manually on NF Checkout Iframe successfully: ✓ ")
    }

    async verify_userShippingAddress_nfCheckoutIframe(page, context) {
        console.log("Step Method :: verifyAndFill_userShippingAddress_nfCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        if(uType === "returning_guest_good_buyer_update" || uType === "returning_guest_good_buyer" ) {
            await iFrameNF_Methods.verify_shippingAddressInfo(page, "Filled", chkoutdynamicData)
        } else {
            await iFrameNF_Methods.verify_shippingAddressInfo(page, "Filled", chkoutData[index])
        }

        if(uType === "logged_in_good_buyer") {
            chkoutdynamicData.Address = chkoutData[index].Address
            chkoutdynamicData.City = chkoutData[index].City
            chkoutdynamicData.StateCode = chkoutData[index].StateCode
            chkoutdynamicData.State = chkoutData[index].State
            chkoutdynamicData.Zip = chkoutData[index].Zip
            chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
            chkoutdynamicData.Country = chkoutData[index].Country
            chkoutdynamicData.Company = chkoutData[index].Company
            chkoutdynamicData.Apt = chkoutData[index].Apt
        }

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log("==> User Shipping Address information is verified for "+uType+" on NF Checkout Iframe successfully: ✓ ")
    }

    async verifyAndSelect_userShippingMethodInfo_nfCheckoutIframe(page, context) {
        console.log("Step Method :: verifyAndSelect_userShippingMethodInfo_nfCheckoutIframe")

        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.waitForTimeout(5000) /* avoid shipping address loading issue causing failing credit card*/
        expect(await iFrameNF_Methods.selectShippingMethod(page, "Active"))
        chkoutdynamicData.shippingMethod = await iFrameNF_Methods.selectShippingMethod(page, "Active")
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        //await this.addPhoneNumber(page, context)
        console.log("==> NF Checkout Iframe User Shipping method is selected successfully: ✓ ")
    }

    async addCCDetails(page, context, paymentType) {
        console.log("Step Method :: addCCDetails")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let paymentDataConfig

        if (await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.suggestedCardsClear).isVisible()) {
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.suggestedCardsClear).click()
        }

        if (paymentType === "Credit Card Incorrect") {
            paymentDataConfig = require('../../testData/configData/paymentDataConfig.json')[context.Gateway]["Visa"]
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber).fill("11111")
            await iFrameNF_Methods.ccDetails(page, "Invalid CC")
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber).fill(paymentDataConfig.CCNumber.replace(/\s/g, ""))
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate).fill("11/19")
            await iFrameNF_Methods.ccDetails(page, "Invalid Date")
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate).fill(paymentDataConfig.CCDate)
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv).fill("11")
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber).click()
            await iFrameNF_Methods.ccDetails(page, "Invalid CVV")
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv).fill(paymentDataConfig.CVV)
            await page.waitForTimeout(3000)
            console.log("All error msg's of credit card field are validated with" + paymentType + 'Information and Visa Card details added on the iframe Successfully')

            await iFrameNF_Methods.ccDetails(page, "Filled", paymentDataConfig)
            chkoutdynamicData.ccType = paymentDataConfig.CCType
            chkoutdynamicData.ccNumber = paymentDataConfig.CCNumber.replace(/\s/g, "")
            chkoutdynamicData.cvv = paymentDataConfig.CVV

        } else if(paymentType === "Credit Card") {
            let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber).fill(chkoutData[index].CCNumber.replace(/\s/g, ""))
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate).fill(chkoutData[index].CCDate)
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv).fill(chkoutData[index].CVV)
            await page.waitForTimeout(3000)/* avoid credit card validation error */

            await iFrameNF_Methods.ccDetails(page, "Filled", chkoutData[index])
            chkoutdynamicData.ccType = chkoutData[index].CCType
            chkoutdynamicData.ccNumber = chkoutData[index].CCNumber.replace(/\s/g, "")
            chkoutdynamicData.cvv = chkoutData[index].CVV
            console.log(paymentType + 'Credit Card details have been added on the iframe Successfully')

        } else {
            paymentDataConfig = require('../../testData/configData/paymentDataConfig.json')[context.Gateway][paymentType]
            let capturedResponse;
            page.on('response', async (response) => {
                if (response.url().endsWith('tokenize')) {
                    capturedResponse = response.status();
                }
            });
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber).fill(paymentDataConfig.CCNumber.replace(/\s/g, ""))
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate).fill(paymentDataConfig.CCDate)
            await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv).fill(paymentDataConfig.CVV)
            try{
                await page.waitForResponse(response => response.url().endsWith('tokenize') && response.status() === 200)
            }catch(error){
                await page.waitForTimeout(8000);
                await expect(capturedResponse).toBe(200)
            }
            await iFrameNF_Methods.ccDetails(page, "Filled", paymentDataConfig)
            chkoutdynamicData.ccType = paymentDataConfig.CCType
            chkoutdynamicData.ccNumber = paymentDataConfig.CCNumber.replace(/\s/g, "")
            chkoutdynamicData.cvv = paymentDataConfig.CVV
            console.log(paymentType + ' Credit Card details have been added on the iframe Successfully')
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        await page.waitForTimeout(2000)
    }

    async addCVVDetails(page, context) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        console.log("Step Method :: addCVVDetails")
        await page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv).fill(chkoutData[index].CVV)
        await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toHaveValue(chkoutData[index].CVV)
        console.log('CVV details have been added on the iframe')
    }

    async verifyOrderTotalInfo_mobileCheckoutIframe(page, context) {
        console.log("Step Method :: verifyOrderTotalInfo_mobileCheckoutIframe")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        if (chkoutdynamicData?.viewport === "mobile") {
            await checkoutMethods_Mobile.get_nfIframeOrderTotals_miniCartView_mobile(page, context)
            await checkoutMethods_Mobile.get_nfIframeOrderTotals_submitBtnView_mobile(page, context)
            await commonMethods.compareOrderTotals_Iframe(page, context, "checkoutIframeAmount", "checkoutIframeAmount_miniCart")
        }
    }

    async clickSubmitBtn(page, context) {
        console.log("Step Method :: clickSubmitBtn")
        await page.waitForTimeout(2000) /* wait time needed to load and click on submit button accurately */
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeEnabled()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn).click()
        console.log("==> Order Submitted successfully: ✓ ")
    }

    async validateThankYou(page, context) {
        console.log("Step Method :: validateThankYou")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = chkoutdynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        if (uType === "logged_in_good_buyer") {
            if (context.Platform === "BIGCOMMERCE") {
                await page.waitForTimeout(1000) /* Timout to verify the Thank-you page avoiding false positives of page load*/
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.thankYouMsg)).toContainText('Thank you!', {timeout: 50000})
                if((context.Environment).includes("PERFORMANCE")){
                    end = Date.now()
                    response = (end - start) / 1000
                    console.log("Order Sumitted -> Thank you page visible - "  + response + "s")
                }
                let name_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingNameThankYou).textContent()
                let address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressThankYou).nth(0).textContent()
                let addressApt_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressThankYou).nth(1).textContent()
                chkoutdynamicData.orderNumber = (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderDetails).textContent()).match(/\d+/)
    
                try {
                    await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name + ' - ' + chkoutData[index].Company)
                } catch (error) {
                    await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name)
                }
    
                await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].Address + ", " + chkoutData[index].City + ", ")
                try {
                    await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].StateCode + ", " + chkoutData[index].Zip + ", ")
                } catch (error) {
                    await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].State + ", " + chkoutData[index].Zip + ", ")
                }
    
                try {
                    await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + chkoutData[index].CountryCode)
                } catch (error) {
                    try {
                        await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + chkoutData[index].Country)
                    } catch (error) {
                        const country = chkoutData[index].CountryCode === "US" ? "USA" : chkoutData[index].CountryCode
                        await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + country)
                    }
                }
                // try {
                //     await expect(addressApt_ThankYouPage_nfIframe).toEqual(chkoutData[index].Apt)
                // } catch (error) {
                //     await expect(addressApt_ThankYouPage_nfIframe).toEqual("#" + chkoutData[index].Apt)
                // } uncomment the block once the bug is fixed
    
    
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailThankYou)).toHaveText(chkoutdynamicData.email)
    
    
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodThankYouPage)).toHaveText(chkoutdynamicData.shippingMethod)
                //Uncomment once payment type is set for store credit
                // if (uType === "paypal_guest_good_buyer") {
                //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cardThankYou)).toContainText(paymentGatewayConfig.paypalBuyerEmail)
                // } else {
                //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cardThankYou)).toContainText(chkoutdynamicData.ccNumber.slice(-4))
                // }
    
                // if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage).isVisible()) {
                //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage)).toContainText(chkoutdynamicData.billing_name)
                // }
                // if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).isVisible()) {
                //     const billing_address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).nth(0).textContent()
                //     await console.log(billing_address_ThankYouPage_nfIframe)
                //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingAddress)
                //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCity)
                //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingZip)
    
                //     try {
                //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingStateCode)
                //     } catch (error) {
                //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingState)
                //     }
                //     try {
                //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCountryCode)
                //     } catch (error) {
                //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCountry)
                //     }
    
                // } need to add the correct api to get billing information on the thank you page
                if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingPhone_ThankYouPage).isVisible()) {
                    const phoneNumberThankYouPage = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingPhone_ThankYouPage).textContent()
                    await expect(phoneNumberThankYouPage?.replace(/\D/g, "")).toContain(chkoutdynamicData.addedPhoneNumber)
                }
                //uncomment if logged in user gtes redirected to native thank you page
                // chkoutdynamicData.orderNumber = (await page.locator(bigcomThankYouPage.title).textContent()).match(/\d+/)
                // // await expect(page.locator(bigcomThankYouPage.shippingTotal)).toContainText("$" + chkoutdynamicData.checkoutIframeAmount.shipping)
                // if (chkoutdynamicData?.paymentType !== "Store Credit") {
                //     await expect(page.locator(bigcomThankYouPage.orderTotal)).toHaveText("$" + chkoutdynamicData.checkoutIframeAmount.total)
                // }
                // await expect(page.locator(bigcomThankYouPage.shippingInfoName)).toHaveText(chkoutData[index].FirstName + " " + chkoutData[index].LastName)
                // await expect(page.locator(bigcomThankYouPage.shippingInfoStreet)).toHaveText(chkoutData[index].Address)
                // await expect(page.locator(bigcomThankYouPage.shippingInfoApt)).toHaveText("#" + chkoutData[index].Apt)
                // await expect(page.locator(bigcomThankYouPage.shippingInfoCity)).toContainText(chkoutData[index].State + " " + chkoutData[index].Zip)

            } else {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.thankYouMsg)).toContainText('Thank you!', {timeout: 50000})
                let name_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingNameThankYou).textContent()
                let address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressThankYou).nth(0).textContent()
                chkoutdynamicData.orderNumber = (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderDetails).textContent()).match(/\d+/)

                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailThankYou)).toHaveText(chkoutData[index].Email)
                try {
                    await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name + ' - ' + chkoutData[index].Company)
                } catch (error) {
                    await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name)
                }
                await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].Address)
                await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].City)
                await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].Zip)

                try {
                    await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].StateCode)
                } catch (error) {
                    await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].State)
                }

                try {
                    await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].CountryCode)
                } catch (error) {
                    try {
                        await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].Country)
                    } catch (error) {
                        const country = chkoutData[index].CountryCode === "US" ? "USA" : chkoutData[index].CountryCode
                        await expect(address_ThankYouPage_nfIframe).toContain(country)
                    }
                }

            }
        } else if(uType === "new_guest_good_buyer_bopis"){
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.thankYouMsg)).toContainText('Thank you!', {timeout: 50000})
            if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage).isVisible()) {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage)).toContainText(chkoutdynamicData.name)
            }
            if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).nth(1).isVisible()) {
                const billing_address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).textContent()
                await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].Address)
                await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].City)
                await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].Zip)

                try {
                    await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].StateCode)
                } catch (error) {
                    await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].State)
                }
                try {
                    await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].CountryCode)
                } catch (error) {
                    await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].Country)
                }

            }
            try{
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailThankYou)).toHaveText((chkoutdynamicData.email))
            }catch(error){
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingEmail_ThankYouPage)).toHaveText((chkoutdynamicData.email))
            }
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cardThankYou)).toContainText(chkoutdynamicData.ccNumber.slice(-4))
            chkoutdynamicData.orderNumber = (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderDetails).textContent()).match(/\d+/)
        } //else if (uType === "new_logged_in_good_buyer") {
            
            // chkoutdynamicData.orderNumber = (await page.locator(bigcomThankYouPage.title).textContent()).match(/\d+/)
            // await expect(page.locator(bigcomThankYouPage.orderTotal)).toHaveText("$" + chkoutdynamicData.checkoutIframeAmount.total)
            // await expect(page.locator(bigcomThankYouPage.shippingInfoName)).toHaveText(chkoutdynamicData.name)

            // if(chkoutdynamicData?.loggedInUserAccountType === "delete one of address fields") {
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoStreet)).toHaveText(chkoutData[index].Address1)
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoApt)).toContainText(chkoutData[index].Apt1)
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoCity)).toContainText(chkoutData[index].State1 + " " + chkoutData[index].Zip1)
            // } else {
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoStreet)).toHaveText(chkoutData[index].Address)
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoApt)).toContainText(chkoutData[index].Apt)
            //     await expect(page.locator(bigcomThankYouPage.shippingInfoCity)).toContainText(chkoutData[index].State + " " + chkoutData[index].Zip)
            // }

        //} 
        else {
            await page.waitForTimeout(1000) /* Timout to verify the Thank-you page avoiding false positives of page load*/
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.thankYouMsg)).toContainText('Thank you!', {timeout: 50000})
            if((context.Environment).includes("PERFORMANCE")){
                end = Date.now()
                response = (end - start) / 1000
                console.log("Order Sumitted -> Thank you page visible - "  + response + "s")
            }
            let name_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingNameThankYou).textContent()
            let address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressThankYou).nth(0).textContent()
            let addressApt_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressThankYou).nth(1).textContent()
            chkoutdynamicData.orderNumber = (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.orderDetails).textContent()).match(/\d+/)

            try {
                await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name + ' - ' + chkoutData[index].Company)
            } catch (error) {
                await expect(name_ThankYouPage_nfIframe).toContain(chkoutdynamicData.name)
            }

            await expect(address_ThankYouPage_nfIframe).toContain(chkoutData[index].Address + ", " + chkoutData[index].City + ", ")
            try {
                await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].StateCode + ", " + chkoutData[index].Zip + ", ")
            } catch (error) {
                await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].State + ", " + chkoutData[index].Zip + ", ")
            }

            try {
                await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + chkoutData[index].CountryCode)
            } catch (error) {
                try {
                    await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + chkoutData[index].Country)
                } catch (error) {
                    const country = chkoutData[index].CountryCode === "US" ? "USA" : chkoutData[index].CountryCode
                    await expect(address_ThankYouPage_nfIframe).toContain(", " + chkoutData[index].Zip + ", " + country)
                }
            }
            // try {
            //     await expect(addressApt_ThankYouPage_nfIframe).toEqual(chkoutData[index].Apt)
            // } catch (error) {
            //     await expect(addressApt_ThankYouPage_nfIframe).toEqual("#" + chkoutData[index].Apt)
            // } uncomment the block once the bug is fixed


            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailThankYou)).toHaveText(chkoutdynamicData.email)


            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodThankYouPage)).toHaveText(chkoutdynamicData.shippingMethod)
            if (uType === "paypal_guest_good_buyer") {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cardThankYou)).toContainText(paymentGatewayConfig.paypalBuyerEmail)
            } else {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.cardThankYou)).toContainText(chkoutdynamicData.ccNumber.slice(-4))
            }

            // if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage).isVisible()) {
            //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingName_ThankYouPage)).toContainText(chkoutdynamicData.billing_name)
            // }
            // if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).isVisible()) {
            //     const billing_address_ThankYouPage_nfIframe = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddress_ThankYouPage).nth(0).textContent()
            //     await console.log(billing_address_ThankYouPage_nfIframe)
            //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingAddress)
            //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCity)
            //     await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingZip)

            //     try {
            //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingStateCode)
            //     } catch (error) {
            //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingState)
            //     }
            //     try {
            //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCountryCode)
            //     } catch (error) {
            //         await expect(billing_address_ThankYouPage_nfIframe).toContain(chkoutData[index].BillingCountry)
            //     }

            // } need to add the correct api to get billing information on the thank you page
            if (await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingPhone_ThankYouPage).isVisible()) {
                const phoneNumberThankYouPage = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingPhone_ThankYouPage).textContent()
                console.log(phoneNumberThankYouPage)
                await expect(phoneNumberThankYouPage?.replace(/\D/g, "")).toContain(chkoutdynamicData.addedPhoneNumber)
            }
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log('Order submission details on NF Checkout Iframe Thank you page are validated successfully : ✓')
    }

    async validate_MagentoCheckout_ThankYouPage(page, context) {
        console.log("Step Method :: validate_MagentoCheckout_ThankYouPage")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.orderNumber = []
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))

        await page.waitForTimeout(1000) /* Timout to verify the Thank-you page avoiding false positives of page load*/
        await page.waitForSelector(magentoCheckoutPage.orderNumberThankYouPage_magentoCheckout)
        chkoutdynamicData.orderNumber[0] = await page.locator(magentoCheckoutPage.orderNumberThankYouPage_magentoCheckout).textContent()

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log('Order submission details on Magento Checkout Thank you page are validated successfully : ✓')
    }

    async addPayPalDetails(page, context) {
        console.log("Step Method :: addPayPalDetails")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.waitForTimeout(2000)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaymentMethod).click()
        await page.waitForTimeout(2000)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaypalPayment).click()
        await page.waitForTimeout(2000)

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()
        await iframeNF.waitForSelector(checkoutPage.paypalBtn)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.paypalBtn).isVisible()

        const paypalPopupPromise = page.waitForEvent('popup')
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.paypalBtn).click()

        const paypalPopup = await paypalPopupPromise
        await paypalPopup.waitForLoadState()
        console.log(await paypalPopup.title())

        try{
            await paypalPopup.locator(paypalPage.declineButton).click()
        } catch (e){
            console.log("cookies warning msg is not visible......!!!")
        }

        await paypalPopup.locator(paypalPage.userEmail).fill(paymentGatewayConfig.paypalBuyerEmail)
        try{
            await paypalPopup.locator(paypalPage.nextBtn).click()
        } catch (e){
            console.log("next button is not visible......!!!")
        }
        await paypalPopup.locator(paypalPage.password).fill(paymentGatewayConfig.paypalBuyerPassword)
        await paypalPopup.waitForLoadState()
        await paypalPopup.waitForTimeout(1000)
        await paypalPopup.locator(paypalPage.loginBtn).click()
        await expect(paypalPopup.locator(paypalPage.submitOrder)).toBeVisible()
        await expect(paypalPopup.locator(paypalPage.buyerShippingName)).toHaveText(`Ship to ${chkoutdynamicData.name}`)
        let buyerTotal = (await paypalPopup.locator(paypalPage.buyerOrderTotal).textContent())
        expect(Number(buyerTotal.replace('$', ''))).toEqual(chkoutdynamicData?.checkoutIframeAmount?.total)
        await paypalPopup.waitForTimeout(2000)
        await paypalPopup.locator(paypalPage.submitOrder).click()


        /* @deprecated

        const [page1] = await Promise.all([
            page.waitForEvent('popup'),
            page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.paypalBtn).click()
        ])
        await page1.waitForLoadState('load')
        try{
            if(page1.locator(paypalPage.paypalCookies_closeBtn).isVisible()) {
                await page1.locator(paypalPage.declineButton).click()
            }
        } catch (e){
            console.log("cookies warning msg is not visible......!!!")
        }

        await page1.locator(paypalPage.userEmail).fill(paymentGatewayConfig.paypalBuyerEmail)
        if (await page1.locator(paypalPage.nextBtn).isVisible()) {
            await page1.locator(paypalPage.nextBtn).click()
        }
        await page1.locator(paypalPage.password).fill(paymentGatewayConfig.paypalBuyerPassword)
        await page1.waitForLoadState('load')
        await page1.waitForTimeout(1000)
        await page1.locator(paypalPage.loginBtn).click()
        await expect(page1.locator(paypalPage.submitOrder)).toBeVisible()
        await expect(page1.locator(paypalPage.buyerShippingName)).toHaveText(`Ship to ${chkoutdynamicData.name}`)
        let buyerTotal = (await page1.locator(paypalPage.buyerOrderTotal).textContent())
        expect(Number(buyerTotal.replace('$', ''))).toEqual(chkoutdynamicData?.checkoutIframeAmount?.total)
        await page.waitForTimeout(2000)
        await page1.locator(paypalPage.submitOrder).click()

         */

    }

    async addStoreCredit(page, context) {
        console.log("Step Method :: addStoreCredit")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.storeCredit)).toHaveText(`Apply $${parseFloat(chkoutdynamicData.checkoutIframeAmount.grandTotal).toFixed(2)} store credit to order`)
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.storeCreditCheckbox).click()
        chkoutdynamicData.paymentType = "Store Credit"
        chkoutdynamicData.orderTotalAmount_priorStoreCredit = chkoutdynamicData?.checkoutIframeAmount?.grandTotal
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async addCouponCode(page, context) {
        console.log("Step Method :: addCouponCode")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        if (chkoutdynamicData?.viewport === "mobile") {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftBtn_mobile)).toBeEnabled()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftBtn_mobile).click()

        } else {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftBtn)).toBeEnabled()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftBtn).click()
        }
        console.log('Coupon button was pressed')
        await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftInput)).toBeEnabled()
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftInput).fill('10off')
        console.log('Coupon code was filled ')
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponGiftApplyBtn).click()
        console.log('Coupon apply button was pressed')
        if (chkoutdynamicData?.viewport === "mobile") {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponTotalWrapper_mobile)).toBeVisible()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartBtn_iframe_mobile).click()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponTotalWrapper)).toBeVisible()
            await page.waitForTimeout(1000)
            await page.touchscreen.tap(1, 1);
        } else {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.couponTotalWrapper)).toBeVisible()
        }
        console.log('Coupon total wrapper is visible')
        chkoutdynamicData.couponCode = "10off"
        chkoutdynamicData.couponApplied = true
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async addOrderNotes(page, context) {
        console.log("Step Method :: addOrderNotes")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        if (chkoutdynamicData?.viewport === "mobile") {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.miniCartBtn_iframe_mobile).click()
        }
        await page.frameLocator(checkoutPage.iFrame).locator('.order-notes-button').click()
        await page.frameLocator(checkoutPage.iFrame).locator('.order-notes-input').fill('Test Notes')
        chkoutdynamicData.orderNotesApplied = true
        chkoutdynamicData.orderNotes = "Test Notes"
        if (chkoutdynamicData?.viewport === "mobile") {
            await page.waitForTimeout(1000)
            await page.touchscreen.tap(1, 1);
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async addPhoneNumber(page, context) {
        console.log("Step Method :: addPhoneNumber")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)
        // if (chkoutdynamicData?.createCartResponce?.settings?.contactPhone?.isEnabled === true ||
        //     chkoutdynamicData?.createCartResponce?.settings?.plugins?.newsletter?.consent?.hasSms === true) {
        //     try {
        //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode).nth(1).fill(chkoutData[index].PhoneNumber)
        //     } catch (error) {
        //         await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe).fill(chkoutData[index].PhoneNumber)
        //     }
        //     await page.waitForTimeout(1000)
        //     chkoutdynamicData.addedPhoneNumber = chkoutData[index].PhoneNumber
        //     fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        // }
        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode).nth(1).fill(chkoutData[index].PhoneNumber)
        } catch (error) {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe).fill(chkoutData[index].PhoneNumber)
        }
        await page.waitForTimeout(1000)
        chkoutdynamicData.addedPhoneNumber = chkoutData[index].PhoneNumber
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async checkSubscriptionNewsletter(page) {
        console.log("Step Method :: checkSubscriptionNewsletter")
        await expect(page.frameLocator(checkoutPage.iFrame).locator('//p[@class="warn"][contains(text(),"Subscribe to our Newsletter")]')).toBeVisible()
    }

    async verifyHelpfulLinks(page, context) {
        console.log("Step Method :: verifyHelpfulLinks")
        const pagePromise = context.waitForEvent('page')
        await page.frameLocator(checkoutPage.iFrame).locator('a:has-text("Return Policy")').click()
        const newPage = await pagePromise
        await newPage.waitForLoadState()
        await expect(newPage).toHaveTitle("Google")
        await page.frameLocator(checkoutPage.iFrame).locator('a:has-text("Store Terms")')
        const newPage1 = await pagePromise
        await newPage1.waitForLoadState()
        await expect(newPage1).toHaveTitle("Google")
        await page.frameLocator(checkoutPage.iFrame).locator('a:has-text("Store Privacy Policy")')
        const newPage2 = await pagePromise
        await newPage2.waitForLoadState()
        await expect(newPage2).toHaveTitle("Google")
        await page.frameLocator(checkoutPage.iFrame).locator('a:has-text("Google")')
        const newPage3 = await pagePromise
        await newPage3.waitForLoadState()
        await expect(newPage3).toHaveTitle("Google")
        await newPage3.close()
        await newPage.close()
        await newPage1.close()
        await newPage2.close()
    }

    async verifyKlaviyoEmail(page, context) {
        console.log("Step Method :: verifyKlaviyoEmail")
        const chkoutdata = await JSON.parse(fs.readFileSync(context.dynamicJson))
        await page.locator("input#inbox_field").fill(chkoutdata.email)
        await page.locator(".primary-btn").click()
        await expect(page.locator('(//table[@class="table-striped jambo_table"])[1]')).toBeVisible()
    }

    async getIframeAmountDetails_nfCheckoutStore(page, context) {
        console.log("Step Method :: getIframeAmountDetails_nfCheckoutStore")
        const chkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const storeSymbol = await chkoutDynamicData?.storeAmount?.currency
        const iframeLocator = await page.frameLocator(checkoutPage.iFrame)

        // ============= Order total info ===================
        const originOrderTotal = await iframeLocator.locator(checkoutPage.orderTotal_iframe).textContent()
        const orderTotal = Number(originOrderTotal.match(/-?\d+(\.\d+)?/g))
        console.log(orderTotal)

        // ================ Tax info ========================
        const originTax = await iframeLocator.locator('.default', {hasText: 'Tax'}).first().textContent()
        const tax = Number(originTax.match(/-?\d+(\.\d+)?/g))

        // ================ Subtotal info ===================
        const originSubtotal = await iframeLocator.locator('.default', {hasText: 'Subtotal'}).first().textContent()
        const subtotal = Number(originSubtotal.match(/-?\d+(\.\d+)?/g))

        // ================ Shipping info ===================
        const originShipping = await iframeLocator.locator('.default', {hasText: 'Shipping'}).first().textContent()
        const shipping = Number(originShipping.match(/-?\d+(\.\d+)?/g))

        // =============== Discount info ====================
        const isDiscountAmount = chkoutDynamicData?.storeAmount?.discount > 0
        let discount = 0
        if (isDiscountAmount) {
            const originDiscount = await iframeLocator.locator('.default', {hasText: 'Discount'}).first().textContent()
            discount = Number(originDiscount.match(/-?\d+(\.\d+)?/g))
        }
        // ============= Coupon block info ===================
        const isCouponApplied = chkoutDynamicData?.createCartResponce?.settings?.coupon?.isEnabled === true && chkoutDynamicData?.couponApplied === true
        let couponCode, couponAmount
        if (isCouponApplied) {
            const couponWrapper = await iframeLocator.locator('.coupon-total', {hasText: 'Coupon'}).first()
            couponCode = await couponWrapper.locator('.coupon-code').textContent()
            const originCouponAmount = await iframeLocator.locator('//div[@class="app-sidebar"]//div[@class="coupon-total"]//span[contains(text(),"$")]').textContent()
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

        // ===================================================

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

    async verifyBillingError_fillBillingNumber(page, context, phoneNumber) {
        console.log("Step Method :: verifyBillingError_fillBillingNumber")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()
        await expect(iframeNF.locator(checkoutPage.cardDeclinedErrorMsg_nfIframe)).toBeVisible()
        await expect(iframeNF.locator(checkoutPage.cardDeclinedErrorMsg_nfIframe)).toContainText('Card declined, please verify your input and try again')
        //confirm, if remove delete from  here as well// await expect(iframeNF.locator(checkoutPage.fixErrorsMsg_nfIframe)).toBeVisible()
        // await expect(iframeNF.locator(checkoutPage.fixErrorsMsg_nfIframe)).toContainText('Please fix Errors above, before Submitting Order.')
        // await expect(iframeNF.locator(checkoutPage.errorBillingPhoneInRed)).toBeVisible()
        try {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode).nth(1)).toBeVisible()
        } catch (error) {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe)).toBeVisible()
        }

        let phone
        if (phoneNumber === "InvalidPhoneNumber") {
            phone = chkoutData[index].billingInvalidPhone
        } else {
            phone = chkoutData[index].PhoneNumber
        }
        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode).nth(1).fill(phone)
        } catch (error) {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe).fill(phone)
        }
        //await iframeNF.locator(checkoutPage.errorBillingPhoneInRed).fill(phone)
        await page.waitForTimeout(2000)
        chkoutdynamicData.addedPhoneNumber = phone
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async fillBillingAddress_nfCheckout(page, context, billingType) {
        console.log("Step Method :: fillBillingAddress_nfCheckout")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()
        if (billingType === "Card Declined Billing") {
            await expect(iframeNF.locator(checkoutPage.cardDeclinedErrorMsg_nfIframe)).toBeVisible()
            await expect(iframeNF.locator(checkoutPage.cardDeclinedErrorMsg_nfIframe)).toContainText('Card declined, please provide additional Billing information')
        } else {
            await expect(iframeNF.locator(checkoutPage.additionalBillingRequiredWarning)).toBeVisible()
            await expect(iframeNF.locator(checkoutPage.additionalBillingRequiredWarning)).toContainText('Looks like we need additional Billing information')
        }

        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingNameInput).fill(chkoutData[index].FullName)
        const checkoutAddress = chkoutData[index].BillingAddress + "," + chkoutData[index].BillingCity + "," + chkoutData[index].BillingStateCode + "," + chkoutData[index].BillingZip + "," + chkoutData[index].BillingCountryCode
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddressInput).fill(checkoutAddress)
        chkoutdynamicData.billing_address = checkoutAddress
        chkoutdynamicData.billing_name = chkoutData[index].FullName

        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedBillingAddress).click()
        } catch (error) {
            console.log("**** Address Suggestions are not displayed!!! *****")
            console.log("***** Trying again to click on address suggestions ***")
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedBillingAddress).click()
        }

        // await expect(iframeNF.locator(checkoutPage.billingPhoneInput)).toBeVisible()
        // await iframeNF.locator(checkoutPage.billingPhoneInput).fill(chkoutData[index].PhoneNumber)
        try {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode)).toBeVisible()
        } catch (error) {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe)).toBeVisible()
        }

        let phone
        phone = chkoutData[index].PhoneNumber
        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe_new_withCountryCode).fill(phone)
        } catch (error) {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.phoneNumber_iframe).fill(phone)
        }
        await page.waitForTimeout(2000)
        chkoutdynamicData.addedPhoneNumber = phone
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async fill_userBOPISInfo_checkoutIframe(page, context) {
        console.log("Step Method ::     async fill_userBOPISInfo_checkoutIframe")
        let uType, index, name
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        uType = chkoutdynamicData.userType
        index = chkoutData.findIndex(item => item.UserType === uType)
        name = commonMethods.generateRandomFullName(5, uType)
        /*===================================== filling SHipping Name of checkout user ==================================*/
        expect(await iFrameNF_Methods.nameField(page, "Enter", name))
        chkoutdynamicData.name = name

        /*===================================== filling Billing Address of checkout user ==================================*/
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.pickup).click()
        try{
            await expect(await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.pickupStoreAddressname)).toHaveText('123 Melrose Street')
        }catch(error){
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.pickupStoreAddress).click()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.pickupStoreAddressname2).click()
            await expect(await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.pickupStoreAddress)).toHaveText('123 Melrose Street')
        }
        console.log("**** Pickup in store address is correct!!! *****")
        await page.waitForTimeout(2000)
        const checkoutAddress = chkoutData[index].Address + "," + chkoutData[index].City + "," + chkoutData[index].StateCode + "," + chkoutData[index].Zip + "," + chkoutData[index].CountryCode
        await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.billingAddressInput).fill(checkoutAddress)
        chkoutdynamicData.billing_address = checkoutAddress
        try {
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedBillingAddress).click()
        } catch (error) {
            console.log("**** Address Suggestions are not displayed!!! *****")
            console.log("***** Trying again to click on address suggestions ***")
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectSuggestedBillingAddress).click()
        }
        console.log("**** Added Billing Address *****")
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        await page.waitForTimeout(5000)
    }

    async verifyAndFill_user_RequiredShippingInfo(page, context) {
        console.log("Step Method :: verifyAndFill_MissingUserInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)

        const checkoutShippingAddress = chkoutData[index].Address + "," + chkoutData[index].City + "," + chkoutData[index].StateCode + "," + chkoutData[index].Zip + "," + chkoutData[index].CountryCode
        await iFrameNF_Methods.apt_Field(page, "Enter", chkoutData[index].Apt)

        chkoutdynamicData.shippingAddress = checkoutShippingAddress
        chkoutdynamicData.Address = chkoutData[index].Address
        chkoutdynamicData.City = chkoutData[index].City
        chkoutdynamicData.StateCode = chkoutData[index].StateCode
        chkoutdynamicData.State = chkoutData[index].State
        chkoutdynamicData.Zip = chkoutData[index].Zip
        chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
        chkoutdynamicData.Country = chkoutData[index].Country
        chkoutdynamicData.Company = chkoutData[index].Company
        chkoutdynamicData.Apt = chkoutData[index].Apt

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log('==> Newly Created LoggedIn user optional empty fields are validated and filled on the NF Checkout Iframe')
    }

    async verifyAndSelect_user_OtherShippingInfo(page, context) {
        console.log("Step Method :: verifyAndSelect_user_OtherShippingInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)

        /* ============== verify shipping address field for multiple addresses User  ================= */
        let address1_loggedInUser = chkoutdynamicData?.newCustomerAddress[0]
        let address2_loggedInUser = chkoutdynamicData?.newCustomerAddress[1]

        if(chkoutdynamicData?.loggedInUserAccountType === "multiple addresses fields" ||
            chkoutdynamicData?.loggedInUserAccountType === "delete one of address fields") {

            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.address1)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.city)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.postal_code)
            try {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].StateCode)
            } catch (error) {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].State)
            }

            await iFrameNF_Methods.apt_Field(page, "Filled", address2_loggedInUser?.address2)
            await iFrameNF_Methods.company_Field(page, "Filled", chkoutData[index].Company)

            /*======================= select another shipping address of the user =======================*/
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.clearAutoFillingShipping).click()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress).click()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectShipping_2nd_suggestedAddress).click()

            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address1_loggedInUser?.address1)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address1_loggedInUser?.city)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address1_loggedInUser?.postal_code)
            try {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].StateCode)
            } catch (error) {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].State)
            }

            await iFrameNF_Methods.company_Field(page, "Filled", chkoutData[index].Company)
        }

        if(chkoutdynamicData?.loggedInUserAccountType === "multiple addresses fields") {
            await iFrameNF_Methods.apt_Field(page, "Enter", address1_loggedInUser?.address2) /*bug*/
        }

        chkoutdynamicData.Address = address1_loggedInUser?.address1
        chkoutdynamicData.City = address1_loggedInUser?.city
        chkoutdynamicData.StateCode = chkoutData[index].StateCode
        chkoutdynamicData.State = chkoutData[index].State
        chkoutdynamicData.Zip = address1_loggedInUser?.postal_code
        chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
        chkoutdynamicData.Country = chkoutData[index].Country
        chkoutdynamicData.Company = chkoutData[index].Company
        chkoutdynamicData.Apt = address1_loggedInUser?.address2

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log('==> Newly Created LoggedIn user optional empty fields are validated and filled on the NF Checkout Iframe')
    }

    async verifyAndDelete_user_OtherShippingInfo(page, context) {
        console.log("Step Method :: verifyAndDelete_user_OtherShippingInfo")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const index = chkoutData.findIndex(item => item.UserType === chkoutdynamicData.userType)

        /* ============== verify shipping address field for multiple addresses User  ================= */
        let address2_loggedInUser = chkoutdynamicData?.newCustomerAddress[1]

        if(chkoutdynamicData?.loggedInUserAccountType === "delete one of address fields") {
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.address1)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.city)
            await iFrameNF_Methods.shippingAddressField(page, "LoggedIn", address2_loggedInUser?.postal_code)
            try {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].StateCode)
            } catch (error) {
                await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].State)
            }

            await iFrameNF_Methods.apt_Field(page, "Filled", address2_loggedInUser?.address2)
            await iFrameNF_Methods.company_Field(page, "Filled", chkoutData[index].Company)
        }

        chkoutdynamicData.Address = address2_loggedInUser?.address1
        chkoutdynamicData.City = address2_loggedInUser?.city
        chkoutdynamicData.StateCode = chkoutData[index].StateCode
        chkoutdynamicData.State = chkoutData[index].State
        chkoutdynamicData.Zip = address2_loggedInUser?.postal_code
        chkoutdynamicData.CountryCode = chkoutData[index].CountryCode
        chkoutdynamicData.Country = chkoutData[index].Country
        chkoutdynamicData.Apt = address2_loggedInUser?.address2
        chkoutdynamicData.Company = chkoutData[index]?.Company

        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
        console.log('==> Newly Created LoggedIn user address fields are validated and filled on the NF Checkout Iframe')
    }

    async addShippingProtection(page, context) {
        console.log("Step Method :: addShippingProtection")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const isShippingProtectionAvailable = chkoutdynamicData?.createCartResponce?.plugin?.shippingProtection;

        if (isShippingProtectionAvailable) {
            console.log('Shipping protection is available');
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Package Protect', timeout: 100 * 1000 })).toBeVisible();
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Package Protect', timeout: 100 * 1000 }).locator('.add-btn').click();
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectTotal, { hasText: 'Package Protect' }).nth(2)).toBeVisible();
            await commonMethods.getCreateCartResponce(page, context);
            console.log('Shipping protection was applied');
        } else {
            console.log('Shipping protection is unavailable');
        }
    }

    async removeSignatureRequired(page, context) {
        console.log("Step Method :: removeSignatureRequired")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const isCustomerSignatureAvailable = chkoutdynamicData?.createCartResponce?.plugin?.customerSignature?.sku;
        if (isCustomerSignatureAvailable) {
            await page.waitForTimeout(5000);
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Signature Required', timeout: 100 * 1000 }).locator('.remove-btn').click();
            console.log('Pressed remove Signature required button');
        } else {
            console.log('Signature required is un available');
        }
    }

    async removeShippingProtection(page, context) {
        console.log("Step Method :: removeShippingProtection")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const isShippingProtectionAvailable = chkoutdynamicData?.createCartResponce?.plugin?.shippingProtection?.sku;
        if (isShippingProtectionAvailable) {
            await page.waitForTimeout(5000);
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Package Protect', timeout: 100 * 1000 }).locator('.remove-btn').click();
            console.log('Pressed remove Shipping Protection button');
        } else {
            console.log('Shipping Protection is un available');
        }
    }

    async removeShippingAddress(page, context) {
        console.log("Step Method :: removeShippingAddress")
        await page.frameLocator(checkoutPage.iFrame).locator("//div[contains(@class,'nf-google__indicator nf-google__clear-indicator')]").click();
        console.log('Pressed remove Shipping address button');
    }

    async addSignatureRequired(page, context) {
        console.log("Step Method :: addSignatureRequired")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        console.log('Inspection, is Signature Required is available');
        const isShippingProtectionAvailable = chkoutdynamicData?.createCartResponce?.plugin?.customerSignature;

        if (isShippingProtectionAvailable) {
            console.log('Signature Required is available');
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Signature Required', timeout: 100 * 1000 })).toBeVisible();
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectionWrapper, { hasText: 'Signature Required', timeout: 100 * 1000 }).locator('.add-btn').click();
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.protectTotal, { hasText: 'Signature Required' }).nth(2)).toBeVisible();
            await commonMethods.getCreateCartResponce(page, context);
            console.log('Signature Required was applied');
        } else {
            console.log('Signature Required is unavailable');
        }
    }


    /* Old Methods @deprecated */

    // async verifyLoggedInUserInfo(page, context, addressInfo) {
    //     console.log("Step Method :: verifyLoggedInUserInfo")
    //     const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
    //
    //     if (chkoutdynamicData.userType === "new_logged_in_good_buyer") {
    //         if (chkoutdynamicData?.viewport === "mobile") {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile)).toHaveText("Log-out")
    //         } else {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe)).toHaveText("Log-out")
    //         }
    //         expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email))
    //
    //     }
    //     await iFrameNF_Methods.shippingAddressField(page, addressInfo)
    //     console.log('==> Newly Created LoggedIn user information is validated on the NF Checkout Iframe')
    // }

    // async validateIframeUI(page, context, start1) {
    //     console.log("Step Method :: validateIframeUI")
    //     const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
    //     let uType = chkoutdynamicData.userType
    //     let index = chkoutData.findIndex(item => item.UserType === uType)
    //     if (context.Platform === "BIGCOMMERCE") {
    //         /* URL validation */
    //         await expect(page).toHaveURL(/checkout/)
    //         /* Waiting for detail API to be executed */
    //         // await Promise.all([
    //         //     await page.waitForResponse(response => response.url().endsWith('details') && response.status() === 200)
    //         // ])
    //     }
    //     /*===================================== Validating No Fraud Checkout Iframe Elements ==================================*/
    //     /*Wait for 5 sec timout to avoid iframe loading failures*/
    //     await page.waitForTimeout(5000)
    //     await this.verify_nfCheckout_Header(page, context)
    //     if((context.Environment).includes("PERFORMANCE")){
    //         end = Date.now()
    //         response = (end - start1) / 1000
    //         console.log("checkout iframe load -> all fields available -" + response + "s")
    //     }
    //
    //     let nf_iFrameState = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe).textContent()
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
    //
    //         if(chkoutdynamicData?.loggedInUserAccountType === "no address fields") {
    //             await Promise.all([
    //                 await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
    //                 await iFrameNF_Methods.nameField(page, "Empty"),
    //                 await iFrameNF_Methods.shippingAddressField(page, "Empty"),
    //                 await iFrameNF_Methods.ccDetails(page, "Empty"),
    //                 await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //             ])
    //         } else if(chkoutdynamicData?.loggedInUserAccountType === "required address fields") {
    //             const user_address = chkoutdynamicData?.newCustomerAddress[0]
    //             await Promise.all([
    //                 await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
    //                 await iFrameNF_Methods.nameField(page, "LoggedIn", user_address?.first_name +" "+user_address?.last_name),
    //                 await iFrameNF_Methods.shippingAddressField(page, "Active"),
    //                 await iFrameNF_Methods.ccDetails(page, "Active"),
    //                 await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //             ])
    //             chkoutdynamicData.name = user_address?.first_name +" "+user_address?.last_name
    //             fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    //
    //         } else if(chkoutdynamicData?.loggedInUserAccountType === "multiple addresses fields" ||
    //             chkoutdynamicData?.loggedInUserAccountType === "delete one of address fields") {
    //             const user_address = chkoutdynamicData?.newCustomerAddress[1]
    //             await Promise.all([
    //                 await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email),
    //                 await iFrameNF_Methods.nameField(page, "LoggedIn", user_address?.first_name +" "+user_address?.last_name),
    //                 await iFrameNF_Methods.apt_Field(page, "Filled", user_address?.address2),
    //                 await iFrameNF_Methods.company_Field(page, "Filled", user_address?.company),
    //                 await iFrameNF_Methods.shippingAddressField(page, "Active"),
    //                 await iFrameNF_Methods.ccDetails(page, "Active"),
    //                 await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //             ])
    //             chkoutdynamicData.name = user_address?.first_name +" "+user_address?.last_name
    //             fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    //         } else {
    //             await Promise.all([
    //                 await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email),
    //                 await iFrameNF_Methods.nameField(page, "LoggedIn", chkoutData[index].FirstName + " " + chkoutData[index].LastName),
    //                 await iFrameNF_Methods.shippingAddressField(page, "Active"),
    //                 await iFrameNF_Methods.ccDetails(page, "Active"),
    //                 await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //             ])
    //         }
    //
    //     } else {
    //         throw new Error(" Invalid state type........!!!!!!")
    //     }
    //     console.log("==> Checkout Iframe filling sections validated successfully: ✓ ")
    //
    //     /*=============================================== Verify Order Details Section  ============================================*/
    //     let price1 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price1)?.replace('$', '') + '$' : chkoutdynamicData.price1
    //     let price2 = context.Platform === "HYVA" || context.Platform === "AdobeCC" ? (chkoutdynamicData.price2)?.replace('$', '') + '$' : chkoutdynamicData.price2
    //     let itemsQty = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.qtyItems).textContent()
    //     let itemName = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first().textContent()
    //
    //     if (itemsQty === "2 Items") {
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
    //
    //     } else {
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemName).first()).toHaveText(chkoutdynamicData.itemname1)
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.itemPrice).first()).toHaveText(price1)
    //
    //     }
    //     console.log("==> Order Details Section validated successfully: ✓ ")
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
    //     console.log("************************** No Fraud Checkout UI verification is completed successfully ***************************")
    // }
    //
    // async closeIframe(page, context) {
    //     console.log("Step Method :: closeIframe")
    //     console.log('==> closing Checkout NF Iframe')
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn)).toBeVisible()
    //     await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.checkoutCloseBtn).click()
    //     /* Mandate timeout to avoid iframe closing failure */
    //     await page.waitForTimeout(1000)
    //     await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nfCheckoutHeader)).toBeHidden()
    //     if(context.Environment === "QE1"){
    //         await page.reload()
    //         await page.waitForTimeout(1000)
    //     }
    //     console.log('==> Checkout NF Iframe is closed')
    // }

    // async validateUserInfo(page, context, dataMode) {
    //     console.log("Step Method :: validateUserInfo")
    //     const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
    //     let uType = chkoutdynamicData.userType
    //     let index = chkoutData.findIndex(item => item.UserType === uType)
    //     await this.verify_nfCheckout_Header(page, context)
    //
    //     /*===================================== Validating No Fraud Checkout Iframe Elements ==================================*/
    //     let checkoutIframeState = uType === "logged_in_good_buyer" ? "Log-out" : uType === "new_logged_in_good_buyer" ? "Log-out" : "Log-in"
    //     if (chkoutdynamicData?.viewport === "mobile") {
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile)).toHaveText(checkoutIframeState)
    //     } else {
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe)).toHaveText(checkoutIframeState)
    //     }
    //     if (uType === "logged_in_good_buyer") {
    //         expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email))
    //         const nameLoggedIn = chkoutData[index].FirstName + " " + chkoutData[index].LastName
    //         expect(await iFrameNF_Methods.nameField(page, "LoggedIn", nameLoggedIn))
    //         expect(await iFrameNF_Methods.shippingAddressField(page, "Active"))
    //         expect(await iFrameNF_Methods.ccDetails(page, "Active"))
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //
    //     } else if (uType === "new_logged_in_good_buyer") {
    //         expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutdynamicData?.email))
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //
    //         if(chkoutdynamicData?.loggedInUserAccountType === "no address fields") {
    //             expect(await iFrameNF_Methods.nameField(page, "Empty"))
    //             expect(await iFrameNF_Methods.shippingAddressField(page, "Empty"))
    //             expect(await iFrameNF_Methods.ccDetails(page, "Empty"))
    //
    //         } else if(chkoutdynamicData?.loggedInUserAccountType === "required address fields" ||
    //             chkoutdynamicData?.loggedInUserAccountType === "multiple addresses fields") {
    //             expect(await iFrameNF_Methods.nameField(page, "LoggedIn", chkoutdynamicData?.name))
    //             expect(await iFrameNF_Methods.shippingAddressField(page, "Active"))
    //             expect(await iFrameNF_Methods.ccDetails(page, "Active"))
    //         }
    //
    //     } else if (uType === "returning_guest_good_buyer" || uType === "returning_guest_good_buyer_update") {
    //         if (dataMode === "verify" || dataMode === "re-enter" || dataMode === "enter shipping info manually") {
    //             expect(await iFrameNF_Methods.emailField(page, "Enter", chkoutdynamicData.email))
    //             await page.waitForTimeout(1000)
    //             expect(await iFrameNF_Methods.nameField(page, "Filled", chkoutdynamicData.name))
    //             expect(await iFrameNF_Methods.shippingAddressField(page, "Active"))
    //             expect(await iFrameNF_Methods.ccDetails(page, "AutoFilled", chkoutData[index]))
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.submitOrderBtn)).toBeVisible()
    //         }
    //     } else {
    //         expect(await iFrameNF_Methods.emailField(page, "Empty"))
    //         expect(await iFrameNF_Methods.nameField(page, "Inactive"))
    //         expect(await iFrameNF_Methods.shippingAddressField(page, "Inactive"))
    //         expect(await iFrameNF_Methods.ccDetails(page, "Inactive"))
    //         await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.disabledSubmitButton)).toBeVisible()
    //     }
    //
    //     console.log("==> Checkout Iframe filling sections validated successfully: ✓ ")
    // }

    // async verifyUserInfo(page, context) {
    //     console.log("Step Method :: verifyUserInfo")
    //     const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
    //     let uType, index
    //     uType = chkoutdynamicData.userType
    //     index = chkoutData.findIndex(item => item.UserType === uType)
    //     if (uType === "returning_guest_good_buyer") {
    //
    //         await iFrameNF_Methods.emailField(page, "Filled", chkoutdynamicData?.email)
    //         await iFrameNF_Methods.nameField(page, "Filled", chkoutdynamicData?.name)
    //         await iFrameNF_Methods.shippingAddressField(page, "NotIncluded", chkoutData[index].Apt)
    //         await iFrameNF_Methods.apt_Field(page, "Filled", chkoutData[index].Apt)
    //         await iFrameNF_Methods.company_Field(page, "Filled", chkoutData[index].Company)
    //
    //     } else if (uType === "returning_guest_good_buyer_update") {
    //
    //         await iFrameNF_Methods.emailField(page, "Filled", chkoutdynamicData?.email)
    //         await iFrameNF_Methods.nameField(page, "Filled", chkoutdynamicData?.name)
    //
    //     } else if (uType === "logged_in_good_buyer") {
    //         if (chkoutdynamicData?.viewport === "mobile") {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe_mobile)).toHaveText("Log-out")
    //         } else {
    //             await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.logIn_logout_Btn_iframe)).toHaveText("Log-out")
    //         }
    //         const nameLoggedInUser = chkoutData[index].FirstName + " " + chkoutData[index].LastName
    //         expect(await iFrameNF_Methods.emailField(page, "LoggedIn", chkoutData[index].Email))
    //         expect(await iFrameNF_Methods.nameField(page, "LoggedIn", nameLoggedInUser))
    //         chkoutdynamicData.name = nameLoggedInUser
    //         chkoutdynamicData.email = chkoutData[index].Email
    //
    //     }
    //
    //     await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].Address)
    //     await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].City)
    //     await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].Zip)
    //
    //     try {
    //         await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].StateCode)
    //     } catch (error) {
    //         await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].State)
    //     }
    //
    //     try {
    //         await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].CountryCode)
    //     } catch (error) {
    //         try {
    //             await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].CountryCode === 'US' ? 'USA' : chkoutData[index].CountryCode)
    //         } catch (error) {
    //             await iFrameNF_Methods.shippingAddressField(page, "Filled", chkoutData[index].Country)
    //         }
    //     }
    //
    //     /*===================================== select shipping method of checkout user ==================================*/
    //     expect(await iFrameNF_Methods.selectShippingMethod(page, "Active"))
    //     chkoutdynamicData.shippingMethod = await iFrameNF_Methods.selectShippingMethod(page, "Active")
    //     fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    //     console.log('==> Returning/LoggedIn user information is validated on the iframe')
    // }


}

module.exports = new NF_CheckoutMethods()