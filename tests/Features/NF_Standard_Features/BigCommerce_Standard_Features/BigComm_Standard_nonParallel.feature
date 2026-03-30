@bigcomm_standard_regression @non_parallel @standard_regression_qe2 @standard_regression_qe1 @standard_sanity @bigcomm_standard_sanity
Feature: verify BigCommerce Standard Store use cases - non parallel use cases

  Background:
    Given I setup "BigCommerce Standard" Store configuration

  @bs_3 @NFQE-TC-1081
  Scenario: Bad buyer buyer places an order on the BigCommerce Standard store, when auto-cancel Enabled & auto-refund functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Disabled" Auto-Refund functionality settings
    Then I set "Cancelled" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Cancelled" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    When I wait for time to get Payment Gateway status
    Then I verify buyer payment "success" status on Payment Gateway


  @bs_4 @NFQE-TC-1082
  Scenario: Bad buyer buyer places an order on the BigCommerce Standard store, when auto-cancel & auto-refund functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Auto-Cancel functionality settings
    Then I "Disabled" Auto-Refund functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify buyer payment "success" status on Payment Gateway


  @bs_6 @NFQE-TC-1086
  Scenario: Suspicious buyer places an order on the BigCommerce Standard store to verify review to fail,  when auto-cancel & auto-refund functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Auto-Cancel functionality settings
    Then I "Disabled" Auto-Refund functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway


  @bs_8 @NFQE-TC-1088
  Scenario: Suspicious buyer places an order on the BigCommerce Standard store to verify review to fail, when auto-cancel Enabled & auto-refund functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Disabled" Auto-Refund functionality settings
    Then I set "Cancelled" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "Cancelled" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway


  @bs_11 @NFQE-TC-1084
  Scenario: Good buyer place an order on the BigCommerce Standard store using cash on delivery option, when Allow CreditCard only functionality is Enabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Allow CreditCard only functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Cash on Delivery" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Skipped due to non-CC order" on BigCommerce Standard Admin store


  @bs_12 @NFQE-TC-1085
  Scenario: Good buyer place an order on the BigCommerce Standard store using cash on delivery option, when Allow CreditCard only functionality is Disabled

    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Allow CreditCard only functionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Cash on Delivery" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"

  @bs_14 @NFQE-TC-1092
  Scenario: Bad buyer places an order on the BigCommerce Standard store, when auto-cancel & auto-refund functionality is Enabled and Fail order status is set to cancelled
    
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Enabled" Auto-Refund functionality settings
    Then I set "Cancelled" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Refunded" on BigCommerce Standard Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"
    When I wait for time to get Payment Gateway status
    Then I verify buyer payment "refunded" status on Payment Gateway

  @bs_15 @NFQE-TC-1465
  Scenario: Bad buyer places an order on the BigCommerce Standard store, when auto-cancel & auto-refund functionality is Enabled and Fail order status is set to declined
    
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Enabled" Auto-Refund functionality settings
    Then I set "Declined" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_bad_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Declined" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    When I wait for time to get Payment Gateway status
    Then I verify buyer payment "success" status on Payment Gateway
