@shopify_standard_regression @non_parallel @standard_regression_qe2 @standard_regression_qe1 @standard_sanity @shopify_standard_sanity
Feature: verify Shopify Store use cases - non parallel use cases

  Background:
    Given I setup "Shopify Standard" Store configuration

  @shopify_3 @NFQE-TC-937
  Scenario: Bad buyer buyer places an order on the Shopify store, when auto-cancel functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Auto-Cancel functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_fail" and payment status "authorized" on Shopify Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify order status flow for "authorized" transaction on Shopify Admin store


  @shopify_5 @NFQE-TC-939
  Scenario: Suspicious buyer places an order on the Shopify store to verify review to fail, when auto-cancel functionality is disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Auto-Cancel functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the Shopify store
    When I add an item to my cart and navigate to Shopify store checkout
    And I place an order using "Credit Card" on Shopify store using "API"
    Then I verify the Thank you page on Shopify store
    Then I verify order details and status "nofraud_review" and payment status "authorized" on Shopify Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "nofraud_review, nofraud_updated_fail" and payment status "authorized" on Shopify Admin store
    Then I verify order status flow for "authorized" transaction on Shopify Admin store