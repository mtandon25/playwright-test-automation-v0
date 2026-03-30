module.exports = {

    /* ===================================================== Big Commerce Store Home Page Locators ================================================ */

    usCurrency: "li.dropdown-menu-item:has-text('US Dollar')",
    bigcomLogin: '#login_email',
    bigcomPass: '#login_pass',
    bigcomSignIn: 'input:has-text("Sign in")',
    addItem: '[data-test="card-103"] >> text=Add to Cart',
    addItem2: '[data-test="card-104"] >> text=Add to Cart',
    cartPageBigcomWebCheckout: "a[title='Click here to proceed to checkout']",
    itemName_IndexPage: '[data-test="card-104"] .card-title',
    itemPrice_IndexPage: '[data-test="card-104"] .price.price--withoutTax',
    cartIcon_bigcomm: '//span[contains(text(),"Cart")]/ancestor::a[contains(@class,"navUser-action")]',
    cartIconCheckoutBtn_bigcomm: '.previewCartAction-checkout .button.button--small.button--primary',
    checkoutBtn_descriptionPage: '.previewCartCheckout .button.button--primary',
    item_selection: '[data-test="card-103"]',
    itemTitle_descriptionPage: '.productView-title',
    itemPrice_descriptionPage: 'span.price.price--withoutTax',
    itemAddToCart_descriptionPage: '#form-action-addToCart',


    /* ===================================================== Big Commerce Mobile Store Locators ================================================ */

    mobileMenuBtn_mobile: '//a[@class="mobileMenu-toggle"]',
    closeMenuBtn_mobile: '//a[@class="mobileMenu-toggle is-open"]',
    addItem2_mobile: '[data-test="card-104"]',
    itemModelClose_mobile: '//div[@id="previewModal"]/button[@class="modal-close"]',
    currencySelectionBtn_mobile: 'a[data-collapsible="navPages-currency"]',
    usCurrency_mobile: '//div[@id="navPages-currency"]//*[contains(text(),"US Dollar")]/ancestor::li[@class="navPage-subMenu-item"]',

}