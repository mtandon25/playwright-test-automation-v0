@woocomm_standard_regression @standard_regression_qe2
Feature: verify WooComm Standard order placing with - parallel use cases

  Background:
    Given I setup "WooCommerce Standard" Store configuration

  @ws_1 @ws_std_good_buyer @woocomm_standard_hpos @NFQE-TC-982 @smallsmoke
  Scenario: Good buyer places an order on the WooComm Standard store

    Given I am a "std_good_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "processing" on WooComm standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify WooComm buyer payment "success" status on Payment Gateway


  @ws_2 @woocomm_standard_sanity @standard_sanity @woocomm_standard_hpos @NFQE-TC-984
  Scenario: Suspicious buyer places an order on the WooComm Standard store to verify NF status review to pass

    Given I am a "std_suspicious_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "on-hold" on WooComm standard Admin store
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "on-hold" on WooComm standard Admin store
    Then I verify WooComm buyer payment "success" status on Payment Gateway
