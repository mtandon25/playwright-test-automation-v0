module.exports = {

    /* ============================ WooComm Checkout Store ============================= */

    //Store header nav tabs
    shopTabBtn_header: '//div[@class="primary-menu-container header-menu-container"]//a[contains(text(),"Shop")]',
    checkoutBtn_header: '//div[@class="primary-menu-container header-menu-container"]//a[contains(text(),"Checkout")]',
    cartBtn_header: '//div[@class="primary-menu-container header-menu-container"]//a[contains(text(),"Cart")]',

    //all products page
    allSimpleProductsList: '//a[contains(@class,"product_type_simple")]/ancestor::li[1]/a',
    addToCart_allSimpleProductsList: '//a[@class="button product_type_simple add_to_cart_button ajax_add_to_cart"]',
    productName_allSimpleProductsList: '//a[contains(@class,"product_type_simple")]/ancestor::div[contains(@class,"product-details")]/h2/a',
    addedToCart_ViewCartMsg: '//a[contains(@class,"product_type_simple")]/ancestor::div[1]/a[@title="View cart"]',

    //Product Index Page
    priceProductIndexPage: '//p[@class="price"]/ins/span[@class="woocommerce-Price-amount amount"]',
    priceProductPage: '//p[@class="price"]/span[@class="woocommerce-Price-amount amount"]',
    nameProductIndexPage: '//h1[@class="product_title entry-title"]',
    addToCartProductIndexPage: '//button[@name="add-to-cart"]',
    addedToCartSuccessfulMsg: 'div[class="woocommerce-message"]',
    addedToCartSuccessfulMsg2: 'div[class="wc-block-components-notice-banner is-success"]',
    viewCartBtn_successfulMsg: '//div[@class="woocommerce-message"]/a[contains(text(),"View cart")]',

    //Cart Page
    checkoutBtn_cartPage: '//button[contains(text(),"Checkout")]',

    cartPageSubTotal: '//tr[@class="cart-subtotal"]//span[@class="woocommerce-Price-amount amount"]',
    cartPageSubTotal2: '//span[text()="Subtotal"]/following-sibling::span',
    cartPageTotal: '//tr[@class="order-total"]//span[@class="woocommerce-Price-amount amount"]',
    cartPageTotal2: '//span[text()="Total"]/following-sibling::div[@class="wc-block-components-totals-item__value"]',
    cartPageSymbol: '//tr[@class="order-total"]//span[@class="woocommerce-Price-amount amount"]//span[@class="woocommerce-Price-currencySymbol"]',

    /* ===================================================== WooComm Standard Store ================================================ */

    //Continue page
    continueBtn: "//button[contains(text(),'Continue')]",
    //Store header nav tabs
    shopTabBtn_header_stdStore: '//ul[@class="nav-menu"]//a[contains(text(),"Shop")]',
    checkoutBtn_header_stdStore: '//ul[@class="nav-menu"]//a[contains(text(),"Checkout")]',
    allSimpleProductsList_stdStore: '//a[contains(@class,"product_type_simple")]/ancestor::li[1]/a[contains(@class,"woocommerce-LoopProduct-link")]',

    //Standard store checkout page
    firstNameInput: 'input[id="billing_first_name"]',
    firstNameInput2: "//input[@id='shipping-first_name']",
    lastNameInput: 'input[id="billing_last_name"]',
    lastNameInput2: "//input[@id='shipping-last_name']",
    companyInput: 'input[id="billing_company"]',
    selectCountry: '//select[@name="billing_country"]',
    selectCountry2: "//select[@id='shipping-country']",
    addressField1Input: 'input[name="billing_address_1"]',
    addressField1Input2: "//input[@id='shipping-address_1']",
    addressField2Input: 'input[name="billing_address_2"]',
    addressField2Input2: "//input[@id='shipping-address_2']",
    aptbutton: "//span[contains(text(),'+ Add apartment, suite, etc.')]",
    cityInput: 'input[name="billing_city"]',
    cityInput2: "//input[@id='shipping-city']",
    selectState: '//select[@name="billing_state"]',
    selectState2: "//select[@id='shipping-state']",
    zipcodeInput: 'input[name="billing_postcode"]',
    zipcodeInput2: "//input[@id='shipping-postcode']",
    phoneNumberInput: 'input[name="billing_phone"]',
    phoneNumberInput2: "//input[@id='shipping-phone']",
    emailInput: 'input[name="billing_email"]',
    emailInput2: "//input[@id='email']",

    selectFreeShipping: '//ul[@id="shipping_method"]//label[contains(text(),"Free shipping")]',
    selectFreeShipping2: "//input[@id='radio-control-0-free_shipping:1']",
    selectedShippingName: '//ul[@id="shipping_method"]//label[contains(text(),"Free shipping")]',
    selectedShippingName2: "//span[@id='radio-control-0-free_shipping:1__label']",
    selectedShippingCost: '//ul[@id="shipping_method"]//label[contains(text(),"Free shipping")]',

    /*Cart Totals on WooComm Standard Checkout Page */
    cartItemsTotal: '//tr[@class="cart_item"]//span[@class="woocommerce-Price-amount amount"]',
    cartItemsTotal2: '//span[@class="price wc-block-components-product-price"]',
    cartPageTaxRate: '//tr[@class="tax-rate tax-rate-us-hst-1"]//span[@class="woocommerce-Price-amount amount"]',

    /*Credit Card (Stripe) Payment gateway */
    paymentMethod_Stripe: 'li[class="wc_payment_method payment_method_stripe"]',
    inputCcNumber_iframe: '//div[@id="stripe-card-element"]//iframe',
    inputCcNumber_iframe2: '//fieldset[@id="wc-stripe-upe-form"]//iframe',//'//div[@class="__PrivateStripeElement"]/iframe',
    inputCcNumber_Stripe: 'input[placeholder="1234 1234 1234 1234"]',
    inputExpMonthAndYear_iframe: '//div[@id="stripe-exp-element"]//iframe',
    inputExpMonthAndYear_iframe2: '//fieldset[@id="wc-stripe-upe-form"]//iframe',//'//div[@class="__PrivateStripeElement"]/iframe',
    inputExpMonthAndYear_Stripe: 'input[placeholder="MM / YY"]',
    cvvInput_iframe: '//div[@id="stripe-cvc-element"]//iframe',
    cvvInput_iframe2: '//fieldset[@id="wc-stripe-upe-form"]//iframe',//'//div[@class="__PrivateStripeElement"]/iframe',
    cvvInput_Stripe: 'input[placeholder="CVC"]',
    placeOrderBtn_Stripe: 'button[name="woocommerce_checkout_place_order"]',

    /*Credit Card (Auth.net) Payment gateway */
    paymentMethod_authNet: 'li[class="wc_payment_method payment_method_authorize_net_cim_credit_card"]',
    inputCcNumber_authNet: '//p[@id="wc-authorize-net-cim-credit-card-account-number_field"]//input',//"//input[@id='wc-authorize-net-cim-credit-card-card-number']",
    inputExpMonthAndYear_authNet: '//p[@id="wc-authorize-net-cim-credit-card-expiry_field"]//input',//"//input[@id='wc-authorize-net-cim-credit-card-expiration']",
    cvvInput_authNet: '//p[@id="wc-authorize-net-cim-credit-card-csc_field"]//input', //"//input[@id='wc-authorize-net-cim-credit-card-csc']",
    placeOrderBtn_authNet: 'button[name="woocommerce_checkout_place_order"]',

    //Square Sync Payment gateway
    paymentMethodIframe_squaresync: "//iframe[@class='sq-card-component']",
    inputCcNumber_squaresync: "#cardNumber",
    inputExpMonthAndYear_squaresync: "#expirationDate",
    cvvInput_squaresync: "#cvv",
    zip_squaresync: "#postalCode",
    placeOrderBtn_squaresync: ".wc-block-checkout__actions_row",

    //order-received page
    successPageTitle: '//h1[@class="entry-title"]',
    orderSuccessOrderNumber: '//div[@class="woocommerce-order"]//li[contains(text(),"Order number:")]/strong',

    //LoggedIn User my account page
    userEmailInput: 'input[name="username"]',
    userPasswordInput: 'input[name="password"]',
    loginBtn: 'button[name="login"]',
    accountInformationPage: '//div[@class="account-navigation-wrap"]'


}
