module.exports = {

    // navSettings: '#nav-settings',
    advancedSetting: '.settings-box:has-text("Advanced")',
    generalSettings: '.settings-box:has-text("General")',
    reviewSettings:'.settings-box:has-text("Review")',
    notificationSettings:'.settings-box:has-text("Notifications")',
    //Merchant portal Advanced settings integrations page for nf checkout
    checkoutSetting: 'a[href="/settings/checkout"]',
    selectIntegration: '#integration_settings',
    selectCheckoutIntegration: '#select_checkout_integration',
    // liveMode: '.settings-box:has-text("Live Mode")',
    // enableLive: "//div[@id='live-mode-modal']//strong[contains(text(),'Disabled')]",
    autoCancel_autoRefund_nfCheckout: "[data-target='#checkout-settings-auto-cancel-refund-modal']",
    autoCancel_nfCheckout: "//input[@id='hidden_platform_settings_shouldAutoCancel']",
    autoRefund_nfCheckout: "//input[@id='hidden_platform_settings_shouldAutoRefund']",
    // checkoutSettings: '//span[contains(text(),"Checkout")]',
    // checkoutIntegration: 'select[name="select_checkout_integration"]',
    requiredPhoneNumber: "[data-target='#checkout-settings-require-phone-number-modal']",


    //Merchant portal Advanced settings integrations page for standard stores
    // autoCancelSettingsWindow: '//div[@class="settings-box "]/p[contains(text(),"Auto-Cancel")]',
    autoCancelSettingStatus: '//span[contains(@id,"auto-cancel-status")]/span[contains(@class,"label")]',
    autoCancelSetting_EnableBtn: '//input[contains(@id,"auto-cancel-toggle")]//following-sibling::div//strong[contains(text(),"Disabled")]',
    autoCancelSetting_DisableBtn: '//input[contains(@id,"auto-cancel-toggle")]//following-sibling::div//strong[contains(text(),"Enabled")]',

    autoRefundSettingStatus: '//span[contains(@id,"auto-refund-status")]/span[contains(@class,"label")]',
    autoRefundSetting_EnableBtn: '//input[contains(@id,"auto-refund-toggle")]//following-sibling::div//strong[contains(text(),"Disabled")]',
    autoRefundSetting_DisableBtn: '//input[contains(@id,"auto-refund-toggle")]//following-sibling::div//strong[contains(text(),"Enabled")]',

    autoCaptureSettingStatus: '//span[contains(@id,"bigcom-auth-capture-status")]/span[contains(@class,"label")]',
    autoCaptureSetting_EnableBtn: '//input[contains(@id,"bigcom-auth-capture-toggle")]//following-sibling::div//strong[contains(text(),"Disabled")]',
    autoCaptureSetting_DisableBtn: '//input[contains(@id,"bigcom-auth-capture-toggle")]//following-sibling::div//strong[contains(text(),"Enabled")]',

    allowCreditCardOnlySettingStatus: '//span[@id="bigcom-allow-cc-only-status"]/span[contains(@class,"label")]',
    allowCreditCardOnlySetting_EnableBtn: '//input[@id="bigcom-allow-cc-only-toggle"]//following-sibling::div//strong[contains(text(),"Disabled")]',
    allowCreditCardOnlySetting_DisableBtn: '//input[@id="bigcom-allow-cc-only-toggle"]//following-sibling::div//strong[contains(text(),"Enabled")]',

    integrationStatus: "#live-mode-status",
    liveModeSettings: "[data-target='#live-mode-modal']",
    liveModeToggle: '[id="live-mode-modal"] [class="btn btn-danger active toggle-off"]',


}