module.exports = {
    /* ===================================================== Shopify Standard Store ================================================ */

    //Store LogIn Info
    enterPassword: 'input[id="password"]',
    enterBtn: 'button[type="submit"]',

    //Store header nav tabs
    shopAllBtn: '//a[contains(text(),"Shop all")]',
    availableProduct: '(//div[contains(@class,"card-wrapper")])[1]',
    productName: '//section[contains(@id,"ProductInfo-template")]//h1',
    productName2: '//div[contains(@id,"ProductInfo-template")]//h1',
    productPrice: 'span[class="price-item price-item--regular"]',
    productQty: 'input[class="quantity__input"]',
    addToCartButton: '//span[contains(text(),"Add to cart")]',
    addedToCartMsg: 'h2[class="cart-notification__heading caption-large text-body"]',
    cartBtn: 'a[href="/cart"][id="cart-icon-bubble"]',
    add_1_QtyBtn: '//button[@class="quantity__button no-js-hidden"][@name="plus"]',
    add_1_QtyBtn2: '//button[@class="quantity__button"][@name="plus"]',
    total_AddedQty: '//input[@class="quantity__input"]',
    cartCheckoutBtn: 'button[id="checkout"]',

    //Standard store checkout page
    emailInput: 'input[name="email"]',
    selectDeliveryMethod: "//input[@id='SHIPPING']",
    selectPickUpMethod: "//input[@id='PICK_UP']",
    selectCountry: '//select[@name="countryCode"]',
    firstNameInput: 'input[placeholder="First name (optional)"]',
    lastNameInput: 'input[placeholder="Last name"]',
    addressField1Input: 'input[placeholder="Address"]',
    addressSuggestions: '//h3[contains(text(),"Suggestions")]/ancestor::div[1]/button',
    aptFieldBtn: '//*[contains(text(),"Add apartment, suite, etc.")]',
    addressField2Input: 'input[placeholder="Apartment, suite, etc. (optional)"]',
    cityInput: 'input[placeholder="City"]',
    selectState: '//select[@name="zone"]',
    zipcodeInput: 'input[placeholder="ZIP code"]',
    continueShoppingBtn: '//span[contains(text(),"Continue to shipping")]',
    noPickupMethods: "//div[contains(text(), concat('Your item isn', \"'\", 't available for store pickup'))]",
    changeLocation: "//span[contains(text(),'Change location')]",
    selectCountry2: "(//select[@name='countryCode'])[1]",
    locationAddress: "//input[@id='AutocompleteSingleAddressField0']",
    suggestedAddress2: "//li[@id='AutocompleteSingleAddressField0-option-0']",
    findStore: "//span[contains(text(),'Find stores')]",

    /*Shopify Standard shipping Page */

    selectFreeShipping: '//span[contains(text(),"Shipping")]/ancestor::div[@role="row"]//span[contains(@class,"notranslate")]',
    selectedShippingName: '(//*[@id="shipping_methods"]//p)[1]',
    selectedPickUpLocation: "(//div/address)[1]",
    selectedShippingCost: '(//span[contains(text(),"Shipping")]/ancestor::div[3][@role="row"]//div[@role="cell"]/span)',
    continuePaymentBtn: '//span[contains(text(),"Continue to payment")]',

    /*Credit Card Payment page */
    paymentMethod_CC: '//span[contains(text(),"Credit card")]',
    ccIframe_ccNumber: 'iframe[title="Field container for: Card number"]',
    ccIframe_NameOnCard: 'iframe[title="Field container for: Name on card"]',
    ccIframe_ExpMonthAndYear: 'iframe[title="Field container for: Expiration date (MM / YY)"]',
    ccIframe_cvv: 'iframe[title="Field container for: Security code"]',
    inputCcNumber: 'input[placeholder="Card number"]',
    inputNameOnCard: '//input[@autocomplete="cc-name"]',
    inputExpMonthAndYear: 'input[placeholder="Expiration date (MM / YY)"]',
    cvvInput: 'input[placeholder="Security code"]',
    // billingAddress: '//span[contains(text(),"Same as shipping address")]',
    billingAddress: '//*[contains(text(),"Use shipping address as billing address")]',
    payNowBtn: '//button[@type="submit"]//span[contains(text(),"Pay now")]',

    /* CrossSell discounted order */
    discountedOffer_PayNowBtn: '//*[contains(text(), "Pay Now") or contains(text(), "Pay now")]',

    /*Order Total Info */
    cartProductsTotal: '//div[@aria-labelledby="ResourceList0"]//span[contains(text(),"$")]',
    cartSubTotal: '//span[contains(text(),"Subtotal")]/ancestor::div[2][@role="row"]//span[contains(text(),"$")]',
    cartTotal: '//strong[contains(text(),"Total")]/ancestor::div[2][@role="row"]//strong[contains(text(),"$")]',
    currencyCode: '//strong[contains(text(),"Total")]/ancestor::div[2][@role="row"]//abbr',
    taxTotal: '//span[contains(text(),"Estimated taxes")]/ancestor::div[3][@role="row"]//span[contains(text(),"$")]',

    /* ThankYou Page */
    viewOrderConfirmation: '//span[contains(text(),"View order confirmation ›")]',
    orderConfirmationNumber: '//div[contains(text(),"Confirmation #")]',
    thankYou_title: '//h2[contains(text(),"Thank you,")]',
    oneTimeOfferPopUp: '//div[@class="RCT content-box rct-popup-timer"]',
    oneTimeOfferPopUpCloseBtn: '//div[@id="RCT-popup"]//button[contains(@class,"close")]',
    orderNumber_thankYouPage: '//span[@class="os-order-number"]',
    orderNumber_thankYouPage2: '//h1[contains(text(),"Order")]',
    orderConfirmation_paymentMethod: '(//li[@class="payment-method-list__item"])[1]',
    discounted_orderConfirmation_paymentMethod: '(//li[@class="payment-method-list__item"])[2]',

    thankYouPage_item2_discounted: '(//td[@class="product__price"])[2]//span[contains(@class,"order-summary")]',
    thankYouPage_SubTotal: '//th[contains(text(),"Subtotal")]/ancestor::tr//span[contains(text(),"$")]',
    thankYouPage_Total: '//span[contains(text(),"Total")]/ancestor::tr//span[contains(text(),"$")]',
    thankYouPage_taxTotal: '//th[contains(text(),"Taxes")]/ancestor::tr//span[contains(text(),"$")]',
    thankYouPage_shippingTotal: '//span[contains(text(),"Shipping")]/ancestor::tr/td[@class="total-line__price"]/span',

    //order-received page
    successPageTitle: 'h1[class="n8k95w1 _1frageme0 n8k95w3"]',
    orderSuccessOrderNumber: '//div[contains(text(),"Confirmation #")]'

}
