module.exports = {

    //Woo Commerce store admin page
    userNameInput: 'input[id="user_login"]',
    passwordInput: 'input[id="user_pass"]',
    signInBtn: 'input[id="wp-submit"]',
    myAccountDetails: 'li[id="wp-admin-bar-my-account"]',
    logoutBtn_woocommAdmin: '[id="wp-admin-bar-logout"]',

    //side tabs
    woocommTab: '//div[@class="wp-menu-name"][contains(text(),"WooCommerce")]',
    ordersTabBtn: '(//ul[@class="wp-submenu wp-submenu-wrap"]//a[contains(text(),"Orders")])[1]',
    ordersTabBtn2: '(//ul[@class="wp-submenu wp-submenu-wrap"]//a[contains(text(),"Orders")])[2]',
    searchOrdersTab: "//input[@id='orders-search-input-search-input']",
    searchOrdersTab_prod: "//input[@id='post-search-input']",
    orderSearchBtn: 'input[id="search-submit"]',

    //settings
    settingsTabBtn: '(//a[contains(@href,"admin.php?page=wc-settings")][contains(text(),"Settings")])[2]',
    settingsTabBtn_prod: '(//a[contains(@href,"admin.php?page=wc-settings")][contains(text(),"Settings")])[1]',
    nfSettingsTabBtn: '//a[contains(@href,"wc-settings")][contains(text(),"NoFraud")]',
    autoRefund_autoCancel_checkbox: '//input[@id="woocommerce_nofraud_automatic_voidrefund"]',
    saveChangesBtn: '//button[contains(text(),"Save changes")]',


    //View Order
    orderStatusViewBtn: '(//tr[contains(@class,"type-shop_order")])[1]/td[contains(@class,"order_number")]',

    //Refund order
    refundOrderBtn: 'button[class="button refund-items"]',
    refundFirstItemQtyInput: '(//input[@class="refund_order_item_qty"])[1]',
    refundSecondItemQtyInput: '(//input[@class="refund_order_item_qty"])[2]',
    refundAmountInput: 'input[name="refund_amount"]',
    refundReasonInput: 'input[name="refund_reason"]',
    refundProcessBtn: '//div[@class="refund-actions"]/button[contains(@class,"do-api-refund")]',
    refundFullStatus: '//span[contains(text(),"Refunded")]',
    canceledStatus: '//span[contains(text(),"Canceled")]',
    canceledStatus2: '//span[contains(text(),"Cancelled")]',
    refundPartialStatus: '//span[contains(text(),"Processing")]',
    refundedRow: 'td[class="label refunded-total"]',
    refundedRowAmount: 'td[class="total refunded-total"]',
    refundViaGatewayBtn: 'button[class="button button-primary do-api-refund"]',
    partialRefundAmountInput: '(//input[@class="refund_line_total wc_input_price"])[1]'
}
