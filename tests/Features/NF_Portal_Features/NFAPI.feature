@nfapi_regression @non_parallel
Feature: NFAPI Testing

Background:
Given I setup "PORTAL" Store configuration

@nfapi_1
Scenario Outline: As a direct API user, I want to know if I can status the "enrich" details in the Transaction direct API
Given I setup the json for portal API with:
|Path       |Value                       |
|nfToken    |NFAPI:dkim_merchant_api_key |
|enrich     |<status>                    |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Examples:
|status   |
|<remove> |
|true     |
|false    |

@nfapi_2
Scenario: 2 Verify that you get portal transaction status either by portal transaction id or by transaction invoice number using postman requests
Given I setup the json for portal API with:
|Path                |Value                       |
|nfToken             |NFAPI:dkim_merchant_api_key |
|order.invoiceNumber |random                      |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Then I verify the transaction status using api requests "<name>"
Examples:
|name                  |
|status_url_or_invoice |
|status_by_url         |
|status_by_invoice     |

# @nfapi_3
# Scenario: 3 Post an order using postman with a valid US address without apartment number and verify that metadata and analysis for billing and shipping address is present in the Data and result section
# Given I setup the json for portal API with:
# |Path                |Value                         |
# |nfToken             |NFAPI:dkim_merchant_api_key   |
# |order.invoiceNumber |random                        |
# |billing_address     |<billing>                     |
# |shipping_address    |<shipping>                    |
# Then I place an order using the postman API and verify the response
# Given I login to the portal as a "admin"
# When I open the transaction index page
# When I search for the transaction for the buyer
# Then I verify the transaction details for the postman order
# Then I verify the data and result section for "billing_address_normalized" is "<billing_normalized>"
# Then I verify the data and result section for "shipping_address_normalized" is "<shipping_normalized>"
# Examples:
# |billing                              |shipping                             |billing_normalized |shipping_normalized |
# |NFAPI:dvp_code_d_address_without_apt |NFAPI:dvp_code_d_address_without_apt |true               |true                |
# |NFAPI:dvp_code_y_address_valid_apt   |NFAPI:ca_address                     |true               |false               |
# |NFAPI:ca_address                     |NFAPI:dvp_code_y_address_valid_apt   |false              |true                |
# |NFAPI:ca_address                     |NFAPI:ca_address                     |false              |false               |
# |NFAPI:dvp_code_n_address_invalid     |NFAPI:dvp_code_n_address_invalid     |false              |false               |
# |NFAPI:dvp_code_s_address_invalid_apt |NFAPI:dvp_code_y_address_valid_apt   |true               |true                |
# |NFAPI:dvp_code_y_address_valid_apt   |NFAPI:dvp_code_s_address_invalid_apt |true               |true                |
# |NFAPI:dvp_code_s_address_invalid_apt |NFAPI:dvp_code_s_address_invalid_apt |true               |true                |
# |NFAPI:dvp_code_y_address_valid_apt   |NFAPI:dvp_code_y_address_valid_apt   |true               |true                |

@nfapi_4
Scenario: 4 Verify that submitting an empty CVV code will throw an error, "CVV Result Code must be exactly one uppercase alphanumeric character.", "CVV Result Code isn't uppercase alphanumberic.”
Given I setup the json for portal API with:
|Path                |Value                       |
|nfToken             |NFAPI:dkim_merchant_api_key |
|order.invoiceNumber |random                      |
|cvvResultCode       |<code>                      |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Examples:
|code   |
|<empty>|
|<null> |
|Abc    |
|Y      |

@nfapi_5
Scenario: 5 Verify MaxMind and First Atlantic Commerce data for a transaction is visible in the portal
Given I setup "BigCommerce Standard" Store configuration
Given I am a "std_good_buyer" at the BigCommerce Standard store
When I add an item to my cart and navigate to BigCommerce Standard store checkout
And I place order using "Credit Card" on BigCommerce Standard store
Then I verify the Thank you page on BigCommerce Standard store
Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
Then I verify the "captured" transaction details on NF Portal as "admin"
Given I setup "PORTAL" Store configuration
Given I setup the json for portal API with:
|Path                |Value                         |
|nfToken             |NFAPI:stdBigcomm_auto_api_key |
|order.invoiceNumber |invoice:random                        |
|cvvResultCode       |<cvv>                         |
|avsResultCode       |<avs>                         |
|customerIP          |<ipaddress>                   |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Then I verify the data and result section for "IP_Address" is "<status>"
Then I verify the data and result section for "Device_Check" is "<status>"
Then I verify the data and result section for "FAC" is "<status>"
Examples:
|status |cvv      |avs      |ipaddress |
|true   |<remove> |<remove> |ip:same   |
|false  |Y        |Z        |ip:random |

@nfapi_6
Scenario: 6 Verify that the when we do mutli search then the result returned should not be based CC details
Given I setup the json for portal API with:
|Path                          |Value                       |
|nfToken                       |NFAPI:dkim_merchant_api_key |
|order.invoiceNumber           |invoice:random              |
|customerIP                    |ip:random                   |
|customer.email                |email:random                |
|billing_address               |billing:random              |
|shipping_address              |shipping:random             |
|payment.creditCard.cardNumber |payment:card1111            |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Then I logout from the portal as a "admin"
Given I setup the json for portal API with:
|Path                          |Value                       |
|nfToken                       |NFAPI:dkim_merchant_api_key |
|order.invoiceNumber           |invoice:random              |
|customerIP                    |<ipaddress>                 |
|customer.email                |<email>                     |
|billing_address               |<billing>                   |
|shipping_address              |<shipping>                  |
|payment.creditCard.cardNumber |<payment>                   |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Then I click on the mutli-search button and I verify that transactions should "<status>" in the search results
Examples:
|ipaddress |email        |billing        |shipping        |payment          |status     |
|ip:same   |email:same   |billing:same   |shipping:same   |payment:card4444 |appear     |
|ip:random |email:random |billing:random |shipping:random |payment:same     |not appear |

@nfapi_7
Scenario: 7 Verify that if invalid/valid device data is present in a transaction with the "app" key then the NFAPI should allow merchant to post the transaction for screening and the device data should not be/ should be visible in Portal
Given I setup "BigCommerce Standard" Store configuration
Given I am a "std_good_buyer" at the BigCommerce Standard store
When I add an item to my cart and navigate to BigCommerce Standard store checkout
And I place order using "Credit Card" on BigCommerce Standard store
Then I verify the Thank you page on BigCommerce Standard store
Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
Then I verify the "captured" transaction details on NF Portal as "admin"
Given I setup "PORTAL" Store configuration
Given I setup the json for portal API with:
|Path                |Value                         |
|nfToken             |NFAPI:stdBigcomm_auto_api_key |
|order.invoiceNumber |invoice:random                |
|customerIP          |ip:same                       |
|device              |<device>                      |
Then I place an order using the postman API and verify the response
Given I login to the portal as a "admin"
When I open the transaction index page
When I search for the transaction for the buyer
Then I verify the transaction details for the postman order
Then I verify the data and result section for "Device_Check" is "true"
Examples:
|device            |
|sessionID_inavlid |
|multiKey_invalid  |
|sessionID_valid   |
|multiKey_valid    |
|device_notObject  |
|<empty_object>    |
|<null>            |
|userAgent_valid   |