module.exports = {

    /*================ Checkout Iframe header ================*/
    iFrame: "#nf-iframe-ovl iframe",
    nfCheckoutHeader: '//div[contains(@class,"app-main")]//div[@class="section"]/div[contains(@class,"header")]',
    nfCheckout_headerMainName : '//div[contains(@class,"app-main")]//h1[text()="Checkout"]',
    nfCheckout_headerLogoName : '//div[contains(@class,"app-main")]//img[@alt="Company logo"]',
    nfCheckout_headerCheckout_Logo : '//div[contains(@class,"app-main")]//div[text()="Checkout"]',
    nfCheckout_headerText_companyName : '//div[contains(@class,"app-main")]//div[text()="NOFRAUD"]',
    checkoutCloseBtn: '//div[@id="app-sidebar"]//button[@class="close-wrapper-btn "]',
    closeCheckoutBtn: '#app-sidebar button:has-text("Close Checkout")',

    /*================ Checkout Iframe Login button ================*/
    logIn_Btn_iframe: '//span[@class="login-logout-btn_loginBtn__TPjPK"]',
    logout_Btn_iframe:'//span[@class="login-logout-btn_base__qLwwP"]',
    logInBtn_iframe: '//span[text()="Log-in"]',

    /*================ Checkout Iframe Name & Email & Phone Field ================*/
    shippingName: "[id*='shipping-name']",
    phoneNumber_iframe_new_withCountryCode: '#phone-with-ddi',
    //phoneNumber_iframe_new_withCountryCode: '//div[@style="display: block;"]//input[@class="PhoneInputInput"]'
    phoneNumber_iframe: '//div[@style="display: block;"]//input[@id="phone"]',
    filledEmail_iframe: 'p[class="email-address"]',
    filledEmailTitle_iframe: 'p[class="email-title"]',
    emailAddressLoggedIn: '//input[@aria-label="Logged in as"]',
    email: '#user-email',
    emailEdit: '.btn-reset',
    error: '//div[@class="error"]',
    nextBtn: "#next-btn",
    resetBtn: 'button[class="btn-reset"]',

    /*================ Checkout Iframe Address Field ================*/
    shippingAddress: '//input[contains(@class,"address-autocomplete_input")]',
    //span[contains(text(),"* Shipping Address")]
    //*[@id="shipping-address"]/parent::div/preceding-sibling::div/span
    pickup:'//a[contains(@href,"#pickup")]',
    pickupStoreAddressname:'#downshift-2-toggle-button p',
    pickupStoreAddress:'#downshift-2-toggle-button',
    pickupStoreAddressname2:'#downshift-2-item-0',
    shippingAddressError: ".google-address-autocomplete_error__sYSkj",
    shippingAddressValue: '//input[contains(@class,"address-autocomplete_input")]',
    shippingAddressComplete: '.google-address-autocomplete_btn-complete-address__2VzK9',
    shippingAddressClear: '.nf-google__indicator.nf-google__clear-indicator',
    shippingMethod: '.shipping-methods_price__Q809S',
    shippingMethodInactive: '.shipping-methods_container__WpqSl',
    shippingLabel: '//div[contains(@class, "shipping-methods_list-container__ep1Qu")]/label',
    shippingMethodName: '.shipping-methods_type-label__SK5db',
    freeShipping: '(//span[@class="shipping-methods_type-label__SK5db"])[1]',
    selectedFreeShippingLabel: '(//span[@class="shipping-methods_type-label__SK5db"])[1]/ancestor::div[1]/label',
    selectShippingAddress: '#downshift-0-menu #downshift-0-item-0 span',
    selectShippingAddress2: '#react-select-3-option-0',
    selectShipping_1st_suggestedAddress: '//ul[@id="downshift-0-menu"]/li[@id="downshift-0-item-0"]/span',
    selectShipping_2nd_suggestedAddress: '//ul[@id="downshift-0-menu"]/li[@id="downshift-0-item-1"]/span',
    selectSuggestedShippingAddress: '//ul[contains(@class,"address-autocomplete_ul")]/li[@id="downshift-1-item-0"]',
    selectSuggestedShippingAddress2: '//ul[contains(@class,"address-autocomplete_ul")]/li[@id="downshift-0-item-0"]',
    clearAutoFillingShipping: '//button[contains(@class,"address-autocomplete_btn-clear")]',

    /*================ Checkout Iframe Address Apartment, Company fields ===========*/

    aptUnit: '//input[@aria-label="Apt. or Unit #"]',
    companyName: '//input[@aria-label="Company Name"]',
    aptCompanyField_expandButton: '//button[contains(@class,"additional-data_add-button")]',
    aptCompany_inputFields: '//div[contains(@class,"additional-data_container")]',
    aptUnit_ManualEntry: '//div[contains(@class,"container_manual-address_")]//input[@name="apartmentUnit"]',
    companyName_ManualEntry: '//div[contains(@class,"container_manual-address_")]//input[@name="companyName"]',

    /*================ Checkout Iframe Address Field Manually ================*/
    cantFindAddress_enterManually_Btn: '//button[contains(@class,"address-autocomplete_btn-cant-find")]',
    postalCode_manualEntry_input: '//input[@aria-label="Postal Code"]',
    city_manualEntry_input: '//input[@aria-label="City"]',
    saveAddressBtn_enterManually_Btn: '//button[contains(text(),"Save Address")]',
    stateSelect_manualEntry: '//select[@aria-label="State"]',
    countrySelect_manualEntry: '//select[@aria-label="Country"]',

    /*================ Checkout Iframe Credit Card & Payment methods Field ================*/
    ccIframe: 'iframe[title="Credit Card"]',
    ccNumber_active: '//input[name="cc-number"]',
    ccNumber: '#cc-number',
    ccDate: '#cc-date',
    cvv: '#cc-csc',
    ccNumError: ".credit-card_error-message__h30nr",
    autoFilledCC: 'div[class="suggested-cards_overlap__SAREH"]',
    couponGiftBtn: '//div[contains(@class,"app-sidebar")]//button[@class="coupon-button"]',
    couponGiftBtn_mobile: '(//div[contains(@class,"app-main")]//button[@class="coupon-button"])[2]',
    couponGiftInput: 'input#code',
    couponGiftApplyBtn: '//label[@for="code"]/following-sibling::button[1]',
    couponTotalWrapper: '//div[contains(@class,"app-sidebar")]//div[@class="coupon-total"]',
    couponTotalWrapper_mobile: "(//div[@class='coupon-total'])[2]",
    storeCredit: '.store-credit',
    storeCreditCheckbox: '.store-credit .store-checkbox',
    couponAdded_iframe: '//div[@id="app-sidebar"]//div[@class="coupon-total"]',
    addedCouponCode_iframe: '//div[@id="app-sidebar"]//div[@class="coupon-total"]//span[@class="coupon-code"]',
    suggestedCardsClear: '//*[contains(@class,"suggested-cards_clear-icon")]',

    /* ================ PayPal Payment Section ================ */
    paypalBtn: '//*[@class="paypal-container"]//button[@class="paypal-button"]',
    selectPaymentMethod: '//p[text()="Credit Card"]/ancestor::button[@type="button"]',
    selectPaypalPayment: '//p[@class="payment_title"][contains(text(),"PayPal")]',

    /* ================ Submit Order Section ================ */
    submitOrderBtn: 'button[class="submit-button"]',
    disabledSubmitButton: 'button[class="submit-button disable"]',

    /*================ Section Below Submit Order ================*/
    byPressingSubmit_statement: '//div[contains(text(),"Powered by NoFraud by pressing  Submit Order  you agree to")]/ancestor::div[1]',
    saveMyInfoCheckBox_statement: '//p[contains(text(),"Save my info")]/ancestor::div[1]',
    termsOfUseLink_submitOrder: '//button[contains(text(),"Terms of Use")]',
    privacyPolicyLink_submitOrder: '//button[contains(text(),"Privacy Policy")]',

    /*====================== Order Details Section ================*/
    qtyItems: 'div[class="line-item-total"]',
    itemName: 'div[class="line-item-name"]',
    itemPrice: 'div[class="line-item-price"]',

    /*====================== Helpful links Section ======================*/
    helpfulLinks_header: 'div[class="rules-wrapper-header"]',
    helpfulLinks_closeBtn: 'div[class="close-modal-buttons"]',
    termsOfUseLink_helpfulLinksSection: '//a[@class="helpful-links"][text()="Terms of Use"]',

    /*====================== Thank You Page section ======================*/
    shippingNameThankYou: '//*[@class="user-details"]/p[@class="name"]',
    shippingAddressThankYou: '//*[@class="user-details"]/p[@class="address"]',
    thankYouMsg: '//h1[@class="order-title"]',
    orderDetails: '.order-details',
    orderTotal_iframe: '//div[@id="app-sidebar"]//div[@class="cart-totals"]/div[contains(@class,"total")]/span[not(contains(text(),"Order Total"))]',
    shippingMethodThankYouPage: '.shipping-company-and-method',
    emailThankYou: '//*[@class="user-details"]/p[@class="email"]',
    cardThankYou: '//*[@class="card-info"]',

    billingName_ThankYouPage: '//*[@class="order-display-wrapper"]/p[@class="name"]',
    billingAddress_ThankYouPage: '(//*[@class="order-display-wrapper"]/p[@class="address"])',
    billingPhone_ThankYouPage: '//*[@class="order-display-wrapper"]/p[@class="phone"]',
    billingEmail_ThankYouPage: '//p[@class="email"]',
    /*====================== Demo Sceanrio Error section ======================*/
    cardDeclinedErrorMsg_nfIframe: '//div[@class="declined-error-message"]',
    fixErrorsMsg_nfIframe: '//p[contains(@class,"declined-error-message")]',
    //errorBillingPhoneInRed: '//div[@style="display: block;"]//input[@aria-label="Billing phone"]',

    /*================ Checkout Iframe Billing Address Field ================*/
    additionalBillingRequiredWarning: '//*[@class="billing-information-warning"]',
    billingNameInput: '//input[@name="billing-name"]',
    billingAddressInput: '//input[contains(@class,"address-autocomplete_input")][contains(@autocomplete,"billing")]',
    billingPhoneInput: '//input[@aria-label="Billing phone"]',
    selectSuggestedBillingAddress: '//ul[contains(@class,"address-autocomplete_ul")]/li[contains(@id,"downshift-")]',

    /* ============================ Mobile Checkout Iframe Locators ============================== */
    backNavigation_nfIframe_mobile: '//div[contains(@class,"section")]//*[@class="arrow-left"][@width="22"][@height="15"]',
    logIn_logout_Btn_iframe_mobile: '//span[@class="login-logout-btn_loginBtn__TPjPK"]',
    miniCartBtn_iframe_mobile: '//button[contains(@class,"mini-cart-btn")]',
    miniCartOrderTotal_iframe_mobile: '//p[contains(@class,"MobileMiniCart_cart-subtotal__U9+62")]',
    shoppingIconCart_no_of_items_iframe_mobile: '//span[contains(@class,"cart-icon")]/span[contains(@class, "shopping-icon")]',

    cartTotalsBtn_inactive_collapsed: '(//div[@class="mobile-wrapper"]//div[@class="cart-totals-wrapper collapsed"]/button[@class="dropdown-btn reset-styles"])[2]',
    cartTotalsBtn_inactive_opened: '//div[@class="mobile-wrapper"]//div[@class="cart-totals-wrapper"]/button[@class="dropdown-btn reset-styles"]',

    orderTotal_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Order Total")]/ancestor::div[contains(@class,"total")]/span[not(contains(text(),"Order Total"))]',
    subtotal_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Subtotal")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Subtotal"))]',
    tax_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Tax")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Tax"))]',
    shipping_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Shipping")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Shipping"))]',
    discount_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Discount")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Discount"))]',
    couponCode_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-info")]/span[not(contains(text(),"Coupon"))]/span',
    couponAmount_inactive_nearSubmitButton_mobile: '//div[@class="cart-totals-wrapper"]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-total")]/div[not(contains(@class,"coupon-info"))]/span',

    cartTotalsBtn_active_collapsed: '//div[not(ancestor::div[@style="display: none;"]) and @class="mobile-wrapper"]/div[@class="cart-totals-wrapper active collapsed"]/button[@class="dropdown-btn reset-styles"]',
    cartTotalsBtn_active_opened: '//div[not(ancestor::div[@style="display: none;"]) and @class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]/button[@class="dropdown-btn reset-styles"]',

    orderTotal_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Order Total")]/ancestor::div[contains(@class,"total")]/span[not(contains(text(),"Order Total"))]',
    subtotal_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Subtotal")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Subtotal"))]',
    tax_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Tax")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Tax"))]',
    shipping_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Shipping")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Shipping"))]',
    discount_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Discount")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Discount"))]',
    couponCode_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-info")]/span[not(contains(text(),"Coupon"))]/span',
    couponAmount_active_nearSubmitButton_mobile: '//div[@class="mobile-wrapper"]/div[@class="cart-totals-wrapper active"]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-total")]/div[not(contains(@class,"coupon-info"))]/span',

    /*========= Mobile MiniCart View ================*/
    orderTotal_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Order Total")]/ancestor::div[contains(@class,"total")]/span[not(contains(text(),"Order Total"))]',
    subtotal_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Subtotal")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Subtotal"))]',
    tax_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Tax")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Tax"))]',
    shipping_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Shipping")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Shipping"))]',
    discount_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Discount")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Discount"))]',
    couponCode_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-info")]/span[not(contains(text(),"Coupon"))]/span',
    couponAmount_miniCartView_mobile: '//div[contains(@class,"section cart")]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-total")]/div[not(contains(@class,"coupon-info"))]/span',

    /*========= Mobile Thank you Page ================*/
    orderTotal_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Order Total")]/ancestor::div[contains(@class,"total")]/span[not(contains(text(),"Order Total"))]',
    subtotal_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Subtotal")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Subtotal"))]',
    tax_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Tax")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Tax"))]',
    shipping_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Shipping")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Shipping"))]',
    discount_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Discount")]/ancestor::div[contains(@class,"default")]/span[not(contains(text(),"Discount"))]',
    couponCode_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-info")]/span[not(contains(text(),"Coupon"))]/span',
    couponAmount_thankYouPage_mobile: '//div[contains(@class,"section order-cart")]//span[contains(text(),"Coupon")]/ancestor::div[contains(@class,"coupon-total")]/div[not(contains(@class,"coupon-info"))]/span',

    /*========= Shipping protection Page ================*/
    protectionWrapper: '.protection-wrapper',
    protectTotal: '.protect-total',

}