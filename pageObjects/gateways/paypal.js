module.exports = {

    /* ===================================================== Paypal payment page Locators ================================================ */
    userEmail: '//input[@id="email"]',
    nextBtn: '#btnNext',
    password: '//input[@id="password"]',
    loginBtn: '//button[@id="btnLogin"]',
    buyerShippingName: '[data-testid="ship-to-name"]',
    buyerOrderTotal: '[data-testid="fi-amount"]',
    submitOrder: '#payment-submit-btn',
    declineButton : '//button[@id="bannerDeclineButton"]',


/* @deprecated

buyerShippingAddress: '[data-testid="ship-to-address"]',
buyerTransactionTable: '//*[@data-cy="transactionType"][contains(text(),"Payment")]',
buyerAdminPageShippingDetails: '.td-name-address-shipped-to-buyer-seller-container',
buyerAdminPageOrderTotal: '[data-testid="totalAmountText"]',
buyerAdminTransactionStatus: '[data-cy="transactionType"]',
buyerAdminTransactionRefund: '[data-cy="transactionBadge"]',
buyerAdminLogout: '#header-logout',
facilitatorAdminNavTxn: '#moneyIn >> text=View transactions',
facilitatorAdminPaymentType: '[data-testid="record-type-undefined"]',
facilitatorOpenTxn: '[data-testid="record-id-undefined"]',
facilitatorOrderTotal: '.total-amount',
facilitatorOrderStatus: '.td-type',
facilitatorName: '.addressee',
facilitatorShippingAddress: '[data-testid="shippedtoseller_address"]',
facilitatorRefundStatus: 'span.td-purpose',
facilitatorRefundConfirmation: '[data-testid="relatedactivity_desc_2"]',
facilitatorRefundTotal: '[data-testid="relatedactivity_gross_2"]',
facilitatorLogout: '[data-testid="header_sub_profile_logout"]',
shippingInfoName: '[data-cy="transactionShippingName"]',
shippingInfoStreet: '[data-cy="transactionShippingDiv-0"]',
shippingInfoApt: '[data-cy="transactionShippingDiv-1"]',
shippingInfoCity: '[data-cy="transactionShippingSpan-2"]',
shippingInfoState: '[data-cy="transactionShippingSpan-5"]',
shippingInfoPostalCode: '[data-cy="transactionShippingSpan-7"]',
shippingInfoCountry: '[data-cy="transactionShippingDiv-8"]',
paypalCookies_closeBtn : '//div[@class="ccpaCookieBanner_container"]',
viewTransactions_facilitator: '//div[@id="moneyIn"]//a[contains(text(),"View transactions")]'

 */

}