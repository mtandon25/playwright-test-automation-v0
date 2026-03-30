@shopify_standard_regression @standard_regression_qe2
Feature: verify Shopify Store use cases - parallel use cases

  Background:
    Given I setup "Shopify Standard" Store configuration

  @shopify_1 @standard_smoke @standard_regression_qe1 @yofiTest @NFQE-TC-935
  Scenario: Good buyer places an order on the Shopify store

    Given I am a "std_good_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_pass" and payment status "paid" on Shopify Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify order status flow for "paid" transaction on Shopify Admin store

  @shopify_2 @shopify_standard_sanity @standard_sanity @standard_smoke @standard_regression_qe1 @yofiTest @NFQE-TC-936
  Scenario: Bad buyer places an order on the Shopify store, when auto-cancel functionality is Enabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_fail" and payment status "voided" on Shopify Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"
    Then I verify order status flow for "voided" transaction on Shopify Admin store


  @shopify_4 @shopify_standard_sanity @standard_sanity @standard_smoke @standard_regression_qe1 @yofiTest @NFQE-TC-938
  Scenario: Suspicious buyer places an order on the Shopify store to verify NF status review to pass

    Given I am a "std_suspicious_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_review" and payment status "authorized" on Shopify Admin store
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "nofraud_review, nofraud_updated_pass" and payment status "paid" on Shopify Admin store
    Then I verify order status flow for "paid" transaction on Shopify Admin store


  @shopify_6 @shopify_standard_sanity @standard_sanity @standard_smoke @standard_regression_qe1 @NFQE-TC-942 @smallsmoke
  Scenario: Suspicious buyer places an order on the Shopify store to verify review to fail, when auto-cancel functionality is enabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_review" and payment status "authorized" on Shopify Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "nofraud_review, nofraud_updated_fail" and payment status "voided" on Shopify Admin store
    Then I verify order status flow for "voided" transaction on Shopify Admin store


  @shopify_7 @shopify_standard_sanity @standard_sanity @standard_smoke @standard_regression_qe1 @NFQE-TC-943 @smallsmoke
  Scenario: Refunding full a Good buyer order on the Shopify store

    Given I am a "std_good_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "WebUI"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_pass" and payment status "paid" on Shopify Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I process the "full refund" from Shopify Merchant Admin store
    Then I verify refunded order details and "full refund" status on Shopify Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"
    Then I verify order status flow for "refunded" transaction on Shopify Admin store


  @shopify_8 @shopify_standard_sanity @standard_sanity @standard_smoke @standard_regression_qe1 @NFQE-TC-944 @smallsmoke
  Scenario: Refunding partial a Good buyer order on the Shopify store

    Given I am a "std_good_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "WebUI"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_pass" and payment status "paid" on Shopify Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I process the "partial refund" from Shopify Merchant Admin store
    Then I verify refunded order details and "partial refund" status on Shopify Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"
    Then I verify order status flow for "partially refunded" transaction on Shopify Admin store


  # @shopify_9
  # Scenario: 9.0 Refunding partial a Good buyer Upsell & Cross Sell order on the Shopify store

  #   Given I am a "std_good_buyer" at the Shopify store
  #   When I add an item to my cart and navigate to Shopify store checkout
  #   And I place an order using "Credit Card" on Shopify store using "WebUI"
  #   Then I pay for order and cross sell discounted order and verify Thank you page on Shopify store
  #   Then I verify order details and status "nofraud_pass" and payment status "paid" on Shopify Admin store
  #   Then I verify the "captured" transaction details on NF Portal as "admin"
  #   Then I process the "partial refund" from Shopify Merchant Admin store
  #   Then I verify refunded order details and "partial refund" status on Shopify Admin store
  #   Then I verify the "refunded" transaction details on NF Portal as "admin"
  #   Then I verify order status flow for "Cross sell refunded" transaction on Shopify Admin store


  @shopify_10 @shopify_BOIPS @shopify_standard_sanity @standard_sanity @standard_regression_qe1 @NFQE-TC-940
  Scenario: Good buyer places an order on the Shopify store using Buy Order In Store and PickUp at Store option

    Given I am a "std_good_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "BOIPS" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_pass" and payment status "paid" on Shopify Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify order status flow for "paid" transaction on Shopify Admin store