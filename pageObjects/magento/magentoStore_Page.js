module.exports = {
    //add Product To Cart From Home Page
    messengerBagProduct: 'a[title="Push It Messenger Bag"]',
    messengerBagProduct_addToCart: '(//div[@class="product-item-details"])[8]/div[3]/div/div[@class="actions-primary"]/form/button[@class="action tocart primary"]',

    //add Product To Cart From Product Index Page
    gearProductTab: '.level0.nav-4.category-item .ui-menu-icon',
    bagsTabButton: 'a[href*="bags"]',
    selectedBag: '//li[@class="item product product-item"]/div[@class="product-item-info"]',
    selectedItemName: 'span[itemprop="name"]',
    selectedItemFinalPrice: '(//span[@data-price-type="finalPrice"]/span)[1]',
    addToCartButton: '#product-addtocart-button',
    addedToCartSuccessfulMsg: '.message-success.success.message',

    //add Product To Cart From All Products Index Page
    addToCartButtonAllItemsPage: 'button[class="action tocart primary"]',
    productName_allItemsPage: 'strong[class="product name product-item-name"]',
    productPrice_allItemsPage: 'span[data-price-type="finalPrice"]',

    //Shopping Cart Icon
    cartIconBtn: '//a[@class="action showcart"]//span[@class="counter qty"]',
    cartIconProceedToCheckoutBtn: 'button[class="action primary checkout"]',

    //Shopping Cart Page
    shoppingCartBtn: '//a[contains(text(),"shopping cart")]',
    viewAndEditCartLink: 'a[class="action viewcart"]',
    shoppingCartPageProceedToCheckoutBtn: 'button[class="customcheckout action primary checkout"]',
    shippingProtectionBtn: 'span[class="rw-checkbox-span rw-checked"]',
    shippingProtection_OFF: 'span[class="rw-checkbox-span rw-unchecked"]',


    //Magento Store SignIn/SignOut Page
    userEmailInput: 'input[name="login[username]"]',
    userPasswordInput: 'input[name="login[password]"]',
    loginBtn: 'button[class="action login primary"]',
    signOutDropDown: '//*[@class="panel header"]//button[@class="action switch"]',
    signOutBtn: '(//a[contains(text(),"Sign Out")])[1]',
    accountInformationPage: 'div[class="block block-dashboard-info"]'

}
