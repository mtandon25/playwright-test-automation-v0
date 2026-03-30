module.exports = {
    RuleEngine: "//a[contains(text(),'Rule Engine 3')]",
    searchCustomer: "//input[@id='transaction_search']",
    openCustomer: "//a[@class='transaction_open_link']",
    integration: "//span[contains(text(), 'Integration')]",
    adminView: (integration) => `//p[contains(text(),"${integration}")]/ancestor::tr/td/a[@class='edit-integration-link btn statement-link cancel-button']`,
    selectRuleGroup: "//select[@id='integration_rule_group']",
    selectRule: "//select[@id='integration_rule_group_version']",
    saveIntegration: "//input[@class='btn btn-blue btn-primary account-button']",
    customOverride: "//a[@id='nav-custom-overrides']",
    viewAdvancedRules: "//a[contains(text(), 'View/Edit Advanced Rules')]",
}