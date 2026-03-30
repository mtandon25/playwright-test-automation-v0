const {Given} = require("@cucumber/cucumber")
const { config } = require('../../Config.js');


Given('I setup {string} Store configuration',
    {timeout: 300 * 1000}, async function (store) {
        console.log("\n\n***Step***: I setup "+store+" Store configuration")
        if(store === "BigCommerce Standard" ) {
            this.context.Platform = "BIGCOMMERCE"
            this.context.Gateway = "STANDARD"

        } else if(store === "Magento Standard" ) {
            this.context.Platform = "MAGENTO"
            this.context.Gateway = "STANDARD"

        } else if(store === "Shopify Standard" ) {
            this.context.Platform = "SHOPIFY"
            this.context.Gateway = "STANDARD"

        } else if(store === "WooCommerce Standard" ) {
            this.context.Platform = "WOOCOMMERCE"
            this.context.Gateway = "STANDARD"

        } else if(store === "PORTAL" ) {
            this.context.Platform = "PORTAL"
            this.context.Gateway = "PORTAL"
        } else if(store === "Shopify YOFI Standard" ) {
            this.context.Platform = "SHOPIFY_YOFI"
            this.context.Gateway = "STANDARD"
        }

        this.context.config = config[this.context.Platform]
        this.context.portalAdminConfig = config["PORTAL"]
        this.context.paypal = config["PAYPAL"]
        this.context.authnet = config["AUTH_NET"]
        this.context.braintree = config["BRAINTREE"]
        this.context.nmi = config["NMI"]
        this.context.stripe = config["STRIPE"]
        this.context.nfapi = config["NFAPI"]
    })
