module.exports = {

    //Magento Standard "/checkout/#shipping" page
    emailInput: 'input[id="customer-email"]',
    firstNameInput: 'input[name="firstname"]',
    lastNameInput: 'input[name="lastname"]',
    companyInput: 'input[name="company"]',
    addressField1Input: 'input[name="street[0]"]',
    addressField2Input: 'input[name="street[1]"]',
    addressField3Input: 'input[name="street[2]"]',
    selectCountry: '//select[@name="country_id"]',
    selectState: '//select[@name="region_id"]',
    cityInput: 'input[name="city"]',
    zipcodeInput: 'input[name="postcode"]',
    phoneNumberInput: 'input[name="telephone"]',
    selectFixedShipping: '//*[@id="checkout-shipping-method-load"]//td[contains(text(),"Fixed")]',
    selectedShippingName: '//*[@id="checkout-shipping-method-load"]//td[contains(text(),"Flat Rate")]',
    selectedShippingCost: '//*[@id="checkout-shipping-method-load"]//td[contains(text(),"Fixed")]/ancestor::tr//span[contains(@data-bind,"getFormattedPrice(method.price_excl_tax)")]',
    clickNextBtn: '//span[contains(text(),"Next")]',

    //Magento Standard "/checkout/#payment" page

    /*********** Auth.Net Payment gateway **********/
    paymentMethod_AuthNet: '//div[@class="payment-method"]//span[contains(text(),"Authorize.Net")]',
    paymentMethod_Braintree: '//label[@for="braintree"]//span[contains(text(),"Credit Card")]',
    paymentMethod_Stripe: "//span[contains(text(),'Pay online')]",
    stripeiframe: '#stripe-payment-element',
    stripeCCnumber: '#Field-numberInput',
    stripeCCexpdate:"#Field-expiryInput",
    stripeCCcvv: "#Field-cvcInput",
    braintreeiframe: '#braintree-hosted-field-number',
    braintreeiframe_exp: '#braintree-hosted-field-expirationDate',
    braintreeiframe_cvv: '#braintree-hosted-field-cvv',
    inputCcNumber_AuthNet: '//input[@data-container="authnetcim-cc-number"]',
    inputCcNumber_Braintree: '#credit-card-number',
    selectExpMonth_AuthNet: '//select[@id="authnetcim-cc-exp-month"]',
    selectExpYear_AuthNet: '//select[@id="authnetcim-cc-exp-year"]',
    inputExpDate_Braintree: '#expiration',
    cvvInput_AuthNet: 'input[id="authnetcim-cc-cid"]',
    inputCvv_Braintree: '#cvv',
    placeOrderBtn_AuthNet: '//button[@id="authnetcim-submit"]',
    placeOrderBtn_Braintree: '(//span[contains(text(),"Place Order")])[2]',

    /*********** Stripe Payment gateway **********/

    successPageTitle: '//h1[@class="page-title"]/span',
    orderSuccessOrderNumber: '//div[@class="checkout-success"]/p[contains(text(),"Your order # is: ")]/span'
}