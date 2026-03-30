module.exports = {

    /* ===================================================== Big Commerce Standard Store ================================================ */

    //products page
    shopAllBtn: 'a[aria-label="Shop All"]',
    availableProductsList: '//a[contains(text(),"Add to Cart")]/ancestor::li[@class="product"]',
    addToCartBtn_productsList: '//li[@class="product"]//a[contains(text(),"Add to Cart")]',
    productName_productsList: '//a[contains(text(),"Add to Cart")]/ancestor::li[@class="product"]//h3[@class="card-title"]/a',
    productPrice_productsList: '//a[contains(text(),"Add to Cart")]/ancestor::li[@class="product"]//div[@class="price-section price-section--withoutTax price--withoutTax"]',
    productPrice_productsList2: '//a[contains(text(),"Add to Cart")]/ancestor::li[@class="product"]//span[@class="price price--withoutTax"]',
    increaseCartQty: '//button[contains(@class,"button button--icon")][@data-action="inc"]',

    product: '//li[@class="product"]//*[@data-test="card-107"]',
    addToCartBtn_product: '//input[@id="form-action-addToCart"]',
    productName: '//li[@class="product"]//*[@data-test="card-107"]//h3[@class="card-title"]/a',
    productPrice: '//li[@class="product"]//*[@data-test="card-107"]//span[@class="price price--withoutTax"]',
    proceedToCheckoutBtn: '//a[contains(text(),"Proceed to checkout")]',

    //recharge products
    rechargeProductName: '//h3[@class="card-title"]//a[contains(@aria-label,"[Sample] Tiered Wire Basket")]',
    rechargeProductPrice: '//h3[@class="card-title"]//a[contains(@aria-label,"[Sample] Tiered Wire Basket")]/ancestor::div[1]//div[@class="price-section price-section--withoutTax price--withoutTax"]',
    rechargeProductPrice2: '//h3[@class="card-title"]//a[contains(@aria-label,"[Sample] Tiered Wire Basket")]/ancestor::div[1]//span[@class="price price--withoutTax"]',
    rechargeProductQuickView: '//a[contains(@aria-label,"[Sample] Tiered Wire Basket")]/ancestor::li[@class="product"]//button[contains(text(),"Quick view")]',
    rechargeProduct_AddToCart: '//input[@id="form-action-addToCart"]',
    rechargeProduct_proceedToCheckout: '//a[@class="button button--primary rca-checkout-button"]',

    emailInput_recharge: '//input[contains(@id,"email")]',
    firstNameInput_recharge: '//input[@placeholder="First name"]',
    lastNameInput_recharge: '//input[@placeholder="Last name"]',
    companyNameInput_recharge: '//input[@placeholder="Company (optional)"]',
    addressField1Input_recharge: '//input[@placeholder="Address"]',
    aptInput_recharge: '//input[contains(@placeholder,"Apt, suite")]',
    cityInput_recharge: '//input[@placeholder="City"]',
    stateSelectInput_recharge: '//select[@id="checkout_shipping_address_province"]',
    countrySelectInput_recharge: '//select[@id="checkout_shipping_address_country"]',
    postalCodeInput_recharge: '//input[@placeholder="ZIP code"]',
    phoneNumberInput_recharge: '//input[@placeholder="Phone"]',
    continueButton_recharge: '//input[@id="continue-button"]',

    shippingName_recharge: '//div[@class="total-line total-line--shipping"]/strong[@id="shipping_amount"]',
    shippingPrice_recharge: '//div[@class="total-line total-line--shipping"]/strong[@id="shipping_amount"]',

    cartProductsTotal_recharge: '//div[@class="order-summary__section order-summary__section--product-list"]//strong[@class="product__price"]',
    cartSubTotal_recharge: '//div[@class="total-line total-line--subtotal"]/strong[@id="subtotal_amount"]',
    taxTotal_recharge: '//div[@class="total-line total-line--taxes"]/strong[@id="tax_amount"]',
    cartTotal_recharge: '//div[@class="total-line total-line--total"]/strong[@id="total_cost_amount"]',
    currencyCode_recharge: '//div[@class="order-summary__section"]//div[@class="payment-due__currency"]',

    selectedPayment: '//input[@value="credit_card"]',
    inputCcNumberIframe_recharge: '//div[@id="cardNumber-element"]//iframe',
    inputExpMonthAndYearIframe_recharge: '//div[@id="cardExpiry-element"]//iframe',
    cvvIframe_recharge: '//div[@id="cardCvc-element"]//iframe',

    nameOnCard_recharge: '//input[@placeholder="Name on card"]',
    inputCcNumber_recharge: '//input[@aria-label="Credit or debit card number"]',
    inputExpMonthAndYear_recharge: '//input[@name="exp-date"]',
    cvvInput_recharge: '//input[@placeholder="CVV"]',
    placeOrderBtn_recharge: '(//div[contains(@class,"call-to-action--final text-center")]/input[@value="Place my order"])[1]',

    orderCNF_msg_rechargeOrder: '//h3[@class="thank-you__title"]',
    orderNumber_rechargeOrder: '//span[@class="thank-you__order__number"]/strong[contains(text(),"Order #")]',

    //checkout page
    checkoutBtn: '//a[@title="Click here to proceed to checkout"]',
    checkoutPageHeader: '//h2[@class="checkoutHeader-heading"]',
    emailInput: '//input[contains(@id,"email")]',
    continueBtn_email: '//button[@id="checkout-customer-continue"]',

    firstNameInput: '//input[@id="firstNameInput"]',
    lastNameInput: '//input[@id="lastNameInput"]',
    companyNameInput: '//input[@id="companyInput"]',
    phoneNumberInput: '//input[@id="phoneInput"]',
    addressField1Input: '//input[@id="addressLine1Input"]',
    aptInput: '//input[@id="addressLine2Input"]',
    cityInput: '//input[@id="cityInput"]',
    countrySelectInput: '//select[@id="countryCodeInput"]',
    stateSelectInput: '//select[@id="provinceCodeInput"]',
    postalCodeInput: '//input[@id="postCodeInput"]',

    billingSameAsShippingAddressInput: '//input[@id="sameAsBilling"]',
    selectedShippingMethod: '//li[contains(@class,"form-checklist-item--selected")]//span[contains(@class,"shippingOption-desc")]',
    selectedShippingPrice: '//li[contains(@class,"form-checklist-item--selected")]//span[contains(@class,"shippingOption-price")]',
    continueBtn_payment: '//button[@id="checkout-shipping-continue"]',

    /*Credit Card Payment page */
    paymentMethodSelected: '//li[contains(@class,"form-checklist-item--selected")]//div[contains(@data-test,"payment-method-name")]',
    creditCard_paymentMethod: '//div[contains(@data-test,"payment-method-name")][contains(text(),"Credit Card")]',
    cod_paymentMethod: '//div[@data-test="payment-method-cod"]',
    list_paymentMethods: '//div[contains(@data-test,"payment-method-name")]',

    ccIframe: '//div[@class="__PrivateStripeElement"]/iframe',
    ccIframe_number: '//div[@id="stripe-card-number-component-field"]/div/iframe',
    ccIframe_expiry: '//div[@id="stripe-expiry-component-field"]/div/iframe',
    ccIframe_cvv: '//div[@id="stripe-cvc-component-field"]/div/iframe',
    inputCcNumber: '//input[@id="payment-numberInput"]',
    inputCcNumber2: '//input[@name="cardnumber"]',
    inputExpMonthAndYear: '//input[@id="payment-expiryInput"]',
    inputExpMonthAndYear2: '//input[@name="exp-date"]',
    cvvInput: '//input[@id="payment-cvcInput"]',
    cvvInput2: '//input[@name="cvc"]',
    placeOrderBtn: '//button[@id="checkout-payment-continue"]',

    /*Order Total Info */
    cartProductsTotal: '//div[@data-test="cart-item-product-price"]',
    cartSubTotal: '//div[@data-test="cart-subtotal"]//span[@data-test="cart-price-value"]',
    discountTotal: '//div[@data-test="cart-discount"]//span[@data-test="cart-price-value"]',
    taxTotal: '//div[@data-test="cart-taxes"]//span[@data-test="cart-price-value"]',
    cartTotal: '//div[@data-test="cart-total"]//span[@data-test="cart-price-value"]',
    currencyCode: '//span[@data-test="cart-price-label"][contains(text(),"Total")]',

    /*Order Confirmation Page*/
    orderCNF_msg: '//h1[@data-test="order-confirmation-heading"]',
    orderNumber_thankYouPage: '//p[@data-test="order-confirmation-order-number-text"]//strong',

}