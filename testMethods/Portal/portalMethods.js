const {expect} = require('@playwright/test')
const homePage = require('../../pageObjects/portal/homePage')
const loginPage = require('../../pageObjects/portal/loginPage')
const transactionPage = require('../../pageObjects/portal/transactionPage')
const settingsPage = require('../../pageObjects/portal/settingsPage')
const customerPage = require('../../pageObjects/portal/customerPage')
const myAccountPage = require('../../pageObjects/portal/myAccountPage')
const billingPage = require('../../pageObjects/portal/billingPage')
const commonMethods = require('../../testMethods/commonMethods')
const fs = require('fs');
const chkoutData = require('../../testData/chkoutData.json');
const integrationPage = require('../../pageObjects/portal/integrationPage');
const adminPage = require('../../pageObjects/portal/adminPage')
const re3Page = require('../../pageObjects/portal/re3Page')
const customOverridePage = require('../../pageObjects/portal/customOverride')
const { error } = require('console')
const { PNG } = require('pngjs');

class portalMethods {    

    async portalLogin(page, context, userType) {
        console.log("Step Method :: portalLogin")
        await page.goto(context.portalAdminConfig.portalUrl)
        if (userType === 'admin') {
            await page.locator(loginPage.userEmail).fill(context.portalAdminConfig.portalAdminEmail);
            await page.locator(loginPage.password).fill(context.portalAdminConfig.portalAdminPassword);
        } else if (userType === 'free_trial_merchant') {
            await page.locator(loginPage.userEmail).fill(context.config.portalFreeTrialMerchantEmail);
            await page.locator(loginPage.password).fill(context.config.portalFreeTrialMerchantPassword);
        }else if (userType === 'starter_plan_merchant'){
            console.log(context.config.portalStarterPlanMerchantEmail)
            await page.locator(loginPage.userEmail).fill(context.config.portalStarterPlanMerchantEmail);
            await page.locator(loginPage.password).fill(context.config.portalStarterPlanMerchantPassword);
        } else if (userType === 'merchant') {
            await page.locator(loginPage.userEmail).fill(context.config.portalMerchantEmail)
            await page.locator(loginPage.password).fill(context.config.portalMerchantPassword)
        }
        await page.locator(loginPage.loginBtn).click()

        if(userType === 'starter_plan_merchant'){
            expect(page.url()).toContain("dashboard")
            expect(await page.locator(homePage.portalHeader1)).toBeVisible()
            expect(await page.locator(homePage.portalHeader2)).toBeVisible()
            expect(await page.locator(homePage.portalFooter1)).toContainText(" © 2026 NoFraud")
            expect(await page.locator(homePage.portalFooter2)).toContainText("NoFraud.com")
            expect(await page.locator(homePage.portalFooter3)).toContainText("Developer")
            expect(await page.locator(homePage.portalFooter4)).toContainText("Terms of Use")
            expect(await page.locator(homePage.portalFooter5)).toContainText("Help Center")
            expect(await page.locator(homePage.portalFooter6)).toContainText("Contact Support")
            // expect(await page.locator(homePage.portalFooter7)).toContainText("Contact Support")
            const footerLinks = [
                { locator: homePage.portalFooter2, expected: 'https://www.nofraud.com/' },
                { locator: homePage.portalFooter3, expected: context.portalAdminConfig.portalUrl+'pages/developer-documentation' },
                { locator: homePage.portalFooter4, expected: 'https://www.nofraud.com/terms/' },
                { locator: homePage.portalFooter5, expected: 'https://help.nofraud.com/s/' },
                { locator: homePage.portalFooter6, expected: 'https://help.nofraud.com/s/contactsupport' }
            ];

            for (const link of footerLinks) {
                
                var newPage
                if(link.locator !== homePage.portalFooter3){
                    [newPage] = await Promise.all([
                    context.waitForEvent("page"),
                    page.locator(link.locator).click() 
                ]);
                await newPage.waitForLoadState("domcontentloaded");
                expect(newPage.url()).toBe(link.expected);
                }else{
                    await page.locator(link.locator).click()
                    await page.waitForLoadState("load");
                    expect(page.url()).toBe(link.expected);
                }
                console.log(link.locator)

                if(link.locator === homePage.portalFooter3){
                    await page.goBack();
                }else{
                    await newPage.close();
                }
                
            }
        }
    }

    async createNewUser(page, context) {
        let pageURL, userName, password, name, phoneNumber, company
        let portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        console.log("Step Method :: userCreate")
        await page.goto(context.config.portalUrl)
        await page.locator(loginPage.createAccount).click()
        pageURL = page.url()
        expect(pageURL).toEqual(context.config.portalUrl+"users/sign_up")
        userName = commonMethods.generateRandomEmail(5,"portal_merchant")
        password = "Qwertyuiop1234@"
        //Sign-up details
        await page.locator(loginPage.newEmail).fill(userName)
        await page.locator(loginPage.newPassword).fill(password)
        await page.keyboard.press('Enter')
        //wait for a second to let the password terms get updated
        await page.waitForTimeout(1000)
        //Password checks & terms n conditons
        await expect(page.locator(loginPage.passwordTerm1)).toHaveText("12-20 characters")
        await expect(page.locator(loginPage.passwordTerm1)).toHaveClass("valid")
        await expect(page.locator(loginPage.passwordCase)).toHaveText("Upper & Lowercase")
        await expect(page.locator(loginPage.passwordCase)).toHaveClass("valid")
        await expect(page.locator(loginPage.passwordSpecial)).toHaveText("Special character & Number")
        await expect(page.locator(loginPage.passwordSpecial)).toHaveClass("valid")
        await page.check(loginPage.termsCheckbox)
        await page.locator(loginPage.createLogin).click()

        //Merchant info
        name = "Test Mercahant"
        phoneNumber = "5555555555"
        company = "oopstryagain"
        await page.locator(loginPage.userEmail).fill(name)
        await page.locator(loginPage.userPhone).fill(phoneNumber)
        await page.locator(loginPage.userCompany).fill(company)
        await page.locator(loginPage.signUp).click()

        portalDynamicData.username = userName
        portalDynamicData.password = password
        portalDynamicData.name = name
        portalDynamicData.phoneNumber = phoneNumber
        portalDynamicData.company = company
        fs.writeFileSync('testData/portal/portalDynamic.json', JSON.stringify(portalDynamicData, null, 2))
        await this.verifyPortalEmail(page,context, "signup_email")
    }

    async multisearch_Validation(page,context,status){
        let transactionNo
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        transactionNo = portalDynamicData.transactionNumber
        if(status === "appear"){
            await page.locator(transactionPage.multisearchButton).click()
            await expect(page).toHaveURL(context.portalAdminConfig.portalUrl+"transaction?multi_search="+portalDynamicData.transactionNumber)
            await page.waitForSelector(homePage.openTransactionBtn)
            await page.locator(homePage.openTransactionBtn).nth(0).click()
            await expect(page).toHaveURL(context.portalAdminConfig.portalUrl+"transaction/"+portalDynamicData.transactionNumber)
            await page.goBack();
            await expect(page).toHaveURL(context.portalAdminConfig.portalUrl+"transaction?multi_search="+portalDynamicData.transactionNumber)
            await page.locator(homePage.openTransactionBtn).nth(1).click()
            await expect(page).toHaveURL(context.portalAdminConfig.portalUrl+"transaction/"+portalDynamicData.transactionNumber2)
        }else{
            expect(await page.locator(transactionPage.multisearchButton)).not.toBeVisible()
        }
    }

    async verifyPortalEmail(page, context, emailType) {
        let portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        await page.waitForTimeout(2000)
        await page.goto(context.config.gmailUrl, { timeout: 100000 })
        await page.waitForTimeout(2000)
        await page.type(loginPage.gmailEmail, 'qetest936@gmail.com');
        await page.click(loginPage.gmailNext);

        await page.waitForSelector(loginPage.gmailPassword, { visible: true });
        await page.type(loginPage.gmailPassword, 'Qwertyuiop1@');
        await page.click(loginPage.gmailNext2);

        // Wait for the inbox to load
        await page.waitForSelector(loginPage.gmailHeader);

        const searchQuery = portalDynamicData.username;
        await page.type(loginPage.gmailSearchBar, searchQuery);
        await page.press(loginPage.gmailSearchBar, 'Enter');
        await page.waitForTimeout(2000)

        // Open the first search result
        await page.locator(loginPage.gmailMail).click();
        // Extract and click the URL in the email
        await page.locator(loginPage.portalVerify).click();
    }

