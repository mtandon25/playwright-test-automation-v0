const fs = require("fs");
const {expect} = require("@playwright/test");
const settingsPage = require("../../pageObjects/portal/settingsPage");
const homePage = require("../../pageObjects/portal/homePage");


class portal_CheckoutSettings {

    async updateAutoCancelSettings_StandardMerchant(page, context, requiredStatus) {
        console.log("Step Method :: updateAutoCancelSettings_StandardMerchant")
        const autoCancelSettingsStatus = await page.locator(settingsPage.autoCancelSettingStatus).textContent()
        console.log("==> Auto Cancel settings is default to : " + autoCancelSettingsStatus)
        if (requiredStatus === "Enabled") {
            if (autoCancelSettingsStatus === "Disabled") {
                await page.waitForSelector(settingsPage.autoCancelSettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.autoCancelSettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.autoCancelSetting_EnableBtn)
                await page.locator(settingsPage.autoCancelSetting_EnableBtn).click()
                console.log("==> Auto Cancel settings are Enabled Successfully")
            } else if (autoCancelSettingsStatus === "Enabled") {
                console.log("==> Auto Cancel setting is already Enabled")
            }
        } else if (requiredStatus === "Disabled") {
            if (autoCancelSettingsStatus === "Enabled") {
                await page.waitForSelector(settingsPage.autoCancelSettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.autoCancelSettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.autoCancelSetting_DisableBtn)
                await page.locator(settingsPage.autoCancelSetting_DisableBtn).click()
                console.log("==> Auto Cancel settings are Disabled Successfully")
            } else if (autoCancelSettingsStatus === "Disabled") {
                console.log("==> Auto Cancel setting is already Disabled")
            }
        } else {
            throw new Error(requiredStatus + " Invalid status type........!!!!!!")
        }
        await page.waitForTimeout(2000)
        await expect(page.locator(settingsPage.autoCancelSettingStatus)).toContainText(requiredStatus)
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.AutoCancel = requiredStatus || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async updateAutoRefundSettings_StandardMerchant(page, context, requiredStatus) {
        console.log("Step Method :: updateAutoCancelSettings_StandardMerchant")
        const autoCancelSettingsStatus = await page.locator(settingsPage.autoCancelSettingStatus).textContent()
        console.log("==> Auto Cancel settings is default to : " + autoCancelSettingsStatus)
        if (requiredStatus === "Enabled") {
            if (autoCancelSettingsStatus === "Enabled") {
                const autoRefundSettingStatus = await page.locator(settingsPage.autoRefundSettingStatus).textContent()
                if (autoRefundSettingStatus === "Enabled") {
                    console.log("==> Auto Refund setting is already Enabled")
                } else if (autoRefundSettingStatus === "Disabled") {
                    await page.waitForSelector(settingsPage.autoRefundSettingStatus)
                    await page.waitForTimeout(2000)
                    await page.locator(settingsPage.autoRefundSettingStatus).click()
                    await page.waitForTimeout(2000)
                    await page.waitForSelector(settingsPage.autoRefundSetting_EnableBtn)
                    await page.locator(settingsPage.autoRefundSetting_EnableBtn).click()
                    console.log("==> Auto Refund settings are Enabled Successfully")
                }
                await page.waitForTimeout(2000)
                await expect(page.locator(settingsPage.autoRefundSettingStatus)).toContainText(requiredStatus)
            }
        } else if (requiredStatus === "Disabled") {
            if (autoCancelSettingsStatus === "Enabled") {
                const autoRefundSettingStatus = await page.locator(settingsPage.autoRefundSettingStatus).textContent()
                if (autoRefundSettingStatus === "Disabled") {
                    console.log("==> Auto Refund setting is already Disabled")
                } else if (autoRefundSettingStatus === "Enabled") {
                    await page.waitForSelector(settingsPage.autoRefundSettingStatus)
                    await page.waitForTimeout(2000)
                    await page.locator(settingsPage.autoRefundSettingStatus).click()
                    await page.waitForTimeout(2000)
                    await page.waitForSelector(settingsPage.autoRefundSetting_DisableBtn)
                    await page.locator(settingsPage.autoRefundSetting_DisableBtn).click()
                    console.log("==> Auto Refund settings are Disabled Successfully")
                }
                await page.waitForTimeout(2000)
                await expect(page.locator(settingsPage.autoRefundSettingStatus)).toContainText(requiredStatus)
            }
        } else {
            throw new Error(requiredStatus + " Invalid status type........!!!!!!")
        }
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.AutoRefund = requiredStatus || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async updateAllowCreditCardOnlySettings_BigCommStandard(page, context, requiredStatus) {
        console.log("Step Method :: updateAllowCreditCardOnlySettings_BigCommStandard")
        const allowCreditCardOnlySettingStatus = await page.locator(settingsPage.allowCreditCardOnlySettingStatus).textContent()
        console.log("==> Allow only Credit Card settings is default to : " + allowCreditCardOnlySettingStatus)
        if (requiredStatus === "Enabled") {
            if (allowCreditCardOnlySettingStatus === "Disabled") {
                await page.waitForSelector(settingsPage.allowCreditCardOnlySettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.allowCreditCardOnlySettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.allowCreditCardOnlySetting_EnableBtn)
                await page.locator(settingsPage.allowCreditCardOnlySetting_EnableBtn).click()
                console.log("==> Allow only Credit Card settings are Enabled Successfully")
            } else if (allowCreditCardOnlySettingStatus === "Enabled") {
                console.log("==> Allow only Credit Card setting is already Enabled")
            }
        } else if (requiredStatus === "Disabled") {
            if (allowCreditCardOnlySettingStatus === "Enabled") {
                await page.waitForSelector(settingsPage.allowCreditCardOnlySettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.allowCreditCardOnlySettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.allowCreditCardOnlySetting_DisableBtn)
                await page.locator(settingsPage.allowCreditCardOnlySetting_DisableBtn).click()
                console.log("==> Allow only Credit Card settings are Disabled Successfully")
            } else if (allowCreditCardOnlySettingStatus === "Disabled") {
                console.log("==> Allow only Credit Card setting is already Disabled")
            }
        } else {
            throw new Error(requiredStatus + " Invalid status type........!!!!!!")
        }
        await page.waitForTimeout(2000)
        await expect(page.locator(settingsPage.allowCreditCardOnlySettingStatus)).toContainText(requiredStatus)
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.Allow_only_CreditCard = requiredStatus || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async updateAutoCaptureSettings_StandardMerchant(page, context, requiredStatus) {
        console.log("Step Method :: updateAutoCaptureSettings_StandardMerchant")
        const autoCaptureSettingsStatus = await page.locator(settingsPage.autoCaptureSettingStatus).textContent()
        console.log("==> Auto Capture settings is default to : " + autoCaptureSettingsStatus)
        if (requiredStatus === "Enabled") {
            if (autoCaptureSettingsStatus === "Disabled") {
                await page.waitForSelector(settingsPage.autoCaptureSettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.autoCaptureSettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.autoCaptureSetting_EnableBtn)
                await page.locator(settingsPage.autoCaptureSetting_EnableBtn).click()
                console.log("==> Auto Capture settings are Enabled Successfully")
            } else if (autoCaptureSettingsStatus === "Enabled") {
                console.log("==> Auto Capture setting is already Enabled")
            }
        } else if (requiredStatus === "Disabled") {
            if (autoCaptureSettingsStatus === "Enabled") {
                await page.waitForSelector(settingsPage.autoCaptureSettingStatus)
                await page.waitForTimeout(2000)
                await page.locator(settingsPage.autoCaptureSettingStatus).click()
                await page.waitForTimeout(2000)
                await page.waitForSelector(settingsPage.autoCaptureSetting_DisableBtn)
                await page.locator(settingsPage.autoCaptureSetting_DisableBtn).click()
                console.log("==> Auto Capture settings are Disabled Successfully")
            } else if (autoCaptureSettingsStatus === "Disabled") {
                console.log("==> Auto Capture setting is already Disabled")
            }
        } else {
            throw new Error(requiredStatus + " Invalid status type........!!!!!!")
        }
        await page.waitForTimeout(2000)
        await expect(page.locator(settingsPage.autoCaptureSettingStatus)).toContainText(requiredStatus)
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.AutoCapture = requiredStatus || ""
        console.log("Saved Value "+chkoutdynamicData.AutoCapture)
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async addCheckoutSettingsToDynamicJson(page, context) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const checkout_settings = {
            PhoneNumber: chkoutdynamicData?.checkout_settings?.PhoneNumber || "",
            OrderNotes: chkoutdynamicData?.checkout_settings?.OrderNotes || "",
            HelpfulLinks: chkoutdynamicData?.checkout_settings?.HelpfulLinks || "",
            ManualCapture: chkoutdynamicData?.checkout_settings?.ManualCapture || "",
            TermsAndConditions: chkoutdynamicData?.checkout_settings?.TermsAndConditions || "",
            Klaviyo: chkoutdynamicData?.checkout_settings?.Klaviyo || "",
        }
        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...chkoutdynamicData,
            checkout_settings
        }, null, 2))
    }

