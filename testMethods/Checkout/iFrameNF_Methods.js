const {expect} = require('@playwright/test');
const checkoutPage = require('../../pageObjects/nf_Checkout/checkoutNF_Page')


class IFrameNF_Methods {

    async emailField(page, state, data) {

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Empty") {

            /* Verify the empty email filed */
            await iframeNF.waitForSelector(checkoutPage.email)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email)).toBeEmpty()
            await iframeNF.waitForSelector(checkoutPage.nextBtn)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nextBtn)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nextBtn)).toBeDisabled()

        } else if (state === "Enter") {

            await iframeNF.waitForSelector(checkoutPage.email)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email)).toBeVisible()

            /* Fill the required email */
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email).fill(data)
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nextBtn).click()

            /* Verify the newly filled email */
            await iframeNF.waitForSelector(checkoutPage.filledEmail_iframe)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmail_iframe)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmailTitle_iframe)).toHaveText("E-mail: ")
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmail_iframe)).toHaveText(data)

        } else if (state === "Filled") {

            /* Verify the already filled email */
            await iframeNF.waitForSelector(checkoutPage.filledEmail_iframe)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmail_iframe)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmailTitle_iframe)).toHaveText("E-mail: ")
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.filledEmail_iframe)).toHaveText(data)
            await iframeNF.waitForSelector(checkoutPage.emailEdit)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeVisible()

        } else if (state === "LoggedIn") {

            /* Verify the loggedIn email */
            await iframeNF.waitForSelector(checkoutPage.emailAddressLoggedIn)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailAddressLoggedIn)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailAddressLoggedIn)).toHaveValue((data))

        } else if (state === "InvalidError") {

            /* Verify the Invalid email error */
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.email).fill(data)
            await page.waitForTimeout(1000) /* wait to verify next button present on the NF Checkout Iframe */
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.nextBtn).click();
            await page.waitForTimeout(1000) /* wait to verify error present on the NF Checkout Iframe */
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.error)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.error)).toContainText("Invalid Email address")

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }

    }

    async nameField(page, state, data) {

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Empty") {

            /* Verify the empty Name field */
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEmpty()

        } else if (state === "Enter") {

            /* fill Name field */
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName).fill(data);
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toHaveValue(data)
            await iframeNF.waitForSelector(checkoutPage.emailEdit)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeVisible()

        } else if (state === "Filled") {

            /* Verify the filled Name field */
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            const shippingName = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)
            const nameValue = await shippingName.getAttribute('value')
            expect(nameValue).toContain(data)
            await iframeNF.waitForSelector(checkoutPage.emailEdit)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.emailEdit)).toBeVisible()

        } else if (state === "LoggedIn") {

            /* Verify the loggedIn Name field */
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            const shippingName = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)
            const nameValue = await shippingName.getAttribute('value')
            expect(nameValue).toContain(data)

        } else if (state === "InvalidError") {

            /* Verify the error Name field */
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName).fill(data)
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress).click();
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toHaveClass('is-value has-error')
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.error)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.error)).toContainText("Please fill in First AND Last Name")

        } else if (state === "Inactive") {

            /* Verify the Inactive Name field */
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEmpty()

        } else if (state === "LoggedInEnter") {

            /* fill Name field */
            await iframeNF.waitForSelector(checkoutPage.shippingName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toBeVisible()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName).fill(data);
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingName)).toHaveValue(data)

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }

    }

    async shippingAddressField(page, state, data) {

        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Active") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()

        } else if (state === "Inactive") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEmpty()

        } else if (state === "Empty") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEmpty()

        } else if (state === "Filled" || state === "LoggedIn") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()
            await iframeNF.waitForSelector(checkoutPage.shippingAddressValue)
            const shippingAddress = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressValue)
            const addressValue = await shippingAddress.getAttribute('value')
            // expect(addressValue).toContain(data)update

        } else if (state === "FilledFormat") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()
            await iframeNF.waitForSelector(checkoutPage.shippingAddressValue)
            const shippingAddress = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressValue)
            const addressValue = await shippingAddress.getAttribute('value')
            expect(addressValue).toEqual(data)

        } else if (state === "InvalidError") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddressError)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressError)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressError)).toContainText("Please enter a valid Address")
            await iframeNF.waitForSelector(checkoutPage.shippingAddressComplete)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressComplete)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressComplete)).toBeEnabled()

        } else if (state === "NotIncluded") {

            await iframeNF.waitForSelector(checkoutPage.shippingAddress)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddress)).toBeVisible()
            await iframeNF.waitForSelector(checkoutPage.shippingAddressValue)
            const shippingAddress = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingAddressValue)
            const addressValue = await shippingAddress.getAttribute('value')
            expect(addressValue).not.toContain(data)

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }

    }

    async verify_shippingAddressInfo(page, state, data){
        if (state === "Filled") {
            await this.shippingAddressField(page, "Filled", data.Address)
            await this.shippingAddressField(page, "Filled", data.City)
            await this.shippingAddressField(page, "Filled", data.Zip)
            await this.shippingAddressField(page, "NotIncluded", data.Apt)
            // await this.apt_Field(page, "Filled", data.Apt)
            // await this.company_Field(page, "Filled", data.Company)

            try {
                await this.shippingAddressField(page, "Filled", data.StateCode)
            } catch (error) {
                await this.shippingAddressField(page, "Filled", data.State)
            }

            try {
                await this.shippingAddressField(page, "Filled", data.CountryCode)
            } catch (error) {
                try {
                    await this.shippingAddressField(page, "Filled", data.CountryCode === 'US' ? 'USA' : data.CountryCode)
                } catch (error) {
                    await this.shippingAddressField(page, "Filled", data.Country)
                }
            }
        }
    }

    async apt_Field(page, state, data) {
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Filled") {
            await iframeNF.waitForSelector(checkoutPage.aptUnit)
            try {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit)).toHaveValue(data)
            } catch (error) {
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit)).toHaveValue("#" + data)
            }

        } else if (state === "Empty") {
            await iframeNF.waitForSelector(checkoutPage.aptUnit)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit)).toBeEmpty()

        } else if (state === "Enter") {
            try{
                await iframeNF.waitForSelector(checkoutPage.aptCompanyField_expandButton)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeVisible()
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeEnabled()
                await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton).click()
            } catch (error) {
                await iframeNF.waitForSelector(checkoutPage.aptCompany_inputFields)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompany_inputFields)).toBeVisible()
            }
            try{
                await iframeNF.waitForSelector(checkoutPage.aptUnit)
            }catch (error){
                await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton).click()
            }
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit)).toBeEmpty()
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit).fill(data);
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptUnit)).toHaveValue(data)

        }  else if (state === "Inactive") {
            await iframeNF.waitForSelector(checkoutPage.aptCompanyField_expandButton)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeVisible()

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }
    }

    async company_Field(page, state, data) {
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Filled") {
            await iframeNF.waitForSelector(checkoutPage.companyName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName)).toHaveValue(data)

        } else if (state === "Empty") {
            await iframeNF.waitForSelector(checkoutPage.companyName)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName)).toBeEmpty()

        } else if (state === "Enter") {

            try{
                await iframeNF.waitForSelector(checkoutPage.aptCompanyField_expandButton)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeVisible()
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeEnabled()
                await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton).click()
            } catch (error) {
                await iframeNF.waitForSelector(checkoutPage.aptCompany_inputFields)
                await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompany_inputFields)).toBeVisible()
            }
            await iframeNF.waitForSelector(checkoutPage.companyName)
            await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName).fill(data);
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.companyName)).toHaveValue(data)

        }  else if (state === "Inactive") {
            await iframeNF.waitForSelector(checkoutPage.aptCompanyField_expandButton)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.aptCompanyField_expandButton)).toBeVisible()

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }
    }

    async selectShippingMethod(page, state) {

        let selectedShippingMethod
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()

        if (state === "Active") {

            let shippingPresented = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.freeShipping).textContent()
            let noOfShippingMethods = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethod).count();

            if (noOfShippingMethods === 1) {
                if (shippingPresented === 'Free shipping') {
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectedFreeShippingLabel)).toHaveClass("item selected")
                    await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectedFreeShippingLabel).click()
                    selectedShippingMethod = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodName).textContent();
                    console.log('Free shipping method is selected')
                } else {
                    await iframeNF.waitForSelector(checkoutPage.shippingMethod)
                    await expect(iframeNF.locator(checkoutPage.shippingMethod).nth(0)).toBeVisible
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingLabel).nth(0)).toHaveClass("item selected")
                    await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingLabel).nth(0).click()
                    selectedShippingMethod = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodName).nth(0).textContent()
                    console.log('Only one shipping method is presented & selected')
                }
            } else {
                await iframeNF.waitForSelector(checkoutPage.shippingMethod)
                let shippingMethod = await iframeNF.locator(checkoutPage.shippingMethod)
                console.log('2 shipping methods are presented & Selecting low cost shipping')
                if (parseInt((await shippingMethod.nth(0).textContent()).replace('$', '').replace("Free", "0")) <= parseInt((await shippingMethod.nth(1).textContent()).replace('$', ''))) {
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingLabel).nth(0)).toHaveClass("item selected")
                    await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingLabel).nth(0).click()
                    selectedShippingMethod = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodName).nth(0).textContent()
                    console.log('First shipping method is selected')

                } else {
                    await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingLabel).nth(1)).toHaveClass("item selected")
                    await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodName).nth(1).click()
                    selectedShippingMethod = await page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodName).nth(1).textContent()
                    console.log('Second shipping method is selected')
                }
            }
            return selectedShippingMethod

        } else if (state === 'Inactive') {

            await iframeNF.waitForSelector(checkoutPage.shippingMethodInactive)
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodInactive)).toHaveText("Please fill in your Shipping Address for available Shipping Methods")
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.shippingMethodInactive)).toBeVisible()

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }
    }

    async paymentMethod(page, state) {
        const iframeElementHandle = await page.waitForSelector(checkoutPage.iFrame)
        const iframeNF = await iframeElementHandle.contentFrame()
        await iframeNF.waitForSelector(checkoutPage.selectPaymentMethod)
        if (state === 'Active') {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaymentMethod)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaymentMethod)).toBeEnabled()
        } else if (state === 'Inactive') {
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaymentMethod)).toBeHidden()
            await expect(page.frameLocator(checkoutPage.iFrame).locator(checkoutPage.selectPaymentMethod)).toBeDisabled()
        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }
    }

    async ccDetails(page, state, data) {

        if (state === "Active") {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEnabled()
            if (data!=="logged_in_user"){
                await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeVisible()
                await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeVisible()
                await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeVisible()
            }

        } else if (state === 'Empty') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeVisible()

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEmpty()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEmpty()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEmpty()

        } else if (state === 'Filled') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeVisible()

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toHaveValue(data.CCNumber)
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toHaveValue(data.CCDate)
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toHaveValue(data.CVV)

        } else if (state === 'AutoFilled') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEnabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.autoFilledCC)).toContainText((data.CCNumber).slice(-4))

        } else if (state === 'Invalid CC') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toContainText("Invalid Credit Card Number")

        } else if (state === 'Invalid Date') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toContainText("Invalid Exp. Date")

        } else if (state === 'Invalid CVV') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumError)).toContainText("Invalid CVV")

        } else if (state === 'Inactive') {

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeDisabled()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeDisabled()

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeVisible()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeVisible()

            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccNumber)).toBeEmpty()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.ccDate)).toBeEmpty()
            await expect(page.frameLocator(checkoutPage.iFrame).frameLocator(checkoutPage.ccIframe).locator(checkoutPage.cvv)).toBeEmpty()

        } else {
            throw new Error(" Invalid state type........!!!!!!")
        }
    }

}

module.exports = new IFrameNF_Methods();