module.exports = {
    //add Product To Cart From Home Page
    messengerBagProduct: 'a[title="Push It Messenger Bag"]',
    messengerBagProduct_addToCart: '(//div[@class="product-item-details"])[8]/div[3]/div/div[@class="actions-primary"]/form/button[@class="action tocart primary"]',

    //add Product To Cart From Product Index Page
    gearProductTab: '//span[contains(@class,"flex items-center")]/a[@title="Gear"]',
    bagsTabButton: '//a[@title="Bags"]/span[@class="text-base text-gray-700"]',
    selectedBag: '//*[@class="item product product-item product_addtocart_form card card-interactive flex flex-col w-full "]',
    selectedItemName: '//h1[contains(@class, "title-font")]/span',
    selectedItemFinalPrice: '//span[contains(@class, "price-wrapper title-font")]/span[@x-html="getFormattedFinalPrice()"]',
    addToCartButton: '#product-addtocart-button',
    addedToCartSuccessfulMsg: '[class="message success"]',

    //add Product To Cart From All Products Index Page
    addToCartButtonAllItemsPage: '//button[contains(@aria-label,"Add to Cart")]',
    productName_allItemsPage: '//a[@class="product-item-link"]',
    productPrice_allItemsPage: '//span[@data-price-type="finalPrice"]/span',

    //Shopping Cart Icon
    cartIconBtn: '//button[@id="menu-cart-icon"]',
    cartIconProceedToCheckoutBtn: '//*[@class="inline-flex btn btn-primary"][contains(text(),"Checkout")]',

    //Shopping Cart Page
    viewAndEditCartLink: '//a[contains(text(),"View and Edit Cart")]',
    shoppingCartPageProceedToCheckoutBtn: '//a[@title="Proceed to Checkout"]',


    //Hyva Store SignIn/SignOut Page
    userEmailInput: 'input[name="login[username]"]',
    userPasswordInput: 'input[name="login[password]"]',
    loginBtn: '//span[contains(text(),"Sign In")]',
    signOutDropDown: '//*[@class="panel header"]//button[@class="action switch"]',
    signOutBtn: '(//a[contains(text(),"Sign Out")])[1]',
    accountInformationPage: '//h2[contains(text(),"Account Information")]'

}