    async openCheckoutSettings(page) {
        console.log("Step Method :: openCheckoutSettings")
        await page.locator(settingsPage.checkoutSetting).click()
    }

    async updateAutoCancelSettings(page, context, status) {
        console.log("Step Method :: updateAutoCancelSettings")
        await page.locator(settingsPage.autoCancel_autoRefund_nfCheckout).click()
        const value = await page.locator(settingsPage.autoCancel_nfCheckout).getAttribute('value')
        if (status === 'Enabled') {
            if (value === 'true') {
                console.log('==> Auto Cancel setting is already set to true')
            } else {
                await page.locator(settingsPage.autoCancel_nfCheckout + "//following-sibling::div").click()
                console.log('==> Auto cancel setting is updated to true')
            }
        } else {
            if (value === 'false') {
                console.log('==> Auto Cancel setting is already set to false')
            } else {
                await page.locator(settingsPage.autoCancel_nfCheckout + "//following-sibling::div").click()
                console.log('==> Auto cancel setting is updated to false')
            }
        }
        await page.locator('#checkout_auto_cancel_refund_submit_btn').click()
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.AutoCancel = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async updateAutoRefundSettings(page, context, status) {
        console.log("Step Method :: updateAutoRefundSettings")
        await page.locator(settingsPage.autoCancel_autoRefund_nfCheckout).click()
        const value = await page.locator(settingsPage.autoRefund_nfCheckout).getAttribute('value')
        if (status === 'Enabled') {
            if (value === 'true') {
                console.log('==> Auto Refund setting is already set to true')
            } else {
                await page.locator(settingsPage.autoRefund_nfCheckout + "//following-sibling::div").click()
                console.log('==> Auto Refund setting is updated to true')
            }
        } else {
            if (value === 'false') {
                console.log('==> Auto Refund setting is already set to false')
            } else {
                await page.locator(settingsPage.autoRefund_nfCheckout + "//following-sibling::div").click()
                console.log('==> Auto Refund setting is updated to false')
            }
        }
        await page.locator('#checkout_auto_cancel_refund_submit_btn').click()
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.AutoRefund = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
    }

    async updateContactPhoneSetting(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.PhoneNumber = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        const value = await page.locator("[data-target='#checkout-settings-require-phone-number-modal'] strong").textContent()

        if (status === "Enabled") {
            if (value !== "Required") {
                await page.locator(settingsPage.requiredPhoneNumber).click()
                await page.waitForSelector('#settings_contactPhone_form .btn.active')
                await page.locator('#settings_contactPhone_form .btn.active').nth(0).click()
                await page.locator('#settings_contactPhone_form .btn.active').nth(1).click()
                await page.locator('#checkout_phone_number').nth(0).click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Required Phone Number field is active')
            } else {
                console.log('Required Phone Number field is already active')
            }
        } else {
            if (value !== "Disabled") {
                await page.locator(settingsPage.requiredPhoneNumber).click()
                await page.locator('#settings_contactPhone_form .btn.active').nth(0).click()
                await page.locator('#checkout_phone_number').nth(0).click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Required Phone Number field is inactive')
            } else {
                console.log('Required Phone Number field is already inactive')
            }
        }
    }

    async updateHelpfulLinksSetting(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.HelpfulLinks = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        if (status === "Enabled") {
            await page.locator("[data-target='#checkout-settings-helpful-links-modal']").click()
            await page.locator("#settings_helpfulLinks_privacyPolicy").fill("https://www.google.com")
            await page.locator("#settings_helpfulLinks_returnPolicy").fill("https://www.google.com")
            await page.locator("#settings_helpfulLinks_terms").fill("https://www.google.com")
            await page.locator("[placeholder='Name']").fill("Google")
            await page.locator('[id*="settings_helpfulLinks_customLinks"][placeholder="https://"]').fill("https://www.google.com")
            await page.locator("//input[@id='checkout_helpful_links_submit_btn']").click()
            console.log("Helpful links are added")
        } else {
            await page.locator("[data-target='#checkout-settings-helpful-links-modal']").click()
            await page.locator("#settings_helpfulLinks_privacyPolicy").fill("")
            await page.locator("#settings_helpfulLinks_returnPolicy").fill("")
            await page.locator("#settings_helpfulLinks_terms").fill("")
            await page.locator("[placeholder='Name']").fill("")
            await page.locator('[id*="settings_helpfulLinks_customLinks"][placeholder="https://"]').fill("")
            await page.locator("//input[@id='checkout_helpful_links_submit_btn']").click()
            console.log("Helpful links are removed")
        }

        await expect(page.locator(".nofraud-alert-success")).toBeVisible()
    }

    async updateManualCapture(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.ManualCapture = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        const value = await page.locator("[data-target='#checkout-manual-capture-modal'] strong").textContent()

        if (status === "Enabled") {
            if (value !== status) {
                await page.locator("[data-target='#checkout-manual-capture-modal']").click()
                await page.locator('#settings_manualCapture_form .btn.active').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Manual Capture is active')
            } else {
                console.log('Manual Capture is already active')
            }
        } else {
            if (value !== status) {
                await page.locator("[data-target='#checkout-manual-capture-modal']").click()
                await page.locator('#settings_manualCapture_form .btn.active').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Manual Capture is inactive')
            } else {
                console.log('Manual Capture is already inactive')
            }
        }
    }

    async updateTermsConditionsSettings(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.TermsAndConditions = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        const value = await page.locator("[data-target='#checkout-terms-conditions-settings-modal'] strong").textContent()

        if (status === "Enabled") {
            if (value !== status) {
                await page.locator("[data-target='#checkout-terms-conditions-settings-modal']").click()
                await page.locator('#checkout-terms-conditions-settings-modal .btn.active').click()
                await page.locator('#checkout-terms-conditions-settings-modal #terms_and_condition_submit_btn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('TC setting is active')
            } else {
                console.log('TC setting is already active')
            }
        } else {
            if (value !== status) {
                await page.locator("[data-target='#checkout-terms-conditions-settings-modal']").click()
                await page.locator('#checkout-terms-conditions-settings-modal .btn.active').click()
                await page.locator('#checkout-terms-conditions-settings-modal #terms_and_condition_submit_btn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('TC setting is inactive')
            } else {
                console.log('TC setting is already inactive')
            }
        }
    }

    async updateOrderNotes(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.OrderNotes = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        await page.locator("[data-target='#checkout-settings-personalize-checkout-modal']").click()
        await page.locator("#order_notes_tab").click()
        const value = await page.locator("#orderNotes_isEnabled").isChecked()
        if (status === "Enabled") {
            if (!value) {
                await page.locator("#orderNotes_isEnabled").check()
                await page.locator('#personalizeCheckoutSubmitBtn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Order Notes setting is active')
            } else {
                await page.locator('#personalizeCheckoutSubmitBtn').click()
                console.log('Order Notes setting is already active')
            }
        } else if (status === "Disabled") {
            if (value) {
                await page.locator("#orderNotes_isEnabled").uncheck()
                await page.locator('#personalizeCheckoutSubmitBtn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Order Notes setting is inactive')
            } else {
                await page.locator('#personalizeCheckoutSubmitBtn').click()
                console.log('Order Notes setting is already inactive')
            }
        }
    }

    async updateKlaviyoSetting(page, context, status) {
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.checkout_settings.Klaviyo = status || ""
        fs.writeFileSync(context.dynamicJson, JSON.stringify({...chkoutdynamicData}, null, 2))
        const value = await page.locator("[data-target='#checkout-settings-newsletter-subscription-modal'] strong").textContent()

        if (status === "Enabled") {
            if (value !== status) {
                await page.locator("[data-target='#checkout-settings-newsletter-subscription-modal']").click()
                await page.locator('#newsletter_subscription_form .btn.active').nth(0).click()
                await page.locator('#newsletter_subscription_form .btn.active').nth(1).click()
                await page.locator('#checkout_terms_and_condition_submit_btn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Klaviyo setting is active')
            } else {
                console.log('Klaviyo setting is already active')
            }
        } else {
            if (value !== status) {
                await page.locator("[data-target='#checkout-settings-newsletter-subscription-modal']").click()
                await page.locator('#newsletter_subscription_form .btn.active').nth(0).click()
                await page.locator('#newsletter_subscription_form .btn.active').nth(1).click()
                await page.locator('#checkout_terms_and_condition_submit_btn').click()
                await expect(page.locator(".nofraud-alert-success")).toBeVisible()
                console.log('Klaviyo setting is inactive')
            } else {
                console.log('Klaviyo setting is already inactive')
            }
        }
    }

    async navigate_to_CheckoutIntegrationPage(page, context) {
        console.log("Step Method :: navigate_to_CheckoutIntegrationPage")
        await page.goto(context.config.merchantIntegrationUrl)
    }

    async selectIntegration_InAdvancedSettings(page, context) {
        console.log("Step Method :: selectIntegration_InAdvancedSettings")
        await page.locator(settingsPage.selectIntegration).selectOption({label: context.config.Integration})
    }

}

module.exports = new portal_CheckoutSettings()