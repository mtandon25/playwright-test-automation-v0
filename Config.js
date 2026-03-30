const config = {
  BIGCOMMERCE: JSON.parse(process.env.BIGCOMM_STD || '{}'),
  SHOPIFY: JSON.parse(process.env.SHOPIFY_STD || '{}'),
  WOOCOMMERCE: JSON.parse(process.env.WOOCOMM_STD_HPOS || '{}'),
  PORTAL: JSON.parse(process.env.PORTAL || '{}'),
  PAYPAL: JSON.parse(process.env.PAYPAL || '{}'),
  BRAINTREE: JSON.parse(process.env.BRAINTREE || '{}'),
  NMI: JSON.parse(process.env.NMI || '{}'),
  AUTH_NET: JSON.parse(process.env.AUTH_NET || '{}'),
  STRIPE: JSON.parse(process.env.STRIPE || '{}'),
  NFAPI: JSON.parse(process.env.NFAPI || '{}'),
  SHOPIFY_YOFI: JSON.parse(process.env.SHOPIFY_YOFI || '{}')
};

//console.log("Loaded config:", JSON.stringify(config, null, 2));

module.exports = { config };
