@yofiTest
Feature: verify Shopify Store use cases - parallel use cases

  Background:
    Given I setup "Shopify YOFI Standard" Store configuration

  @shopify_yofi_1
  Scenario: Good buyer places an order on the Shopify store
    Given I am a "std_good_buyer" at the Shopify store
    And I place an order using "Credit Card" on Shopify store using "API"

  @shopify_yofi_2
  Scenario: Bad buyer places an order on the Shopify store, when auto-cancel functionality is Enabled
    Given I am a "std_bad_buyer" at the Shopify store
    And I place an order using "Credit Card" on Shopify store using "API"


  @shopify_yofi_3
  Scenario: Suspicious buyer places an order on the Shopify store to verify NF status review to pass
    Given I am a "std_suspicious_buyer" at the Shopify store
    And I place an order using "Credit Card" on Shopify store using "API"