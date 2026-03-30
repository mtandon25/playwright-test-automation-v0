module.exports = {
    //magento store admin page
    userNameInput: 'input[id="username"]',
    passwordInput: 'input[type="password"]',
    signInBtn: '//*[contains(text(),"Sign in")]',
    popCloseBtn: '(//button[@class="action-close"])[1]',

    //page title h1
    pageTitle_DashBoard: '//h1[@class="page-title"][contains(text(),"Dashboard")]',
    pageTitle_Orders: '//h1[@class="page-title"][contains(text(),"Orders")]',

    //side tabs
    salesTabBtn: 'li[data-ui-id="menu-magento-sales-sales"]',
    salesOrdersBtn: 'li[data-ui-id="menu-magento-sales-sales-order"]',
    searchOrdersTab: '(//input[@class="admin__control-text data-grid-search-control"])[1]',
    orderSearchBtn: '(//button[@class="action-submit"])[2]',

    //View Order
    orderStatusViewBtn: '(//table//a[contains(text(),"View")])[1]',

    //CreditMemo
    creditMemoBtn: 'button[id="order_creditmemo"]',
    refundNoFraudBtn: 'button[title="Refund NoFraud"]',
    successMsgTransaction: '//div[contains(text(),"transaction successfully marked as canceled")]',
    successMsgCreditMemo: '//div[contains(text(),"You created the credit memo.")]',
    creditMemoOrderStatus: 'span[id="order_status"]',

    //partial refund
    itemsToRefundQty_1st: '(//input[@class="input-text admin__control-text qty-input"])[1]',
    itemsToRefundQty_2nd: '(//input[@class="input-text admin__control-text qty-input"])[2]',

    itemsToReturnStock_1st: '(//input[@class="admin__control-checkbox"])[1]',
    itemsToReturnStock_2nd: '(//input[@class="admin__control-checkbox"])[2]',

    updateRefundQtyBtn: 'button[title="Update Qty\'s"]',

    //AutoCancel AutoRefund settings No Fraud Connect
    storesTab: 'li[id="menu-magento-backend-stores"]',
    configurationBtn: 'li[data-ui-id="menu-magento-config-system-config"]',
    pageTitle_Configuration: '//h1[@class="page-title"][contains(text(),"Configuration")]',
    config_NoFraudTab: '//div[@class="admin__page-nav-title title _collapsible"]//strong[contains(text(),"NoFraud")]',
    config_SalesTab: '//div[@class="admin__page-nav-title title _collapsible"]//strong[contains(text(),"Sales")]',
    
    connectBtn_NoFraudTab: '//div[@class="config-nav-block admin__page-nav _collapsed _show"]//span[contains(text(),"Connect")]',
    paymentMethodsBtn_SalesTab: '//div[@class="config-nav-block admin__page-nav _collapsed _show"]//span[contains(text(),"Payment Methods")]',
    
    noFraud_ConnectTab: '//div[@class="nofraudconnect-version-section"]//a[contains(text(),"NoFraud Connect (M2)")]',
    generalTab_ConnectTab_closed: '//div[@class="section-config"]//a[@id="nofraud_connect_general-head"]',
    generalTab_ConnectTab_opened: '//div[@class="section-config active"]//a[@id="nofraud_connect_general-head"]',
    
    autoCancel_dropdown: '//select[@id="nofraud_connect_general_auto_cancel"]',
    autoRefund_dropdown: '//select[@id="nofraud_connect_general_refund_online"]',
    autoCapture_dropdown: "//select[@id='nofraud_connect_general_auth_capture']",
    save_config: "//button[@id='save']",
    successMsg_config: '//div[contains(text(),"You saved the configuration.")]',
    additionalPaymentSolution: "//a[@id='payment_us_other_paypal_payment_solutions-head']",
    
    braintreeConfig: "//button[@id='payment_us_braintree_section_braintree-head']",
    braintreePaymentIntentOptions: "//select[@id='payment_us_braintree_section_braintree_braintree_required_payment_action']",

    autnetConfig: "//a[@id='payment_us_authnetcim-head']",
    authnetPaymentIntentOptions: "//select[@id='payment_us_authnetcim_payment_action']"
}