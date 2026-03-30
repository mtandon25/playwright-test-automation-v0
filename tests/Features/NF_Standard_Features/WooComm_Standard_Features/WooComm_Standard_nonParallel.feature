@non_parallel @woocomm_standard_regression
Feature: verify WooComm Standard use cases - non parallel use cases

  Background:
    Given I setup "WooCommerce Standard" Store configuration

  @ws_3 @woocomm_standard_regression @woocomm_standard_sanity @standard_regression_qe2 @standard_sanity @woocomm_standard_hpos @NFQE-TC-986
  Scenario: Refunding full a Good buyer order on the WooComm Standard store

    Given I am a "std_good_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "processing" on WooComm standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    When I process the "full refund" from WooComm Standard Merchant Admin store
    Then I verify Refunded order details and status "refunded" on WooComm Admin store
    Then I verify WooComm buyer payment "refunded" status on Payment Gateway


  @ws_4 @woocomm_standard_regression @woocomm_standard_sanity @standard_sanity @NFQE-TC-987
  Scenario: Refunding partial a Good buyer order on the WooComm Standard store

    Given I am a "std_good_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "processing" on WooComm standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    When I process the "partial refund" from WooComm Standard Merchant Admin store
    Then I verify Refunded order details and status "processing" on WooComm Admin store
    Then I verify WooComm buyer payment "partial refunded" status on Payment Gateway



  @ws_5 @woocomm_standard_hpos @standard_regression_qe2 @woocomm_standard_regression @woocomm_standard_sanity @standard_sanity
  Scenario: Bad buyer places an order on the WooComm Standard store, when Automatically Void/Refund option <toggleStatus>

    Given I login to WooComm Admin account and "<toggleStatus>" Automatically Void or Refund option
    And I am a "std_bad_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "cancelled" on WooComm standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify WooComm buyer payment "success" status on Payment Gateway
    @NFQE-TC-985
    Examples:
    | toggleStatus |
    | Enabled      |
    @NFQE-TC-1254
    Examples:
    | toggleStatus |
    | Disabled     |


  @ws_6 @woocomm_standard_hpos @standard_regression_qe2 @woocomm_standard_regression @woocomm_standard_sanity @standard_sanity
  Scenario: Suspicious buyer places an order on the WooComm Standard store to verify NF status review to Fail, when Automatically Void/Refund option <toggleStatus>

    Given I login to WooComm Admin account and "<toggleStatus>" Automatically Void or Refund option
    And I am a "std_suspicious_buyer" at the WooComm standard store
    When I add an item to my cart and navigate to WooComm standard checkout
    And I place an order using "Credit Card" on WooComm standard store
    Then I verify the Thank you page on WooComm standard store
    Then I verify order details and status "on-hold" on WooComm standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "on-hold" on WooComm standard Admin store
    Then I verify WooComm buyer payment "success" status on Payment Gateway

    @NFQE-TC-983
    Examples:
    | toggleStatus |
    | Enabled      |
    @NFQE-TC-1253
    Examples:
    | toggleStatus |
    | Disabled     |