    async placeAPIOrder(page, context) {
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let response = await page.request.post(context.config.postmanUrl, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
            }, data:portaldynamicData.nfapi
        });
        
        let responseBody = await response.json();
        if(response.status()===200){
            expect(response.status()).toBe(200);
            expect(responseBody.decision).toBeDefined()
            if(portaldynamicData.nfapi.enrich === true){
                expect(responseBody.account_mode).toBeDefined()
                expect(responseBody.passive_mode).toBeDefined()
                expect(responseBody.insights).toBeDefined()
            }else{
                expect(responseBody.account_mode).toBeUndefined()
                expect(responseBody.passive_mode).toBeUndefined()
                expect(responseBody.insights).toBeUndefined()
            }
            await page.waitForTimeout(5000)
            console.log("Search for the trxn")
        }else if(response.status()===400){
            if(portaldynamicData.nfapi.cvvResultCode === ""){
                expect(responseBody.Errors[0]).toEqual("CVV Result Code must be exactly one uppercase alphanumeric character.")
                expect(responseBody.Errors[1]).toEqual("CVV Result Code isn't uppercase alphanumberic.")
                console.log("When CVV code is empty we get 2 errors messages")
            }else if(portaldynamicData.nfapi.cvvResultCode === null){
                expect(responseBody.Errors).toEqual({})
                console.log("When CVV code is null we get the empty error message")
            }else if(portaldynamicData.nfapi.cvvResultCode === "Abc"){
                expect(responseBody.Errors[0]).toEqual("CVV Result Code must be exactly one uppercase alphanumeric character.")
                console.log("When CVV code is null we get 1 error message")
            }else if(portaldynamicData.nfapi.device.sessionId === "123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232"){
                expect(responseBody.Errors[0]).toEqual("device.sessionId is too long")
            }else if(portaldynamicData.nfapi.device.acceptLanguage === 123){
                expect(responseBody.Errors[0]).toEqual("sessionId is not a string")
                expect(responseBody.Errors[1]).toEqual("acceptLanguage is not a string")  
            }else if(portaldynamicData.nfapi.device === "test"){
                expect(responseBody.Errors[0]).toEqual("device must be an object")
            }
            portaldynamicData.continueexecution = false
        }
        console.log(responseBody)
        if (portaldynamicData.hasOwnProperty('transactionNumber')){
            portaldynamicData['transactionNumber2'] = portaldynamicData['transactionNumber'];
            portaldynamicData['decision2'] = portaldynamicData['decision'];
        }
        portaldynamicData.transactionNumber = responseBody.id
        portaldynamicData.decision = responseBody.decision
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portaldynamicData, null, 2))
    }

    async selectStarterPlan(page, context){
        expect(page.locator(billingPage.starterHeader)).toHaveText("Starter")
        page.locator(billingPage.starterPlanSelect).click()
        try{
            expect(page.locator(billingPage.starterPlanMonthly).first()).toBeVisible()
        }catch(error){
            page.waitForTimeout(1000)
            expect(page.locator(billingPage.starterPlanMonthly).first()).toBeVisible()
        }
        expect(page.locator(billingPage.starterPlanMonthly).first()).toHaveText("Starter Monthly Plan")
        const randomNumber = Math.floor(Math.random() * 3) + 1;
        if(randomNumber === 1){
            page.locator(billingPage.selectStarterPlan1).click()
            expect(page.locator(billingPage.selectStarterPlan1)).toHaveClass("pull-left starter-plan-div active")
        }else if (randomNumber === 2){
            page.locator(billingPage.selectStarterPlan2).click()
            expect(page.locator(billingPage.selectStarterPlan2)).toHaveClass("pull-left starter-plan-div active")
        }else{
            page.locator(billingPage.selectStarterPlan3).click()
            expect(page.locator(billingPage.selectStarterPlan3)).toHaveClass("pull-left starter-plan-div active")
        }
    }

    async adminSignOut(page, context) {
        console.log("Step Method :: adminSignOut")

        try {
            await page.waitForSelector(homePage.userAccount)
            await page.locator(homePage.userAccount).click()
            await page.waitForSelector(homePage.logOutBtn)
            await page.locator(homePage.logOutBtn).click()
        } catch (error) {
            await page.waitForSelector(homePage.signOutBtn)
            await page.locator(homePage.signOutBtn).click()
        }
    }

    async opensettings(page) {
        console.log("Step Method :: settingsBtn")

        try {
            await page.waitForSelector(homePage.userAccount)
            await page.locator(homePage.userAccount).click()
            await page.waitForSelector(homePage.settingsBtn)
            await page.locator(homePage.settingsBtn).click()
        } catch (error) {
            await page.waitForSelector(homePage.settingsBtn)
            await page.locator(homePage.settingsBtn).click()
        }
        await expect(page.url()).toContain("settings/main")
    }

    async openaccounts(page) {
        console.log("Step Method :: openaccounts")

        try {
            await page.waitForSelector(homePage.userAccount)
            await page.locator(homePage.userAccount).click()
            await page.waitForSelector(homePage.accountsBtn)
            await page.locator(homePage.accountsBtn).click()
        } catch (error) {
            await page.waitForSelector(homePage.accountsBtn)
            await page.locator(homePage.accountsBtn).click()
        }
        await expect(page.url()).toContain("account")
    }

    async openTransactionIndex(page, _context) {
        console.log("Step Method :: openTransactionIndex")
        await page.locator(homePage.transactionsTab).click()
        expect(page.url()).toContain("transaction")
        if(_context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/TransactionIndexPage/current.png';
            const baselineImagePath = 'testData/screenshots/TransactionIndexPage/baseline'+_context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/TransactionIndexPage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async enableChargeback(page, _context) {
        console.log("Step Method :: open show update")
        await page.waitForSelector(homePage.showUpdate)
        await page.locator(homePage.showUpdate).click()
        console.log("Step Method :: enable chargeback")
        await page.waitForSelector(homePage.chargeback)
        await page.locator(homePage.chargeback).click()
        console.log("Step Method :: submit chargeback")
        await page.waitForSelector(homePage.chargebackSubmit)
        await page.locator(homePage.chargebackSubmit).click()
        console.log("Step Method :: validateTransactionDetails_Chargeback")
        await page.waitForSelector(transactionPage.chargeback_status_on, { timeout: 10000 });
        await expect(page.locator(transactionPage.chargeback_status_on)).toHaveAttribute('class', 'chargeback-status-on');
    }

    async cancelOrder_Standard_merchantAdminStore(page, context) {
        console.log("Step Method :: cancel order request")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const orderNo = checkoutDynamicData.orderNumber

        const cancelOrder = await page.request.put(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v2/orders/${orderNo}`,
            {
                headers: {
                    Accept: 'application/json',
                    "Content-Type": 'application/json',
                    "X-Auth-Token": context.config.bigCommAuthToken
                },
                data: {
                    "status_id": 5
                }
            }
        )
        console.log("Step Method :: cancel order status was" + cancelOrder.status())
        expect(cancelOrder.status()).toBe(200)
        console.log("********************* wait for time to verify updated status for is 5 second....... **********************")
        await page.waitForTimeout(5000)
    }

    async searchTransaction(page, context) {
        console.log("Step Method :: searchTransaction")
        let transactionNo
        let checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = checkoutDynamicData.userType

        if (context.Gateway === "STANDARD") {
            transactionNo = checkoutDynamicData.merchantOrderInfo?.customerPaymentDetails?.transactionNumber
        } else if (context.Gateway === "PORTAL") {
            transactionNo = portalDynamicData.transactionNumber
        } else {
            if (uType?.split("_")[0] === "demo") {
                transactionNo = checkoutDynamicData.email
            } else {
                transactionNo = checkoutDynamicData.merchantOrderInfo?.customerPaymentDetails?.transactionNumber
            }
        }
        await page.waitForSelector(homePage.searchBar)
        await page.locator(homePage.searchBar).fill(transactionNo)
        await page.keyboard.press('Enter', {delay: 1000})
        await page.waitForTimeout(1000)
        if (await page.locator(homePage.openTransactionBtn).first().isVisible()) {
            await expect(page.locator(homePage.openTransactionBtn).first()).toBeVisible()
        } else {
            await page.locator(homePage.searchBar).clear()
            await page.locator(homePage.searchBar).fill(transactionNo)
            await page.keyboard.press('Enter')
            await page.waitForSelector(homePage.openTransactionBtn)
            await expect(page.locator(homePage.openTransactionBtn).first()).toBeVisible()
        }
        await page.waitForSelector(homePage.openFirstTransactionBtn)
        await page.locator(homePage.openFirstTransactionBtn).click()
        await page.waitForTimeout(2000)
    }

    async updateNFStatus(page, context, status) {
        console.log("Step Method :: updateNFStatus")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        if (status === "Pass") {
            await page.locator(transactionPage.updatePassStatus).click()
            await page.waitForTimeout(1000)
            await page.locator(transactionPage.confirmStatusPass).click()
        } else {
            await page.locator(transactionPage.updateFailStatus).click()
            await page.waitForTimeout(1000)
            await page.locator(transactionPage.confirmStatusFail).click()
        }
        await expect(page.locator(transactionPage.orderStatus)).toContainText(status)
        checkoutDynamicData.NF_UpdatedOrderStatus = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...checkoutDynamicData}, null, 2))
        console.log("===> Updated NF Status Review --> " + status)
    }

    async updateStatusForFail(page, status) {
        console.log("Step Method :: updateStatusForFail")
        await page.waitForSelector(transactionPage.set_status_on_fail)
        await page.locator(transactionPage.set_status_on_fail).click()
        if (status !== 'Cancelled') {
            console.log("Step Method :: select status")
            await page.waitForSelector(transactionPage.select_element_status, { timeout: 30000 })
            await page.locator(transactionPage.select_element_status).selectOption({ value: '6' })
        }else if (status === 'Cancelled') {
            await page.waitForSelector(transactionPage.select_element_status, { timeout: 30000 })
            await page.locator(transactionPage.select_element_status).selectOption({ value: '0' })
        }
        console.log("Step Method :: submit status")
        await page.waitForSelector(transactionPage.submit_status_btn, { timeout: 30000 })
        await page.locator(transactionPage.submit_status_btn).click()
        console.log("Step Method :: assert status")
        await expect(page.locator(transactionPage.status_selected)).toHaveText(status)
    }

    async validateNormalizedData_DataResult(page,context, type, status){
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        if(type === "billing_address_normalized"){
            if(portaldynamicData.nfapi.billTo.country === "CA" && portaldynamicData.nfapi.shipTo.country === "CA"){
                console.log("We only normalize US addresses and billTo.normalized field is only present for US address")
                await expect(page.locator(transactionPage.billingNormalisedField)).not.toBeVisible()
            }else{
                await expect(page.locator(transactionPage.billingNormalisedvalue)).toHaveText(status)
            }    
            if(status === "true"){
                await expect(page.locator(transactionPage.billToDpvMatchCode)).toBeVisible();
                await expect(page.locator(transactionPage.billToDpvVacant)).toBeVisible();
                await expect(page.locator(transactionPage.billToDpvFootnotes)).toBeVisible();
                await expect(page.locator(transactionPage.billToDpvCmra)).toBeVisible();
                await expect(page.locator(transactionPage.billToDpvNoStat)).toBeVisible();
                await expect(page.locator(transactionPage.billToRecordType)).toBeVisible();
                await expect(page.locator(transactionPage.billToZipType)).toBeVisible();
                await expect(page.locator(transactionPage.billToCountyFips)).toBeVisible();
                await expect(page.locator(transactionPage.billToCountyName)).toBeVisible();
                await expect(page.locator(transactionPage.billToCarrierRoute)).toBeVisible();
                await expect(page.locator(transactionPage.billToCongressionalDistrict)).toBeVisible();
                await expect(page.locator(transactionPage.billToRdi)).toBeVisible();
                await expect(page.locator(transactionPage.billToLatitude)).toBeVisible();
                await expect(page.locator(transactionPage.billToLongitude)).toBeVisible();
                await expect(page.locator(transactionPage.billToPrecision)).toBeVisible();
                await expect(page.locator(transactionPage.billToTimeZone)).toBeVisible();
                await expect(page.locator(transactionPage.billToUtcOffset)).toBeVisible();
                await expect(page.locator(transactionPage.billToDst)).toBeVisible();
            }else{
                await expect(page.locator(transactionPage.billToDpvMatchCode)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToDpvVacant)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToDpvFootnotes)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToDpvCmra)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToDpvNoStat)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToRecordType)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToZipType)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToCountyFips)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToCountyName)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToCarrierRoute)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToCongressionalDistrict)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToRdi)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToLatitude)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToLongitude)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToPrecision)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToTimeZone)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToUtcOffset)).not.toBeVisible();
                await expect(page.locator(transactionPage.billToDst)).not.toBeVisible();
            }
        }else if(type === "shipping_address_normalized"){
            if(portaldynamicData.nfapi.shipTo.country === "CA" && portaldynamicData.nfapi.billTo.country === "CA"){
                console.log("We only normalize US addresses and shipTo.normalized field is only present for US address")
                await expect(page.locator(transactionPage.shippingNormalisedField)).not.toBeVisible()
            }else{
                await expect(page.locator(transactionPage.shippingNormalisedvalue)).toHaveText(status)
            }
            if(status === "false"){
                await expect(page.locator(transactionPage.shipToDpvMatchCode)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvVacant)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvFootnotes)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvCmra)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvNoStat)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToRecordType)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToZipType)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToCountyFips)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToCountyName)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToCarrierRoute)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToCongressionalDistrict)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToRdi)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToLatitude)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToLongitude)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToPrecision)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToTimeZone)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToUtcOffset)).not.toBeVisible();
                await expect(page.locator(transactionPage.shipToDst)).not.toBeVisible();
            }else{
                await expect(page.locator(transactionPage.shipToDpvMatchCode)).toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvVacant)).toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvFootnotes)).toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvCmra)).toBeVisible();
                await expect(page.locator(transactionPage.shipToDpvNoStat)).toBeVisible();
                await expect(page.locator(transactionPage.shipToRecordType)).toBeVisible();
                await expect(page.locator(transactionPage.shipToZipType)).toBeVisible();
                await expect(page.locator(transactionPage.shipToCountyFips)).toBeVisible();
                await expect(page.locator(transactionPage.shipToCountyName)).toBeVisible();
                await expect(page.locator(transactionPage.shipToCarrierRoute)).toBeVisible();
                await expect(page.locator(transactionPage.shipToCongressionalDistrict)).toBeVisible();
                await expect(page.locator(transactionPage.shipToRdi)).toBeVisible();
                await expect(page.locator(transactionPage.shipToLatitude)).toBeVisible();
                await expect(page.locator(transactionPage.shipToLongitude)).toBeVisible();
                await expect(page.locator(transactionPage.shipToPrecision)).toBeVisible();
                await expect(page.locator(transactionPage.shipToTimeZone)).toBeVisible();
                await expect(page.locator(transactionPage.shipToUtcOffset)).toBeVisible();
                await expect(page.locator(transactionPage.shipToDst)).toBeVisible();
            }
        }
    }

    async openDataAndResultSection(page,context){
        const dataSection = page.locator(transactionPage.gatewaydata);
        if(await dataSection.isVisible()){
            console.log("Logs are already visible!!!!")
        }else{
            await page.waitForSelector(transactionPage.toggleDataBtn_transactionPage)
            await page.locator(transactionPage.toggleDataBtn_transactionPage).click()
            await dataSection.waitFor({ state: 'visible', timeout: 5000 });
        }
    }

    async verify_RechargeOrderType(page, orderType) {
        console.log("Step Method :: verify_RechargeOrderType")
        await page.waitForSelector(transactionPage.toggleDataBtn_transactionPage)
        await page.locator(transactionPage.toggleDataBtn_transactionPage).click()

        await page.waitForSelector(transactionPage.orderTypeField_transactionPage)
        await page.waitForSelector(transactionPage.orderTypeValue_transactionPage)

        await expect(page.locator(transactionPage.orderTypeValue_transactionPage)).toBeVisible()
        await expect(page.locator(transactionPage.orderTypeValue_transactionPage)).toBeVisible()
        await expect(page.locator(transactionPage.orderTypeValue_transactionPage)).toContainText(orderType)
    }

    async validateAdminTransactionDetails_NfStandard(page, context, status) {
        console.log("Step Method :: validateAdminTransactionDetails_NfStandard")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        
        /* ========================= Validating Order Total Information ============================= */
        if (status === 'refunded') {
            await expect(page.locator(transactionPage.refundIcon)).toBeVisible()
            let adminTotal = (await page.locator(transactionPage.refundOrderTotal).textContent())
            if(checkoutDynamicData.orderType !== "API"){
                expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
            }else{
                let admintotal2 = adminTotal.replace('$', '')
                console.log(admintotal2.trim())
                expect(admintotal2.trim()).toEqual(checkoutDynamicData.paymentResponse.amount)
            }
            console.log('==> Refund amount is correct on NoFraud Portal : ✓ ')

        } else if (status === 'captured') {
            let adminTotal = (await page.locator(transactionPage.orderTotal).textContent())
            if(checkoutDynamicData.orderType !== "API"){
                expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
            }else{
                let admintotal2 = adminTotal.replace('$', '')
                console.log(admintotal2.trim())
                expect(admintotal2.trim()).toEqual(checkoutDynamicData.paymentResponse.amount)
            }
            console.log('==> Order total is correct on NoFraud Portal : ✓ ')
        }

        const orderNumberPortal = (await page.locator(transactionPage.adminOrderNumber).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            /* If Displayed order number on the portal is all digits then verify the order number*/
            await expect(orderNumberPortal).toEqual(checkoutDynamicData.orderNumber)
        }

        /* ========================= Validating order status Information ============================= */
        if (uType === "std_good_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Pass")
        } else if (uType === "std_bad_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Fail")
        } else if (uType === "std_suspicious_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Review")
        }
        console.log('==> order status Information is validated on NoFraud Portal : ✓ ')

        /* ========================= Validating Shipping Information ============================= */

        if (checkoutDynamicData?.orderDeliveryType !== "Pick up") {

            const shippingAddressInPortal = await page.locator(transactionPage.adminShippingAddress).textContent()
            await expect(shippingAddressInPortal).toContain(chkoutData[index].Address)
            await expect(shippingAddressInPortal).toContain(chkoutData[index].Apt)
            await expect(shippingAddressInPortal).toContain(chkoutData[index].City)
            await expect(page.locator(transactionPage.adminShippingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(chkoutData[index].Zip)
            await expect(page.locator(transactionPage.adminShippingRate)).toContainText(checkoutDynamicData.shippingPrice)

            try {
                await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(chkoutData[index].StateCode)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(chkoutData[index].State)
            }

            try {
                await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(chkoutData[index].CountryCode)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(chkoutData[index].Country)
            }

            if (context.Platform === "SHOPIFY") {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText(checkoutDynamicData.shippingMethod)
            } else if (context.Platform !== "BIGCOMMERCE" && context.Platform !== "SHOPIFY" && context.Platform !== "WOOCOMMERCE") {
                await expect(page.locator(transactionPage.adminShippingCompany)).toHaveText(chkoutData[index].Company)
            }
            console.log("==> Shipping details are correct on NoFraud Portal : ✓ ")

        } else {
            await expect(page.locator(transactionPage.adminShippingAddress)).toHaveText("N/A")
            try {
                await expect(page.locator(transactionPage.adminShippingName)).toHaveText("N/A")
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingName)).toHaveText("")
            }
            await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingRate)).toContainText("$0.00")
            try {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText("BOPIS " + checkoutDynamicData.shippingMethod)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText(checkoutDynamicData.shippingMethod)
            }

            console.log("==> verify N/A shipping details for Pick Up at store order on NoFraud Portal : ✓ ")
        }

        /* ========================= Validating Billing Information ============================= */

        const billingAddressInPortal = await page.locator(transactionPage.adminBillingAddress).textContent()
        await expect(page.locator(transactionPage.adminBillingName)).toHaveText(checkoutDynamicData.name)
        await expect(billingAddressInPortal).toContain(chkoutData[index].Address)
        await expect(billingAddressInPortal).toContain(chkoutData[index].Apt)
        await expect(billingAddressInPortal).toContain(chkoutData[index].City)

        try {
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText((checkoutDynamicData.email))
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText((checkoutDynamicData.email).toLowerCase())
        }

        try {
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].StateCode)
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].State)
        }

        try {
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].CountryCode)
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].Country)
        }
        console.log("==> Billing details are correct on NoFraud Portal : ✓ ")
        console.log("*********************************  Order details are validated on NoFraud Portal Successfully ********************************")
        let ipAddressInPortal
        try{
            ipAddressInPortal = await page.locator(transactionPage.ipAddress).textContent()
        }catch(e){
            ipAddressInPortal = await page.locator(transactionPage.ipAddress2).textContent()
        }
        checkoutDynamicData.ipAddress = ipAddressInPortal.trim()
        fs.writeFileSync(context.dynamicJson, JSON.stringify(checkoutDynamicData, null, 2))
    }

    async validateAdminTransactionDetails_NfStandard_newUI(page, context, status) {
        console.log("Step Method :: validateAdminTransactionDetails_NfStandard")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        
        /* ========================= Validating Order Total Information ============================= */
        if (status === 'refunded') {
            await expect(page.locator(transactionPage.refundIcon)).toBeVisible()
            let adminTotal = (await page.locator(transactionPage.refundOrderTotal).textContent())
            expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
            console.log('==> Refund amount is correct on NoFraud Portal : ✓ ')

        } else if (status === 'captured') {
            let adminTotal = (await page.locator(transactionPage.orderTotal).textContent())
            expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.storeCartTotalInfo.orderTotal)
            console.log('==> Order total is correct on NoFraud Portal : ✓ ')
        }

        const orderNumberPortal = (await page.locator(transactionPage.adminOrderNumber).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            /* If Displayed order number on the portal is all digits then verify the order number*/
            await expect(orderNumberPortal).toEqual(checkoutDynamicData.orderNumber)
        }

        /* ========================= Validating order status Information ============================= */
        if (uType === "std_good_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Pass")
        } else if (uType === "std_bad_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Fail")
        } else if (uType === "std_suspicious_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Review")
        }
        console.log('==> order status Information is validated on NoFraud Portal : ✓ ')

        /* ========================= Validating Shipping Information ============================= */

        if (checkoutDynamicData?.orderDeliveryType !== "Pick up") {

            const shippingAddressInPortal = await page.locator(transactionPage.adminShippingAddress).textContent()
            await expect(shippingAddressInPortal).toContain(chkoutData[index].Address)
            await expect(shippingAddressInPortal).toContain(chkoutData[index].Apt)
            await expect(shippingAddressInPortal).toContain(chkoutData[index].City)
            await expect(page.locator(transactionPage.adminShippingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(chkoutData[index].Zip)
            await expect(page.locator(transactionPage.adminShippingRate)).toContainText(checkoutDynamicData.shippingPrice)

            try {
                await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(chkoutData[index].StateCode)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(chkoutData[index].State)
            }

            try {
                await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(chkoutData[index].CountryCode)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(chkoutData[index].Country)
            }

            if (context.Platform === "SHOPIFY") {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText(checkoutDynamicData.shippingMethod)
            } else if (context.Platform !== "BIGCOMMERCE" && context.Platform !== "SHOPIFY" && context.Platform !== "WOOCOMMERCE") {
                await expect(page.locator(transactionPage.adminShippingCompany)).toHaveText(chkoutData[index].Company)
            }
            console.log("==> Shipping details are correct on NoFraud Portal : ✓ ")

        } else {
            await expect(page.locator(transactionPage.adminShippingAddress)).toHaveText("N/A")
            try {
                await expect(page.locator(transactionPage.adminShippingName)).toHaveText("N/A")
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingName)).toHaveText("")
            }
            await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingRate)).toContainText("$0.00")
            try {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText("BOPIS " + checkoutDynamicData.shippingMethod)
            } catch (error) {
                await expect(page.locator(transactionPage.adminShippingMethod)).toContainText(checkoutDynamicData.shippingMethod)
            }

            console.log("==> verify N/A shipping details for Pick Up at store order on NoFraud Portal : ✓ ")
        }

        /* ========================= Validating Billing Information ============================= */

        const billingAddressInPortal = await page.locator(transactionPage.adminBillingAddress).textContent()
        await expect(page.locator(transactionPage.adminBillingName)).toHaveText(checkoutDynamicData.name)
        await expect(billingAddressInPortal).toContain(chkoutData[index].Address)
        await expect(billingAddressInPortal).toContain(chkoutData[index].Apt)
        await expect(billingAddressInPortal).toContain(chkoutData[index].City)

        try {
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText((checkoutDynamicData.email))
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText((checkoutDynamicData.email).toLowerCase())
        }

        try {
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].StateCode)
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].State)
        }

        try {
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].CountryCode)
        } catch (error) {
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].Country)
        }
        console.log("==> Billing details are correct on NoFraud Portal : ✓ ")
        console.log("*********************************  Order details are validated on NoFraud Portal Successfully ********************************")
    }

    async verify_OrderStatus_NfCheckout_NfAdminPortal(page, context, status) {
        console.log("Step Method :: verify_OrderStatus_NfCheckout_NfAdminPortal")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType

        /* ===================================================== Validating Order Total Information ========================================================= */
        if (status === 'captured') {
            let adminTotal = (await page.locator(transactionPage.orderTotal).textContent())
            if (checkoutDynamicData?.paymentType !== "Store Credit") {
                expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.checkoutIframeAmount.grandTotal)
            } else {
                expect(Number(adminTotal.replace('$', ''))).toEqual(0)
            }
            console.log('==> Order total is correct on Portal : ✓ ')

        } else if (status === 'refunded') {
            if (context.Platform === "BIGCOMMERCE") {
                await expect(page.locator(transactionPage.refundIcon)).toBeVisible()
                const refundIconValues = await page.locator(transactionPage.refundIcon).getAttribute("data-tooltip")
                await expect(refundIconValues).toContain("$" + Number(parseFloat(checkoutDynamicData?.checkoutIframeAmount.grandTotal).toFixed(2)))
                await expect(refundIconValues).toContain('Refunded')
                console.log('==> ' + checkoutDynamicData?.nf_refundedAmount + ' Amount Fully Refunded on Portal : ✓ ')
            }

        } else if (status === 'partially refunded') {
            if (context.Platform === "BIGCOMMERCE") {
                await expect(page.locator(transactionPage.refundIcon)).toBeVisible()
                const refundIconValues = await page.locator(transactionPage.refundIcon).getAttribute("data-tooltip")
                await expect(refundIconValues).toContain("$" + Number(parseFloat(checkoutDynamicData?.nf_refundedAmount).toFixed(2)))
                await expect(refundIconValues).toContain('Refunded')
                console.log('==> ' + checkoutDynamicData?.nf_refundedAmount + ' Amount Partially Refunded on Portal : ✓ ')
            }
        }

        /* ========================= Validating Order Number Information ============================= */
        const orderNumberPortal = (await page.locator(transactionPage.adminOrderNumber).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            /* If Displayed order number on the portal is all digits then verify the order number*/
            await expect(orderNumberPortal).toEqual(checkoutDynamicData.orderNumber[0])
        }

        /* ========================= Validating payment Information ============================= */
        if (uType === "paypal_guest_good_buyer") {
            await expect(page.locator(transactionPage.orderPaymentType)).toHaveText("Paypal")
        } else if (checkoutDynamicData?.paymentType !== "Store Credit") {
            await expect(page.locator(transactionPage.orderPaymentType)).toHaveText("Credit Card")
            const ccType = checkoutDynamicData.ccType === "diners" ? "Mastercard" : checkoutDynamicData.ccType === "Diner's Club" ? "Mastercard" : checkoutDynamicData.ccType
            await expect(page.locator(transactionPage.orderCCType)).toHaveText(ccType)
            await expect(page.locator(transactionPage.orderCCNumber)).toHaveText((checkoutDynamicData.ccNumber).slice(-4))
        }
        console.log("==> Payment details are correct on NF Portal : ✓ ")

        /* ========================= Validating order status Information ============================= */
        if (uType === "new_guest_suspicious_buyer") {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Review")
        } else {
            await expect(page.locator(transactionPage.orderStatus)).toHaveText("Pass")
        }
    }

    async selectIntegrationSettings(page, context) {
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        console.log("Step Method :: selectIntegrationSettings")
        if (context.Platform !== "PORTAL") {
            await page.locator(settingsPage.selectCheckoutIntegration).selectOption({label: context.config.Integration})
        } else {
            await page.locator(settingsPage.selectIntegration).selectOption(portalDynamicData.integrationName)
        }
    }

    async verify_ShippingDetails_NfCheckout_NfAdminPortal(page, context) {
        console.log("Step Method :: verify_ShippingBillingDetails_NfCheckout_NfAdminPortal")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        /* ========================= Validating Shipping Information ============================= */
        const shippingAddressInPortal = await page.locator(transactionPage.adminShippingAddress).textContent()
        if(uType!="new_guest_good_buyer_bopis"){
            
            await expect(page.locator(transactionPage.adminShippingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(checkoutDynamicData.State)
            await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(checkoutDynamicData.CountryCode)
            //await expect(page.locator(transactionPage.adminShippingCompany)).toHaveText(checkoutDynamicData.Company) uncomment when the bug is fixed
            await expect(shippingAddressInPortal).toContain(checkoutDynamicData.Address)
    
            try {
                await expect(shippingAddressInPortal).toContain(checkoutDynamicData.City)
            } catch (error) {
                await expect(shippingAddressInPortal).toContain(checkoutDynamicData.City === "Brooklyn" ? "Kings County" : checkoutDynamicData.City)
            }
    
            // try {
            //     await expect(shippingAddressInPortal).toContain(checkoutDynamicData.Apt)
            // } catch (error) {
            //     await expect(shippingAddressInPortal).toContain("#" + checkoutDynamicData.Apt)
            // } remove when the bug for APT is fixed
            if (uType !== "logged_in_good_buyer" && uType !== "new_logged_in_good_buyer") {
                if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
                    /*verifying smarty 9 digit zip on store backend*/
                    await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerShipping.Zip)
                    const portal_9digitZip = await page.locator(transactionPage.adminShippingZip).textContent()
                    const portal_5digitZip = portal_9digitZip.split("-")[0]
                    const portalZipcode_length = portal_9digitZip.length
                    await expect(portalZipcode_length).toEqual(10)
                    await expect(portal_5digitZip).toEqual(checkoutDynamicData.Zip)
                } else {
                    await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(checkoutDynamicData.Zip)
                }
            } else {
                const portal_9digitZip = await page.locator(transactionPage.adminShippingZip).textContent()
                const portal_5digitZip = portal_9digitZip.split("-")[0]
                await expect(portal_5digitZip).toEqual(checkoutDynamicData.Zip)
            }
    
            if (uType !== "returning_guest_good_buyer_update") {
                await expect(page.locator(transactionPage.adminShippingMethod)).toHaveText(checkoutDynamicData.shippingMethod)
                await expect(page.locator(transactionPage.adminShippingRate)).toContainText("$" + parseFloat(checkoutDynamicData.checkoutIframeAmount.shipping))
                console.log("==> Shipping details are correct on NF Portal : ✓ ")
            }
        }else{
            await expect(page.locator(transactionPage.adminShippingName)).toHaveText("")
            await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText("N/A")
            await expect(shippingAddressInPortal).toContain("N/A")
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingMethod)).toHaveText("N/A")
            await expect(page.locator(transactionPage.adminShippingRate)).toContainText("$0.00")
        }
        
    }

    async verify_BillingDetails_NfCheckout_NfAdminPortal(page, context) {
        console.log("Step Method :: verify_ShippingBillingDetails_NfCheckout_NfAdminPortal")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /* ========================= Validating Billing Information ============================= */

        if (uType !== "returning_guest_good_buyer_update" && uType !== "logged_in_good_buyer") {
            const billingAddressInPortal = await page.locator(transactionPage.adminBillingAddress).textContent()

            await expect(billingAddressInPortal).toContain(checkoutDynamicData.Address)
            await expect(billingAddressInPortal).toContain(checkoutDynamicData.Apt)
            await expect(billingAddressInPortal).toContain(checkoutDynamicData.City)
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(checkoutDynamicData.StateCode)
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(checkoutDynamicData.CountryCode)
            await expect(page.locator(transactionPage.adminBillingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText((checkoutDynamicData.email).toLowerCase())

            if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
                /*verifying smarty 9 digit zip on store backend*/
                await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerBilling.Zip)
                const portal_9digitZip = await page.locator(transactionPage.adminBillingZip).textContent()
                const portal_5digitZip = portal_9digitZip.split("-")[0]
                const portalZipcode_length = portal_9digitZip.length
                /* Remove validation for billing address
                if (uType !== "paypal_guest_good_buyer") {
                   await expect(portalZipcode_length).toEqual(10)
                }
                */
                await expect(portal_5digitZip).toEqual(checkoutDynamicData.Zip)
            } else {
                await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(checkoutDynamicData.Zip)
            }
            console.log("==> Billing details are correct on NF Portal : ✓ ")
        }
    }

    async validateTransactionDetails_Chargeback(page, _context, _transactionType) {
        console.log("Step Method :: await showUpdate to load")
        await page.waitForSelector(homePage.showUpdate)
        console.log("Step Method :: validateTransactionDetails_Chargeback")
        await page.waitForSelector(transactionPage.chargeback_status_cancel, { timeout: 15000 });
        await expect(page.locator(transactionPage.chargeback_status_cancel)).toHaveAttribute('class', 'chargeback-status-off');
        console.log('==> Chargeback are verified successfully on NF Portal : ✓ ')
    }

    async validateTransactionDetails_DemoScenarios(page, context, transactionType) {
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === checkoutDynamicData.userType)
        console.log("Step Method :: validateTransactionDetails_DemoScenarios")

        if (transactionType === "latest" && uType === "demo_scenario4_buyer" || transactionType === "latest" && uType === "demo_scenario6_buyer") {
            await expect(page.locator(transactionPage.avs_value_portalTransactionPage)).toHaveText("Y")
        } else {
            await expect(page.locator(transactionPage.avs_value_portalTransactionPage)).toHaveText(chkoutData[index].AVS_NF_Portal)
        }
        await expect(page.locator(transactionPage.cvv_value_portalTransactionPage)).toHaveText(chkoutData[index].CVV_NF_Portal)
        await expect(page.locator(transactionPage.last4card_value_portalTransactionPage)).toHaveText((chkoutData[index].CCNumber).slice(-4))
        //need to update once fixed//await expect(page.locator(transactionPage.paymentMethod_value_portalTransactionPage)).toHaveText(chkoutData[index].PaymentMethod)
        await expect(page.locator(transactionPage.cardType_value_portalTransactionPage)).toHaveText(chkoutData[index].CardType)

        console.log('==> Transaction & Payment Card details are verified successfully on NF Portal : ✓ ')
    }

    async validateMultipleRecordedTransactionDetails_NfAdminPortal_DemoScenarios(page, context, transactionType) {
        console.log("Step Method :: validateMultipleRecordedTransactionDetails_NfAdminPortal_DemoScenarios")
        let transactionNo, orderNumber
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /* ========================= Validating Additional Order Information ============================= */
        transactionNo = checkoutDynamicData.email
        await page.waitForSelector(homePage.searchBar)
        await page.locator(homePage.searchBar).fill(transactionNo)
        await page.keyboard.press('Enter')

        if (transactionType === "first") {
            await expect(page.locator(homePage.openTransactionBtn).nth(2)).toBeVisible()
            await page.locator(homePage.openTransactionBtn).nth(2).click()
            orderNumber = checkoutDynamicData.orderNumber[0] - 2

        } else if (transactionType === "second") {
            await expect(page.locator(homePage.openTransactionBtn).nth(1)).toBeVisible()
            await page.locator(homePage.openTransactionBtn).nth(1).click()
            orderNumber = checkoutDynamicData.orderNumber[0] - 1
        } else if (transactionType === "latest") {
            await expect(page.locator(homePage.openTransactionBtn).first()).toBeVisible()
            await page.locator(homePage.openTransactionBtn).first().click()
            orderNumber = checkoutDynamicData.orderNumber[0]
        }

        const orderNumberPortal = (await page.locator(transactionPage.adminOrderNumber).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            await expect(Number(orderNumberPortal)).toEqual(Number(orderNumber))
        }

        /* ========================= Validating Shipping Information ============================= */

        await expect(page.locator(transactionPage.adminShippingMethod)).toHaveText(checkoutDynamicData.shippingMethod)
        await expect(page.locator(transactionPage.adminShippingRate)).toContainText("$" + parseFloat(checkoutDynamicData.checkoutIframeAmount.shipping))
        const shippingAddressInPortal = await page.locator(transactionPage.adminShippingAddress).textContent()
        await expect(page.locator(transactionPage.adminShippingName)).toHaveText(checkoutDynamicData.name)
        await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(chkoutData[index].State)
        await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(chkoutData[index].CountryCode)
        await expect(shippingAddressInPortal).toContain(chkoutData[index].Address)
        await expect(shippingAddressInPortal).toContain(chkoutData[index].City)

        if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
            /*verifying smarty 9 digit zip on store backend*/
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo?.customerShipping?.Zip)
            const portal_9digitZip = await page.locator(transactionPage.adminShippingZip).textContent()
            const portal_5digitZip = portal_9digitZip.split("-")[0]
            const portalZipcode_length = portal_9digitZip.length
            await expect(portalZipcode_length).toEqual(10)
            await expect(portal_5digitZip).toEqual(chkoutData[index].Zip)
        } else {
            await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(chkoutData[index].Zip)
        }
        console.log("==> Shipping details are correct on NF Portal : ✓ ")

        /* ========================= Validating Billing Information ============================= */

        const billingAddressInPortal = await page.locator(transactionPage.adminBillingAddress).textContent()
        if (uType === "demo_scenario4_buyer" && transactionType === "latest" || uType === "demo_scenario6_buyer" && transactionType === "latest") {
            await expect(billingAddressInPortal).toContain(chkoutData[index].BillingAddress)
            await expect(billingAddressInPortal).toContain(chkoutData[index].BillingCity)
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].BillingState)
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].BillingCountryCode)
            await expect(page.locator(transactionPage.adminBillingName)).toHaveText(checkoutDynamicData.billing_name)
            await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(chkoutData[index].BillingZip)

        } else {
            await expect(billingAddressInPortal).toContain(chkoutData[index].Address)
            await expect(billingAddressInPortal).toContain(chkoutData[index].Apt)
            await expect(billingAddressInPortal).toContain(chkoutData[index].City)
            await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(chkoutData[index].State)
            await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(chkoutData[index].CountryCode)
            await expect(page.locator(transactionPage.adminBillingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText(checkoutDynamicData.email)

            if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
                /*verifying smarty 9 digit zip on store backend*/
                try {
                    await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerBilling.Zip)
                } catch (error) {
                    await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerShipping.Zip)
                }
                const portal_9digitZip = await page.locator(transactionPage.adminBillingZip).textContent()
                const portal_5digitZip = portal_9digitZip.split("-")[0]
                const portalZipcode_length = portal_9digitZip.length
                await expect(portalZipcode_length).toEqual(10)
                await expect(portal_5digitZip).toEqual(chkoutData[index].Zip)
            } else {
                await expect(page.locator(transactionPage.adminBillingZip)).toHaveText(chkoutData[index].Zip)
            }
        }

        const billingPhone = await page.locator(transactionPage.adminBillingPhone).textContent()
        if (uType === "demo_scenario2_buyer" || uType === "demo_scenario8_buyer") {
            if (transactionType === "latest") {
                await expect(billingPhone?.replace(/\D/g, "")).toEqual("1"+chkoutData[index].PhoneNumber)
            } else if (transactionType === "second") {
                await expect(billingPhone?.replace(/\D/g, "")).toEqual(chkoutData[index].billingInvalidPhone)
            } else if (transactionType === "first") {
                await expect(page.locator(transactionPage.adminBillingPhone)).toHaveText("N/A")
            }
        }

        if (transactionType === "first" || transactionType === "second") {
            await expect(page.locator(transactionPage.nfStatus_adminTransactionPage)).toHaveText("Fail")
        } else {
            await expect(page.locator(transactionPage.nfStatus_adminTransactionPage)).toHaveText("Pass")
        }
        console.log("==> Billing details are correct on NF Portal : ✓ ")
        console.log('==> Multiple Recorded Transaction & Payment Card details are verified successfully on NF Portal : ✓ ')
    }

    async validateMultipleRecordedTransactionDetails_NfMerchantPortal_DemoScenarios(page, context, transactionType) {
        console.log("Step Method :: validateMultipleRecordedTransactionDetails_NfMerchantPortal_DemoScenarios")
        let transactionNo, orderNumber
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)

        /* ========================= Validating Additional Order Information ============================= */
        transactionNo = checkoutDynamicData.email
        await page.waitForSelector(homePage.searchBar)
        await page.locator(homePage.searchBar).fill(transactionNo)
        await page.keyboard.press('Enter')

        if (transactionType === "first") {
            await expect(page.locator(homePage.openTransactionBtn).nth(2)).toBeVisible()
            await page.locator(homePage.openTransactionBtn).nth(2).click()
            orderNumber = checkoutDynamicData.orderNumber[0] - 2

        } else if (transactionType === "second") {
            await expect(page.locator(homePage.openTransactionBtn).nth(1)).toBeVisible()
            await page.locator(homePage.openTransactionBtn).nth(1).click()
            orderNumber = checkoutDynamicData.orderNumber[0] - 1

        } else if (transactionType === "latest") {
            await expect(page.locator(homePage.openTransactionBtn).first()).toBeVisible()
            await page.locator(homePage.openTransactionBtn).first().click()
            orderNumber = checkoutDynamicData.orderNumber[0]
        }

        /* ================================= Validating Order Total Information ====================================== */
        let adminTotal = (await page.locator(transactionPage.orderTotal).textContent())
        expect(Number(adminTotal.replace('$', ''))).toEqual(checkoutDynamicData.checkoutIframeAmount.grandTotal)
        console.log('==> Order total is correct on Portal : ✓ ')

        /* ======================================= Validating Order Number Information ============================= */
        const orderNumberPortal = (await page.locator(transactionPage.orderNumber_merchantTransactionPage).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            await expect(Number(orderNumberPortal)).toEqual(Number(orderNumber))
        }

        /* ========================= Validating Shipping Information ============================= */
        const shippingAddressInPortal = await page.locator(transactionPage.merchantShippingAddress).textContent()
        await expect(page.locator(transactionPage.merchantShippingName)).toHaveText(checkoutDynamicData.name)
        await expect(page.locator(transactionPage.merchantShippingStateCode)).toHaveText(chkoutData[index].State)
        await expect(page.locator(transactionPage.merchantShippingCountryCode)).toHaveText(chkoutData[index].CountryCode)
        await expect(page.locator(transactionPage.merchantShippingMethod)).toHaveText(checkoutDynamicData?.shippingMethod)
        await expect(page.locator(transactionPage.merchantShippingRate)).toContainText("$" + parseFloat(checkoutDynamicData?.checkoutIframeAmount?.shipping))
        await expect(shippingAddressInPortal).toContain(chkoutData[index].Address)
        await expect(shippingAddressInPortal).toContain(chkoutData[index].City)

        if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
            /*verifying smarty 9 digit zip on store backend*/
            await expect(page.locator(transactionPage.merchantShippingZip)).toHaveText(checkoutDynamicData?.merchantOrderInfo?.customerShipping?.Zip)
            const portal_9digitZip = await page.locator(transactionPage.merchantShippingZip).textContent()
            const portal_5digitZip = portal_9digitZip.split("-")[0]
            const portalZipcode_length = portal_9digitZip.length
            await expect(portalZipcode_length).toEqual(10)
            await expect(portal_5digitZip).toEqual(chkoutData[index].Zip)
        } else {
            await expect(page.locator(transactionPage.merchantShippingZip)).toHaveText(chkoutData[index].Zip)
        }

        console.log("==> Shipping details are correct on Merchant NF Portal : ✓ ")

        /* ========================= Validating Billing Information ============================= */
        const billingAddressInPortal = await page.locator(transactionPage.merchantBillingAddress).textContent()
        if (uType === "demo_scenario6_buyer" && transactionType === "latest" || uType === "demo_scenario4_buyer" && transactionType === "latest") {
            await expect(billingAddressInPortal).toContain(chkoutData[index].BillingAddress)
            await expect(billingAddressInPortal).toContain(chkoutData[index].BillingCity)
            await expect(page.locator(transactionPage.merchantBillingStateCode)).toHaveText(chkoutData[index].BillingState)
            await expect(page.locator(transactionPage.merchantBillingCountryCode)).toHaveText(chkoutData[index].BillingCountryCode)
            await expect(page.locator(transactionPage.merchantBillingName)).toHaveText(checkoutDynamicData.billing_name)
            await expect(page.locator(transactionPage.merchantBillingZip)).toHaveText(chkoutData[index].BillingZip)
        } else {
            await expect(billingAddressInPortal).toContain(chkoutData[index].Address)
            await expect(billingAddressInPortal).toContain(chkoutData[index].Apt)
            await expect(billingAddressInPortal).toContain(chkoutData[index].City)
            await expect(page.locator(transactionPage.merchantBillingStateCode)).toHaveText(chkoutData[index].State)
            await expect(page.locator(transactionPage.merchantBillingCountryCode)).toHaveText(chkoutData[index].CountryCode)
            await expect(page.locator(transactionPage.merchantBillingName)).toHaveText(checkoutDynamicData.name)
            await expect(page.locator(transactionPage.merchantEmailAddress)).toHaveText(checkoutDynamicData.email)

            if (checkoutDynamicData.createCartResponce?.settings?.zipPlus4?.isEnabled === true) {
                /*verifying smarty 9 digit zip on store backend*/
                try {
                    await expect(page.locator(transactionPage.merchantBillingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerBilling.Zip)
                } catch (error) {
                    await expect(page.locator(transactionPage.merchantBillingZip)).toHaveText(checkoutDynamicData.merchantOrderInfo.customerShipping.Zip)
                }
                const portal_9digitZip = await page.locator(transactionPage.merchantBillingZip).textContent()
                const portal_5digitZip = portal_9digitZip.split("-")[0]
                const portalZipcode_length = portal_9digitZip.length
                if (uType !== "paypal_guest_good_buyer") {
                    await expect(portalZipcode_length).toEqual(10)
                }
                await expect(portal_5digitZip).toEqual(chkoutData[index].Zip)
            } else {
                await expect(page.locator(transactionPage.merchantBillingZip)).toHaveText(chkoutData[index].Zip)
            }
        }
        console.log("==> Billing details are correct on NF Portal : ✓ ")

        if (uType === "demo_scenario2_buyer" || uType === "demo_scenario8_buyer") {
            const billingPhone = await page.locator(transactionPage.merchantBillingPhone).textContent()
            if (transactionType === "latest") {
                await expect(billingPhone?.replace(/\D/g, "")).toEqual("1"+chkoutData[index].PhoneNumber)
            } else if (transactionType === "second") {
                await expect(billingPhone?.replace(/\D/g, "")).toEqual(chkoutData[index].billingInvalidPhone)
            } else if (transactionType === "first") {
                await expect(page.locator(transactionPage.adminBillingPhone)).toHaveText("N/A")
            }
        }

        await expect(page.locator(transactionPage.nfGatewayStatus_merchantTransactionPage)).toHaveText(chkoutData[index].GatewayStatus_NF_Portal_Merchant)
        if (transactionType === "first" || transactionType === "second") {
            await expect(page.locator(transactionPage.nfStatus_merchantTransactionPage)).toContainText("FAILED")
        } else {
            await expect(page.locator(transactionPage.nfStatus_merchantTransactionPage)).toContainText("PASSED")
        }

        console.log("==> Billing details are correct on NF Merchant Portal : ✓ ")
        console.log('==> Multiple Recorded Transaction & Payment Card details are verified successfully on NF Merchant Portal : ✓ ')
    }

    async openTransactionAdminOptions(page){
        await page.locator(transactionPage.adminUpdateOption).click()
    }

    async removeCustomerButton(page){
        await page.locator(transactionPage.removeCustomerData).click()
        await page.locator(transactionPage.removeCustomerDataSubmit).click()
    }

    async verifyCutsomerDataRemoved(page){
        await expect(page.locator(transactionPage.adminShippingAddress)).toContainText("RTBD")
        await expect(page.locator(transactionPage.adminShippingName)).toHaveText("RTBD RTBD");
        await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText("N/A");
        await expect(page.locator(transactionPage.adminShippingZip)).toHaveText("00000");
        await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText("N/A");
        console.log("==> Shipping details are correct on NoFraud Portal : ✓ ")

        await expect(page.locator(transactionPage.adminBillingName)).toHaveText("RTBD RTBD");
        await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText("RTBD@email.com");
        await expect(page.locator(transactionPage.adminBillingAddress)).toContainText("RTBD")
        await expect(page.locator(transactionPage.adminBillingZip)).toHaveText("00000")
        console.log("==> Billing details are correct on NoFraud Portal : ✓ ")
        console.log("*********************************  Order details are validated on NoFraud Portal Successfully ********************************")
    }

    async saveTransactionInfo(page, context){
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        portalDynamicData.invoiceNumber = "#"+(await page.locator(transactionPage.invoiceNumber).textContent()).replace(/\s/g, "");
        portalDynamicData.shippingName = (await page.locator(transactionPage.adminShippingName).textContent());
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portalDynamicData, null, 2))
        await this.openTransactionIndex(page)
    }

    async validateAdminTransactionDetails_Portal(page, context){
        console.log("Step Method :: validateAdminTransactionDetails")
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        /* ========================= Validating Order Total Information ============================= */
        let adminTotal = (await page.locator(transactionPage.orderTotal).textContent())
        expect(Number(adminTotal.replace(/[$,\s]/g, ''))).toEqual(Number(portalDynamicData.nfapi.amount))
        console.log('==> Order total is correct on NoFraud Portal : ✓ ')

        const orderNumberPortal = (await page.locator(transactionPage.adminOrderNumber).textContent()).trim()
        if (/^\d+$/.test(orderNumberPortal)) {
            /* If Displayed order number on the portal is all digits then verify the order number*/
            await expect(orderNumberPortal).toEqual(portalDynamicData.nfapi.order.invoiceNumber)
            console.log("Correct invoice number!!!")
        }

        /* ========================= Validating order status Information ============================= */
        let decision = ((await page.locator((transactionPage.orderStatus)).textContent()).toLowerCase()).replace(/[$,\s]/g, '')
        await expect(decision).toEqual(portalDynamicData.decision)

        /* ========================= Validating Shipping Information ============================= */
        const shippingAddressInPortal = await page.locator(transactionPage.adminShippingAddress).textContent()
        await expect(shippingAddressInPortal).toContain(portalDynamicData.nfapi.shipTo.address)
        await expect(shippingAddressInPortal).toContain(portalDynamicData.nfapi.shipTo.city)
        await expect(page.locator(transactionPage.adminShippingName)).toHaveText(portalDynamicData.nfapi.shipTo.firstName+" "+portalDynamicData.nfapi.shipTo.lastName)
        await expect(page.locator(transactionPage.adminShippingZip)).toHaveText(portalDynamicData.nfapi.shipTo.zip)
        await expect(page.locator(transactionPage.adminShippingStateCode)).toHaveText(portalDynamicData.nfapi.shipTo.state)
        await expect(page.locator(transactionPage.adminShippingCountryCode)).toHaveText(portalDynamicData.nfapi.shipTo.country)
        console.log("==> Shipping details are correct on NoFraud Portal : ✓ ")

        /* ========================= Validating Billing Information ============================= */

        const billingAddressInPortal = await page.locator(transactionPage.adminBillingAddress).textContent()
        await expect(page.locator(transactionPage.adminBillingName)).toHaveText(portalDynamicData.nfapi.billTo.firstName+" "+portalDynamicData.nfapi.billTo.lastName)
        await expect(billingAddressInPortal).toContain(portalDynamicData.nfapi.billTo.address)
        await expect(billingAddressInPortal).toContain(portalDynamicData.nfapi.billTo.city)
        await expect(page.locator(transactionPage.adminBillingEmail)).toHaveText(portalDynamicData.nfapi.customer.email)
        await expect(page.locator(transactionPage.adminBillingStateCode)).toHaveText(portalDynamicData.nfapi.billTo.state)
        await expect(page.locator(transactionPage.adminBillingCountryCode)).toHaveText(portalDynamicData.nfapi.billTo.country)
        console.log("==> Billing details are correct on NoFraud Portal : ✓ ")
        console.log("*********************************  Order details are validated on NoFraud Portal Successfully ********************************")
    }

    async advanceSearchTransaction(page, context) {
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.waitForSelector(homePage.searchBar);
        await page.locator(homePage.searchBar).fill(portalDynamicData.invoiceNumber);
        await page.locator(transactionPage.advanceSearchButton).click()
        await page.locator(transactionPage.selectAdvanceOptions).click()
        await page.locator(transactionPage.selectShippingNameAdvanceSearch).click()
        await page.locator(transactionPage.textBoxAdvanceSearch).fill(portalDynamicData.shippingName)
        await page.locator(transactionPage.submitButton).click()
        await page.locator(homePage.openTransactionBtn).first().click();
        await expect(page).toHaveURL(context.config.portalUrl + "transaction/" + portalDynamicData.transactionNumber)
    }

    async updateAccountDetails(page, context){
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        var name = commonMethods.generateRandomText(8)
        await page.locator(myAccountPage.firstName).fill(name)
        await page.waitForTimeout(2000)
        await page.locator(myAccountPage.saveButton).click()
        portalDynamicData.AccountFirstName = name
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portalDynamicData, null, 2))
    }

    async refreshPageVerifyDetails(page, context){
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.reload()
        var name = await page.locator(myAccountPage.firstName).inputValue()
        expect(name).toEqual(portalDynamicData.AccountFirstName)
    }

    async toggleLogs(page){
        await page.locator(transactionPage.openToggleLogs).click()
    }

    async verifyLogsExecuted(page){
        await expect(page.locator(transactionPage.verifyTransactionLogStatus)).toBeVisible()
    }

    async searchCustomerAccount(page, context) {
        await page.locator(customerPage.searchCustomerBar).fill(context.config.portalFreeTrialMerchantEmail)
        await page.keyboard.press('Enter')
        await expect(page.locator(customerPage.merchantEmail)).toHaveText(context.config.portalFreeTrialMerchantEmail)
        await page.goto(context.config.portalFreeMerchantUrl)
    }

    async openCustomerIndex(page){
        await page.locator(homePage.customerTab).click()
    }

    async clickImpersonateButton(page){
        await page.locator(customerPage.impersonateButton).click()
        await expect(page.locator(customerPage.doneButton)).toBeVisible()
    }

    async toggleDarkTheme(page){
        await page.locator(homePage.myAccountTab).click()
        await page.locator(myAccountPage.toggleDarkTheme).click()
        await page.locator(myAccountPage.saveButton).click()
    }

    async clickDoneButton(page){
        await page.locator(customerPage.doneButton).click()
    }

    async checkAccountHistory(page, context) {
        // Get the current date and format it
        const currentDate = new Date();
        // Get the day, month, and year
        const day = currentDate.getDate();
        const month = currentDate.toLocaleString('default', { month: 'short' });
        const year = currentDate.getFullYear();
        // Combine the components to create the desired format
        const formattedDate = `${day}-${month}-${year}`;

        await page.locator(customerPage.openAdminTab).click()
        await page.locator(customerPage.openHistoryTab).click()
        await expect(page.locator(customerPage.historyDateCheck).first()).toContainText(formattedDate)
        await expect(page.locator(customerPage.historyTaskCheck1).first()).toContainText("impersonated")
        await expect(page.locator(customerPage.historyImperonatedTaskCheck)).toContainText("dark_theme")
        await expect(page.locator(customerPage.historyTaskCheck2)).toContainText("impersonated")
    }

    async openBillingPage(page, context) {
        await page.locator(homePage.billingPage).click()
        expect(page.url()).toContain("billing-dashboard")
        if(context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/BillingPage/current.png';
            const baselineImagePath = 'testData/screenshots/BillingPage/baseline'+context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/BillingPage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async openGeneralPage(page, context) {
        await page.locator(settingsPage.generalSettings).click()
        expect(page.url()).toContain("settings")
        if(context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/GeneralPage/current.png';
            const baselineImagePath = 'testData/screenshots/GeneralPage/baseline'+context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/GeneralPage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async openReviewPage(page, context) {
        await page.locator(settingsPage.reviewSettings).click()
        expect(page.url()).toContain("settings/review")
        if(context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/ReviewPage/current.png';
            const baselineImagePath = 'testData/screenshots/ReviewPage/baseline'+context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/ReviewPage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async openNotificationPage(page, context) {
        await page.locator(settingsPage.notificationSettings).click()
        expect(page.url()).toContain("notifications")
        if(context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/NotificationPage/current.png';
            const baselineImagePath = 'testData/screenshots/NotificationPage/baseline'+context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/NotificationPage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async addPaymentMethod(page){
        await page.locator(billingPage.addCC).click()
        await page.frameLocator(billingPage.ccFrameLocator).locator(billingPage.ccNumberField).fill("5555555555554444")
        await page.frameLocator(billingPage.ccFrameLocator).locator(billingPage.ccExpDateField).fill("11/29")
        await page.frameLocator(billingPage.ccFrameLocator).locator(billingPage.ccCVVField).fill("111")
        await page.frameLocator(billingPage.ccFrameLocator).locator(billingPage.ccZipCodeField).fill("10036")
        await page.locator(billingPage.ccFormSubmit).click()
    }

    async changeDefaultCC(page){
        await page.locator(billingPage.setDefaultCCButton).click()
        await expect(page.locator(billingPage.notContainRemoveButton)).not.toContain('Remove')
        await page.locator(billingPage.setDefaultCCButton).click()
        await page.locator(billingPage.ccRemoveButton).click()
    }

    async openIntegrationsPage(page){
        await page.locator(integrationPage.integrationTab).click()
    }

    async createIntegration(page, context) {
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let integrationName = await commonMethods.randomNameIntegration()
        console.log(integrationName)
        await page.locator(integrationPage.createNewIntegration).click()
        await page.locator(integrationPage.selectPlatform).click()
        await page.locator(integrationPage.selectOtherPlatfrom).click()
        await page.locator(integrationPage.nextButton).click()
        await page.locator(integrationPage.selectFraudApp).click()
        await page.locator(integrationPage.enterIntegrationName).fill(integrationName)
        await page.locator(integrationPage.enterWebsiteName).fill(commonMethods.generateRandomText(6))
        await page.locator(integrationPage.saveButton).click()


        //Save NF API Key
        await expect(page.locator(integrationPage.integrationName)).toHaveText(integrationName)
        await page.locator(integrationPage.viewintegrationButton).click()
        await page.locator(integrationPage.showAPIKeyButton).click()
        let nfAPIKey = await page.locator(integrationPage.apiKey).textContent()
        await page.locator(integrationPage.closeIntegrationModal).click()

        portalDynamicData.integrationName = integrationName
        portalDynamicData.nfAPIKey = nfAPIKey
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portalDynamicData, null, 2))


        //enable integration to live mode
        await this.openIntegrationSettings(page)
        await this.navigateToAdvancedSettings(page)
        await this.selectIntegrationSettings(page, context)
        let status = await page.locator(settingsPage.integrationStatus).textContent()
        if(status === "Disabled"){
            await page.locator(settingsPage.liveModeSettings).click({ force: true })
            await page.locator(settingsPage.liveModeToggle).click()
            await expect(page.locator(settingsPage.integrationStatus)).toHaveText("Enabled")
        }
        await this.openIntegrationsPage(page)
        //check integration status
        await expect(page.locator(integrationPage.integrationStatus)).toHaveText("Live Mode")
    }

    async archiveIntegration(page, context){
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await expect(page.locator(integrationPage.integrationStatus)).toHaveText("Live Mode")
        await expect(page.locator(integrationPage.integrationName)).toHaveText(portalDynamicData.integrationName)
        await page.locator(integrationPage.viewintegrationButton).click()
        await page.locator(integrationPage.archiveIntegrtaion).click()
        await page.locator(integrationPage.confirmArchive).click()
    }

    async unarchiveIntegration(page){
        await page.locator(integrationPage.showArchivedIntegrtaions).click()
        await expect(page.locator(integrationPage.integrationStatus)).toHaveText("Archived")
        await page.locator(integrationPage.viewintegrationButton).click()
        await page.locator(integrationPage.reactivateIntegration).click()
        await expect(page.locator(integrationPage.integrationStatus)).toHaveText("Live Mode")
    }

    async updateIntegrationName(page,context){
        const portalDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await expect(page.locator(integrationPage.integrationStatus)).toHaveText("Live Mode")
        await expect(page.locator(integrationPage.integrationName)).toHaveText(portalDynamicData.integrationName)
        await page.locator(integrationPage.viewintegrationButton).click()
        var name = await commonMethods.generateRandomText(8)
        await page.locator(integrationPage.integrationName).fill(name)
        await page.locator(integrationPage.updateBtn).click()
        await expect(page.locator(integrationPage.integrationName)).toHaveText(name)

        portalDynamicData.integrationName = name
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portalDynamicData, null, 2))
    }

    async verifyArchiveIntegration(page){
        await page.reload();
        await expect(page.locator(integrationPage.noIntegrationExists)).toBeVisible()
    }

    async addHashtags(page){
        const portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        let hashtags = "#"+commonMethods.generateRandomText(8,"small")
        await page.locator(transactionPage.enterMessage).fill(hashtags)
        portalDynamicData.hashtags = hashtags
        fs.writeFileSync('testData/portal/portalDynamic.json', JSON.stringify(portalDynamicData, null, 2))
        await page.locator(transactionPage.saveMessage).click()
    }

    async verifyHashtag(page){
        const portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        await expect(page.locator(transactionPage.messageVisible)).toBeVisible()
        await expect(page.locator(transactionPage.textContainedInMessage)).toContainText(portalDynamicData.hashtags)

        await this.openTransactionIndex(page)
        await page.locator(homePage.searchBar).fill(portalDynamicData.hashtags);
        await page.keyboard.press('Enter')
        await page.locator(homePage.openTransactionBtn).first().click();
    }

    async checkTransactionCount(page){
        const portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        let transactionCount = await page.locator(billingPage.verifyTransactionCount).textContent()
        portalDynamicData.transactionCount = parseInt(transactionCount.match(/\d+/)[0])
        fs.writeFileSync('testData/portal/portalDynamic.json', JSON.stringify(portalDynamicData, null, 2))
    }

    async verifyTransactionCount(page, context) {
        await this.openBillingPage(page, context)
        const portalDynamicData = await JSON.parse(fs.readFileSync('testData/portal/portalDynamic.json'))
        let nTC = await page.locator(billingPage.verifyTransactionCount).textContent()
        let newTransactionCount = parseInt(nTC.match(/\d+/)[0])
        expect(newTransactionCount).toBeLessThan(portalDynamicData.transactionCount)
    }

    async openIntegrationSettings(page){
        console.log("Step Method :: openIntegrationSettings")
        await page.locator(homePage.settingsTab).click()
    }

    async imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath){
        const { default: pixelmatch } = await import('pixelmatch');
        await page.screenshot({ path: screenshotPath });
        const baseline = PNG.sync.read(fs.readFileSync(baselineImagePath));
        await page.screenshot({ path: screenshotPath, fullPage: false });
        const current = PNG.sync.read(fs.readFileSync(screenshotPath));
        const diff = new PNG({ width: baseline.width, height: baseline.height });
        const diffPixels = pixelmatch(
            baseline.data,
            current.data,
            diff.data,
            baseline.width,
            baseline.height,
            { threshold: 0.1 }
          );
          fs.writeFileSync(diffImagePath, PNG.sync.write(diff));
          expect(diffPixels).toBeLessThan(800); 
    }

    async navigateToAdvancedSettings(page,context) {
        console.log("Step Method :: navigateToAdvancedSettings")
        await page.waitForSelector(settingsPage.advancedSetting)
        await page.locator(settingsPage.advancedSetting).click()
        expect(page.url()).toContain("settings/configuration")
        if(context.Platform === "PORTAL_Visual"){
            const screenshotPath = 'testData/screenshots/AdvancePage/current.png';
            const baselineImagePath = 'testData/screenshots/AdvancePage/baseline'+context.Environment+'.png';
            const diffImagePath = 'testData/screenshots/AdvancePage/diff.png';
            await this.imagecomparison(page,baselineImagePath,diffImagePath,screenshotPath)
        }
    }

    async openCustomOverride(page) {
        console.log("Step Method :: openCustomOverride")
        await page.locator(adminPage.customOverride).click()
        await page.locator(adminPage.viewAdvancedRules).click()
    }

    async openRE3(page) {
        console.log("Step Method :: openRE3")
        await page.locator(homePage.adminTab).click()
        await page.locator(adminPage.RuleEngine).click()
    }

    async openRuleGroup(page, ruleGroup, context) {
        console.log("Step Method :: openRuleGroup")
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.locator("//a[contains(text(),'"+ ruleGroup +"')]").click()
        await expect(page.locator(re3Page.groupPageHeader)).toContainText(ruleGroup)
        const latestVersionNumber = await page.locator(re3Page.latestVersionNumber).textContent()
        portaldynamicData.ruleGroupName = ruleGroup
        portaldynamicData.latestVersionNumber = parseInt(latestVersionNumber,10)
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portaldynamicData, null, 2))
    }

    async modifyName(page, _context, element) {
        if (element === "Cluster") {
            const clusterName = commonMethods.generateRandomText(12)
            await page.locator(re3Page.clusterName).click()
            await page.waitForTimeout(1000)
            await page.locator(re3Page.clusterInput).fill(clusterName)
        } else if (element === "Rule") {
            const ruleName = commonMethods.generateRandomText(6)
            await page.locator(re3Page.editRule).click()
            await page.waitForTimeout(1000)
            await page.locator(re3Page.ruleEdit).click()
            await page.waitForTimeout(1000)
            await page.locator(re3Page.inputRuleEdit).fill(ruleName)
            await page.click(re3Page.doneEditing)
        }
    }

    async createRuleVersion(page, context, hasParent) {
        console.log("Step Method :: createRuleVersion")
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.locator(re3Page.newVersion).click()
        //Version Page Validation
        await expect(page.locator(re3Page.groupPageHeader)).toContainText(portaldynamicData.ruleGroupName+" New Version")
        await expect(page.locator(re3Page.newVersionGroupNameLabel)).toHaveText("Group")
        await expect(page.locator(re3Page.newVersionGroupNameValue)).toHaveText(portaldynamicData.ruleGroupName)
        await expect(page.locator(re3Page.newVersionNumberLabel)).toHaveText("Number")
        await expect(page.locator(re3Page.newVersionNumberValue)).toHaveText((portaldynamicData.latestVersionNumber+1).toString())
        await expect(page.locator(re3Page.newVersionNameLabel)).toHaveText("Name")
        await expect(page.locator(re3Page.newVersionNameValue, { timeout: 50000 })).toHaveText("")
        const versionName = commonMethods.generateRandomText(6)
        await page.locator(re3Page.newVersionNameValue).fill(versionName)
        await expect(page.locator(re3Page.newVersionDescLabel)).toHaveText("Description")
        await expect(page.locator(re3Page.newVersionDescValue)).toHaveText("")
        const versionDesc = "Automation Version: " + commonMethods.generateRandomText(8)
        await page.locator(re3Page.newVersionDescValue).fill(versionDesc)
        await expect(page.locator(re3Page.newVersionParentLabel)).toHaveText("Parent")
        let versionParent = await page.$eval(re3Page.newVersionParentValue, dropdown => dropdown.value)
        if (versionParent === "") {
            console.log("Value for parent is empty")
        } else {
            throw error
        }
        if (hasParent) {
            console.log("Get option")
            const secondOption = page.locator(re3Page.parentVersion)
            const optionValue = await secondOption.evaluate(option => option.value);
            console.log("Select option " + optionValue)
            await page.locator(re3Page.newVersionParentValue).selectOption(optionValue)
            console.log("Get version")
            versionParent = optionValue
        }
        portaldynamicData.versionName = versionName
        portaldynamicData.versionDesc = versionDesc
        portaldynamicData.versionParent = versionParent
        
        await page.locator(re3Page.versionSaveButton).click()
        console.log("New version is created")
        fs.writeFileSync(context.dynamicJson, JSON.stringify(portaldynamicData, null, 2))
    }

    async deleteClusterAndRules(page, quantity) {
        console.log("Step Method :: deleteClusterAndRules")
        await page.locator(re3Page.deleteCluster).click()
        await page.waitForTimeout(3000)
        const startRule = await commonMethods.getStorage(page, 'startRule', 0, 'number');
        await commonMethods.setStorage(page, 'startRule', startRule - quantity)
    }

    async openNewVersion (page, context) {
        console.log("Step Method :: openNewVersion")
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        const selector = `//td[contains(text(), '${portaldynamicData.versionName}')]/ancestor::tr/td[2]/a[2]`
        await page.locator(selector).click()
    }

    async updateConditions (page, _context, conditions) {
        console.log("Step Method :: updateConditions")
        const rules = await JSON.parse(fs.readFileSync('testData/portal/rulesData.json'))
        for (let x=0;x<conditions;x++) {
            console.log("Step Method :: edit condition " + (x + 1))
            if (rules[x].updateValue) {
                console.log("Step Method :: click on element")
                await page.locator(re3Page.ruleElement(x + 1)).click()
                console.log("Step Method :: fill value")
                await page.locator(re3Page.conditionValue).clear()
                await page.locator(re3Page.conditionValue).fill(rules[x].updateValue)
                console.log("Step Method :: click on done")
                await page.locator(re3Page.doneEditing).click()
            }
        }
        console.log("Step Method :: click on done")
        await page.locator(re3Page.doneEditing).click()
    }

    async rearrangeConditions (page) {
        console.log("Step Method :: rearrangeConditions")
        const dragElement = await page.locator(re3Page.dragElement)
        const box = await dragElement.boundingBox()
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        await page.mouse.down()
        await page.mouse.move(box.x + box.width / 2, box.y + box.height + 200)
        await page.mouse.up()
    }

    async removeNestRules (page) {
        console.log("Step Method :: removeNestRules checkConditions")
        const conditionsList = document.getElementsByClassName('event-all nest-icon')
        for (let x = 0;x < conditionsList?.length; x++) {
            await page.locator(`${re3Page.nestIcon}[${x+1}]`).click()
            await page.waitForTimeout(2000)
            try {
                await page.locator(unestRule).click()
            } catch (err) {
                // err
            }
        }
    }

    async nestCustomRule(page, first, second) {
        console.log("Step Method :: nestCustomRule")
        await page.locator(`${re3Page.ruleNest}[${first}]`).click()
        await page.locator(re3Page.nestIcon).click()
        await page.locator(re3Page.selectNest).click()
        let ruleToNext = second
        if (second > first) {
            ruleToNext = second - 1
        }
        await page.locator(`${re3Page.nestOption}[${ruleToNext}]`).click()
        await page.locator(re3Page.saveNest).click()
        await page.locator(re3Page.doneEditing).click()
    }

    async nestRules (page, _context, first, second) {
        console.log("Step Method :: nestRules")
        await page.locator(`${re3Page.ruleNest}[${first}]`).click()
        await page.locator(re3Page.nestIcon).click()
        await page.locator(re3Page.selectNest).click()
        let ruleToNext = second
        if (second > first) {
            ruleToNext = second - 1
        }
        await page.locator(`${re3Page.nestOption}[${ruleToNext}]`).click()
        await page.locator(re3Page.saveNest).click()
        await page.locator(re3Page.doneEditing).click()
    }

    async addRuleGroup (page, _context) {
        console.log("Step Method :: addRuleGroup")
        await expect(page.locator(re3Page.addRuleGroup)).toBeVisible()
        await page.locator(re3Page.addRuleGroup).click()
        console.log("Step Method :: open rule list if is closed")
        try {
            await expect(page.locator(re3Page.imgRuleList, { timeout: 2000 })).toHaveText("")
            await page.locator(re3Page.imgRuleList).click()
        }
        catch (err) {
            // err
        }
    }

    async addCondition (page,context, rule) {
        if(rule.field_QE1){
            await page.locator(re3Page.searchInput).fill(rule.field_QE1)
        }else{
            await page.locator(re3Page.searchInput).fill(rule.field)
        }
        
        await page.waitForTimeout(1000)
        console.log("ALERT: If tests break here check if the UI has changed and change the lines below")
        // await page.keyboard.press('ArrowDown') // OLD UI
        // await page.keyboard.press('Enter') // OLD UI
        if(rule.field_QE1){
            await page.locator(re3Page.selectInput(rule.field_QE1)).click() // NEW UI
        }else{
            await page.locator(re3Page.selectInput(rule.field)).click() 
        }
        console.log("If tests arrive here the issue is not the UI changes")
        await page.locator(re3Page.createRuleValue).click()
        await page.locator(re3Page.createRuleValue).fill(rule.value)
        await page.waitForTimeout(1000)
        await page.locator(re3Page.doneEditing).click({force:true})
    }

    async verifyErrorMessage (page, _context) {
        console.log("Step Method :: verifyErrorMessage")
    }

    async addInvalidRule (page, _context) {
        console.log("Step Method :: addInvalidRule")
        await page.locator(re3Page.addRule).click()
        const text = commonMethods.generateRandomText(6)
        await expect(page.locator(re3Page.inputRule)).toHaveText("")
        await page.locator(re3Page.inputRule).fill(`Invalid Rule - ${text}`)
        await page.locator(re3Page.createRule).click()
        const rules = await JSON.parse(fs.readFileSync('testData/portal/rulesData.json'))
        await page.locator(re3Page.searchInput).fill(rules[0].field)
        await page.waitForTimeout(1000)
        console.log("ALERT: If tests break here check if the UI has changed and change the lines below")
        // await page.keyboard.press('ArrowDown') // OLD UI
        // await page.keyboard.press('Enter') // OLD UI
        await page.locator(re3Page.selectInput(rules[0].field)).click() // NEW UI
        console.log("If tests arrive here the issue is not the UI changes")
        await page.locator(re3Page.doneEditing).click()
        await expect(page.locator(re3Page.errorMessage('Value cannot be blank'))).toBeVisible()
    }

    async addRule (page, context, quantity, conditions) {
        console.log("Step Method :: addRule")
        const rules = await JSON.parse(fs.readFileSync('testData/portal/rulesData.json'))
        const startRule = await commonMethods.getStorage(page, 'startRule', 0, 'number');
        const startAt = startRule > rules?.length ? 0 : startRule
        console.log('Step Method :: START AT RULE nº ' + startAt);
        console.log('Step Method :: GO UNTIL RULE nº ' + (startRule + quantity));
        if (startRule > rules?.length) {
            console.log("Step Method :: You are trying to add more rules then the number of rules there are currently available at testData/portal/rulesData.json")
            console.log("This can generate a false success")
        }
        for (let x = 0; x < quantity; x++) {
            console.log(`Step Method :: Rule ${x+1}/${quantity}`)
            await page.waitForTimeout(2000)
            const text = commonMethods.generateRandomText(6)
            await page.locator(re3Page.addRule).click()
            await expect(page.locator(re3Page.inputRule)).toHaveText("")
            await page.locator(re3Page.inputRule).fill(`Rule - ${text}`)
            await page.locator(re3Page.createRule).click()
            for (let y = startAt; y < startAt + conditions; y++) {
                this.addCondition(page,context, rules[y])
                if (y < startAt + conditions - 1) {
                    await page.locator(re3Page.addCondition).click()
                }
            }
            await page.locator(re3Page.thenButton).click()
            await page.locator(re3Page.passButton).click()
            await page.waitForTimeout(1000)
            await page.locator(re3Page.doneEditing).click({force:true})
        }
        await page.waitForTimeout(1000)
        await commonMethods.setStorage(page, 'startRule', quantity * conditions)
        const newStartRule = await commonMethods.getStorage(page, 'startRule', 0, 'number');
        console.log('Step Method :: Next iteration will start on rule nº' + newStartRule);
        await page.locator(re3Page.doneEditing).click({force:true})
    }

    async setRuleOnIntegration (page, context, merchantName,integrationName,group) {
        console.log("Step Method :: setRuleOnIntegration")
        await page.locator(homePage.customers).click()
        await page.waitForTimeout(1500)
        console.log("Step Method :: searchCustomer")
        await page.locator(adminPage.searchCustomer).fill(merchantName)
        await page.keyboard.press('Enter')
        await page.waitForTimeout(1500)
        console.log("Step Method :: openCustomer")
        const [newPage] = await Promise.all([
            context.waitForEvent('page'),
            await page.locator(adminPage.openCustomer).click()
        ]);
        await newPage.waitForLoadState('domcontentloaded');
        page = newPage
        console.log("Step Method :: open integration")
        await page.locator(adminPage.integration).click()
        await page.waitForTimeout(500)
        console.log("Step Method :: open adminView")
        await page.locator(adminPage.adminView(integrationName)).click()
        console.log("Step Method :: selectRuleGroup")
        await page.locator(adminPage.selectRuleGroup).selectOption(group)
        await page.waitForTimeout(500)
        console.log("Step Method :: selectRule version")
        await page.locator(adminPage.selectRule).selectOption({ index: 1 })
        console.log("Step Method :: save rule on integration")
        await page.locator(adminPage.saveIntegration).click()
        await page.close()
    }

    async addCustomCondition (page, field, isFirst, isLast) {
        console.log("Step Method :: addCustomCondition")
        if (!isFirst) {
            console.log("Step Method :: add condition")
            await page.locator(customOverridePage.addCondition).click()
        } else {
            console.log("Step Method :: is first condition")
        }
        console.log("Step Method :: click on select condition")
        await page.locator(customOverridePage.selectCondition).click()
        await page.waitForTimeout(1000)
        console.log("Step Method :: fill select condition with " + field)
        await page.locator(customOverridePage.selectCondition).fill(field)
        await page.waitForTimeout(2000)
        console.log("ALERT: If tests break here check if the UI has changed and change the lines below")
        // await page.keyboard.press('ArrowDown') // OLD UI
        // await page.keyboard.press('Enter') // OLD UI
        console.log("Step Method :: select input " + field.split(' ')[0])
        await page.locator(customOverridePage.selectInput(field.split(' ')[0])).click() // NEW UI
        console.log("If tests arrive here the issue is not the UI changes")
        console.log("Step Method :: click on enter value input")
        await page.locator(customOverridePage.createRuleValue).click()
        await page.waitForTimeout(1000)
        console.log("Step Method :: fill enter value input")
        await page.locator(customOverridePage.createRuleValue).fill('000')
        await page.waitForTimeout(1000)
        console.log("Step Method :: click on done editing")
        await page.locator(customOverridePage.doneEditing).click()
        if (isLast) {
            console.log("Step Method :: is last condition")
        }
    }

    async addCustomRule (page, rules, conditions) {
        console.log("Step Method :: addCustomRule")
        const fields = ['Zip', 'discountAmount', 'gateway_status', 'totalSKUs', 'gateway_name']
        try {
            await page.locator(customOverridePage.editRules, { timeout: 2000 }).click()
        } catch (err) {
            // err
        }
        console.log("Step Method :: add " + rules + " rules")
        for (let x=0;x<rules;x++) {
            console.log("Step Method :: add rule nº " + x + 1)
            const text = commonMethods.generateRandomText(6)
            console.log("Step Method :: click on add rule")
            await page.locator(customOverridePage.addRule).click()
            await page.waitForTimeout(500)
            console.log("Step Method :: click on rule input")
            await page.locator(customOverridePage.inputRule).click()
            await page.waitForTimeout(500)
            console.log("Step Method :: fill rule input")
            await page.locator(customOverridePage.inputRule).fill(text)
            await page.waitForTimeout(500)
            console.log("Step Method :: click on create rule")
            await page.locator(customOverridePage.create).click()
            console.log("Step Method :: add " + conditions + " conditions")
            for (let y=0;y<conditions;y++) {
                console.log("Step Method :: add condition nº " + y + 1)
                await this.addCustomCondition(page, fields[y], y === 0, y === (conditions - 1))
            }
        }
        
    }

    async deleteCustomRule (page) {
        console.log("Step Method :: deleteCustomRule")
        try {
            await page.locator(customOverridePage.editRules).click()
        } catch (err) {
            // err
        }
        console.log("Step Method :: show conditions")
        await page.locator(customOverridePage.arrows).click()
        console.log("Step Method :: edit conditions")
        await page.locator(customOverridePage.edit).click()
        console.log("Step Method :: count conditions")
        const rulesNumber = await page.locator(customOverridePage.rules).count();
        console.log("Step Method :: there are " + rulesNumber + " conditions")
        if (rulesNumber < 3) {
            console.log("Step Method :: Adding new condition")
            await this.addCustomCondition(page, 'Zip', false)
            await this.publishCustomRule(page)
            await page.locator(customOverridePage.editRules).click()
            return (await this.deleteCustomRule(page))
        }
        console.log("Step Method :: Open option for last condition")
        await page.locator(customOverridePage.optionRule).click()
        await page.locator(customOverridePage.deleteCondition).click()
        await page.waitForTimeout(2000)
        const currentRulesNumber = await page.locator(customOverridePage.rules).count();
        console.log("Step Method :: Check if rule was deleted")
        expect(currentRulesNumber).toBe(rulesNumber - 1)
    }

    async checkCustomRules(page, rules, conditions) {
        console.log("Step Method :: checkCustomRules")
        const rulesNumber = await page.locator(customOverridePage.rulesList).count();
        
        const start = parseInt(rulesNumber, 10) - parseInt(rules, 10)
        console.log("Step Method :: start check")
        for (let x = start; x < start + parseInt(rules, 10); x++) {
            console.log("Step Method :: check " + x)
            const rulesToPass = await page.locator(customOverridePage.getRuleList(x + 1)).textContent()
            console.log("Step Method :: check if " + x + ` has ${conditions} Conditions`)
            await expect(rulesToPass).toContain(`${conditions} Conditions`)
        }
    }

    async modifyCustomRule(page, position) {
        console.log("Step Method :: modifyCustomRule")
        const text = commonMethods.generateRandomText(6)
        console.log("Step Method :: open rule")
        await page.locator(customOverridePage.imgRuleList(position)).click()
        console.log("Step Method :: click on rule name")
        await page.locator(customOverridePage.ruleToEdit(position)).click()
        console.log("Step Method :: click rule input")
        await page.locator(customOverridePage.ruleName).click()
        console.log("Step Method :: change rule name")
        await page.locator(customOverridePage.ruleName).fill(text)
        console.log("Step Method :: edit rule")
        await page.click(re3Page.doneEditing).click()
    }

    async publishCustomRule(page) {
        console.log("Step Method :: publishCustomRule")
        await page.locator(customOverridePage.publish).click()
        console.log("Step Method :: confirm rule publish")
        await page.locator(customOverridePage.publishConfirm).click()
    }

    async publishRule (page, _context) {
        console.log("Step Method :: publishRule")
        await page.locator(re3Page.publishRule).click()
        await page.locator(re3Page.submitPublishRule).click()
        console.log("Step Method :: rule published")
        await page.locator(re3Page.goBack).click()
        console.log("Step Method :: click on default")
        await page.locator(re3Page.makeDefault).click()
        await page.waitForTimeout(1000)
        console.log("Step Method :: click on dialog")
        await page.on('dialog', dialog => dialog.accept())
    }

    async verifyVersionDetails(page, numberOfRules, valuesType) {
        console.log("Step Method :: verifyVersionDetails")
        const rules = await JSON.parse(fs.readFileSync('testData/portal/rulesData.json'))
        const lastRule = await commonMethods.getStorage(page, 'startRule', 0, 'number')
        console.log('Step Method :: open transaction', lastRule)
        await page.waitForTimeout(2000)
        await expect(page.locator(homePage.openTransactionBtn).first()).toBeVisible()
        await page.locator(homePage.openTransactionBtn).first().click()
        console.log("Step Method :: open logs")
        await page.locator(re3Page.openLogs).click()
        await page.waitForTimeout(5000)
        console.log("Step Method :: check rules")
        for (let x = 0; x < lastRule; x++) {
            console.log("Step Method :: check rule " + valuesType + parseInt((x + 1), 10) + ":")
            const valueToTest = valuesType !== 'default' ? rules[x].updateValue : rules[x].value
            var rule
            if(rules[x].field_QE1){
                rule = `${rules[x].field_QE1} is equal to ${valueToTest}`
            }else{
                rule = `${rules[x].transactionField} is equal to ${valueToTest}`
            }
            console.log(rule);
            await page.waitForSelector(re3Page.rulesList, { timeout: 5000 });
            const rulesToCheck = await page.locator(re3Page.rulesList).textContent()
            await expect(rulesToCheck).toContain(rule)
        }
        console.log("Step Method :: check if rules passed")
        await expect(transactionPage.rulesToPass).toContain('Pass')
        await commonMethods.setStorage(page, 'startRule', 0)
    }

    async checkRule (field, typeValues) {
        const rules = await JSON.parse(fs.readFileSync('testData/portal/rulesData.json'))
        const index = rules.findIndex((item) => item.storeField === field)
        
        if (rules[index]?.storeValue) {
            return rules[index]?.storeValue
        }
        if (typeValues !== 'default' && rules[index]?.updateValue) {
            return rules[index].updateValue
        }
        return rules[index].value
    }

    async verifyTransactionStatus_usingAPI(page, context, apiName){
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        let requestURL
        if(apiName = "status_url_or_invoice"){
            requestURL = context.config.postmanUrl+"/status/"+portaldynamicData.nfapi.nfToken+"/"+portaldynamicData.nfapi.order.invoiceNumber
        }else if (apiName = "status_by_url "){
            requestURL = context.config.postmanUrl+"/status_by_url/"+portaldynamicData.nfapi.nfToken+"/"+portaldynamicData.transactionNumber   
        }else if (apiName = "status_by_invoice "){
            requestURL = context.config.postmanUrl+"/status_by_invoice/"+portaldynamicData.nfapi.nfToken+"/"+portaldynamicData.nfapi.order.invoiceNumber  
        }
        let response = await page.request.get(requestURL, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
            }
        });
        expect(response.status()).toBe(200);
        let responseBody = await response.json();
        expect(responseBody.id).toEqual(portaldynamicData.transactionNumber)
        expect(responseBody.decision).toEqual(portaldynamicData.decision)
        await page.waitForTimeout(5000)
    }

    async validateIPAddress_DataResult(page, context, status){
        await page.locator(transactionPage.ip_data).click()
        if(status === "true"){
            await expect(page.locator(transactionPage.ip_accuracyRadius)).toBeVisible();
            await expect(page.locator(transactionPage.ip_continentCode)).toBeVisible();
            await expect(page.locator(transactionPage.ip_countryConfidence)).toBeVisible();
            await expect(page.locator(transactionPage.ip_country_geonameId).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_location_localTime).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_timeZone)).toBeVisible();
            await expect(page.locator(transactionPage.ip_city_confidence).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_subdiv_confidence).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_staticIpScore).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_userCount).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_userType).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_asn).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_asOrg).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_connectionType).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_domain).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_isp).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_org).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_ip).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_traits_network).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_countryCode)).toBeVisible();
            await expect(page.locator(transactionPage.ip_matchesBillingCountry)).toBeVisible();
            await expect(page.locator(transactionPage.ip_deviceConfidence)).toBeVisible();
            await expect(page.locator(transactionPage.ip_deviceId)).toBeVisible();
            await expect(page.locator(transactionPage.ip_distance)).toBeVisible();
            await expect(page.locator(transactionPage.ip_highRiskCountry)).toBeVisible();
            await expect(page.locator(transactionPage.ip_city).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_cityConfidence)).toBeVisible();
            await expect(page.locator(transactionPage.ip_country).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_domain)).toBeVisible();
            await expect(page.locator(transactionPage.ip_isp)).toBeVisible();
            await expect(page.locator(transactionPage.ip_latitude)).toBeVisible();
            await expect(page.locator(transactionPage.ip_longitude)).toBeVisible();
            await expect(page.locator(transactionPage.ip_netSpeedCell)).toBeVisible();
            await expect(page.locator(transactionPage.ip_org)).toBeVisible();
            await expect(page.locator(transactionPage.ip_zipCode)).toBeVisible();
            await expect(page.locator(transactionPage.ip_zipConfidence)).toBeVisible();
            await expect(page.locator(transactionPage.ip_region).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_regionConfidence)).toBeVisible();
            await expect(page.locator(transactionPage.ip_regionName)).toBeVisible();
            await expect(page.locator(transactionPage.ip_asnum)).toBeVisible();
            await expect(page.locator(transactionPage.ip_score).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_riskReasonCodes)).toBeVisible();
            await expect(page.locator(transactionPage.ip_riskReasonDetails)).toBeVisible();
            await expect(page.locator(transactionPage.risk_reason_ip_email_velocity)).toBeVisible();
            await expect(page.locator(transactionPage.billing_distanceToIp).first()).toBeVisible();
            await expect(page.locator(transactionPage.billing_isInIpCountry).first()).toBeVisible();
            await expect(page.locator(transactionPage.device_confidence).first()).toBeVisible();
            await expect(page.locator(transactionPage.device_id).first()).toBeVisible();
            await expect(page.locator(transactionPage.device_lastSeen).first()).toBeVisible();
            await expect(page.locator(transactionPage.device_localTime).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_risk).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_riskReasons).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_country_isHighRisk).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_country_confidence).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_country_iso).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_location_accuracy).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_location_lat).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_location_long).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_location_timezone).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_city_geonameId).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_continentCode2).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_continent_geonameId).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_postal_confidence).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_postal_code).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_registered_iso).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_registered_geonameId).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_subdiv_iso).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_subdiv_geonameId).first()).toBeVisible();
            await expect(page.locator(transactionPage.shipping_isInIpCountry).first()).toBeVisible();
            await expect(page.locator(transactionPage.ip_userType)).toBeVisible();
            await expect(page.locator(transactionPage.shipping_distanceToIp).first()).toBeVisible();
            await expect(page.locator(transactionPage.result_id).nth(18)).toBeVisible();
        }else{
            await expect(page.locator(transactionPage.result_id).nth(5)).toBeVisible();
        }
            await expect(page.locator(transactionPage.ip_binCountry)).toBeVisible();
            await expect(page.locator(transactionPage.ip_binMatch)).toBeVisible();
            await expect(page.locator(transactionPage.ip_binName)).toBeVisible();
            await expect(page.locator(transactionPage.ip_binPhone)).toBeVisible();
            
            
            await expect(page.locator(transactionPage.ip_freeMail)).toBeVisible();
            await expect(page.locator(transactionPage.ip_maxmindId)).toBeVisible();
            await expect(page.locator(transactionPage.ip_minfraudVersion)).toBeVisible();
            await expect(page.locator(transactionPage.ip_prepaidOrGiftCard)).toBeVisible();
            await expect(page.locator(transactionPage.ip_queriesRemaining)).toBeVisible();
            await expect(page.locator(transactionPage.ip_riskScore)).toBeVisible();
            
            await expect(page.locator(transactionPage.ip_serviceLevel)).toBeVisible();
            await expect(page.locator(transactionPage.ip_shipCityPostalMatch)).toBeVisible();
            await expect(page.locator(transactionPage.ip_riskyShipAddress)).toBeVisible();
            
            
            await expect(page.locator(transactionPage.ip_warningCodes)).toBeVisible();
            await expect(page.locator(transactionPage.ip_warningDetails)).toBeVisible();
            
            // await expect(page.locator(transactionPage.risk_reason_ip_activity)).toBeVisible();
           
            await expect(page.locator(transactionPage.risk_reason_billShipName)).toBeVisible();
            await expect(page.locator(transactionPage.billing_latitude).first()).toBeVisible();
            await expect(page.locator(transactionPage.billing_longitude).first()).toBeVisible();

            await expect(page.locator(transactionPage.cc_issuerName).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_issuerPhone).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_brand).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_country).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_isBusiness).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_issuedInBillingCountry).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_isPrepaid).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_isVirtual).first()).toBeVisible();
            await expect(page.locator(transactionPage.cc_type).first()).toBeVisible();

            await expect(page.locator(transactionPage.email_domain_firstSeen).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_domain_classification).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_domain_visit_status).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_domain_visit_lastVisited).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_domain_visit_redirect).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_firstSeen).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_isDisposable).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_isFree).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_isHighRisk).first()).toBeVisible();
            await expect(page.locator(transactionPage.email_daysSinceSeen).first()).toBeVisible();

            
            await expect(page.locator(transactionPage.shipping_isHighRisk).first()).toBeVisible();
            await expect(page.locator(transactionPage.shipping_isPostalInCity).first()).toBeVisible();
            await expect(page.locator(transactionPage.shipping_latitude).first()).toBeVisible();
            await expect(page.locator(transactionPage.shipping_longitude).first()).toBeVisible();
            
            await expect(page.locator(transactionPage.shipping_distanceToBilling).first()).toBeVisible();
            
            
            await expect(page.locator(transactionPage.result_riskScore).first()).toBeVisible();
            await expect(page.locator(transactionPage.result_fundsRemaining).first()).toBeVisible();
            await expect(page.locator(transactionPage.result_queriesRemaining).first()).toBeVisible();
            await expect(page.locator(transactionPage.warnings_code).first()).toBeVisible();
            await expect(page.locator(transactionPage.warnings_warning).first()).toBeVisible();
            await expect(page.locator(transactionPage.warnings_inputPointer).first()).toBeVisible();
    }

    async validateDeviceCheck_DataResult(page, context, status){
        const portaldynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        await page.locator(transactionPage.devicecheck_data).click()
        await page.waitForTimeout(2000)
        if(status === "true"){
            if(portaldynamicData.finalValue === "multiKey_valid"){
                expect(await page.locator(transactionPage.device_cookieValue).first()).toContainText(portaldynamicData.nfapi.device.cookie);
                expect(await page.locator(transactionPage.devices_found_browser_languageValue).first()).toContainText(portaldynamicData.nfapi.device.browserLanguage);
                expect(await page.locator(transactionPage.devices_found_rawValue).first()).toContainText(portaldynamicData.nfapi.device.userAgent);
            }else if(portaldynamicData.finalValue !== "userAgent_valid"){
                await expect(page.locator(transactionPage.device_cookie).first()).toBeVisible();
            }
            await expect(page.locator(transactionPage.devices_found_browser).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_browser_version).first()).toBeVisible();
            // await expect(page.locator(transactionPage.devices_found_browser_language).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_device).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_device_version).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_os).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_os_version).first()).toBeVisible();
            await expect(page.locator(transactionPage.devices_found_raw).first()).toBeVisible();
        }else{
            await expect(page.locator(transactionPage.device_reason).first()).toBeVisible();
        }
        await expect(page.locator(transactionPage.device_code).first()).toBeVisible();
        await expect(page.locator(transactionPage.device_check).nth(1)).toBeVisible();
  
    }

    async validateFAC_DataResult(page, context, status){
        await page.locator(transactionPage.fac_data).click()
        await page.waitForTimeout(2000)
        if(status==="true"){
            await expect(page.locator(transactionPage.acquirerId).first()).toBeVisible();
            await expect(page.locator(transactionPage.CreditCardTransactionResults_ReasonCode).first()).toBeVisible();
            await expect(page.locator(transactionPage.CreditCardTransactionResults_ReasonCodeDescription).first()).toBeVisible();
            await expect(page.locator(transactionPage.CreditCardTransactionResults_ResponseCode).first()).toBeVisible();
            await expect(page.locator(transactionPage.MerchantId).first()).toBeVisible();
            await expect(page.locator(transactionPage.OrderNumber).first()).toBeVisible();
        }else{
            await expect(page.locator(transactionPage.avs_result).first()).toBeVisible();
            await expect(page.locator(transactionPage.cvv_result).first()).toBeVisible();
        }

    }
}

module.exports = new portalMethods()