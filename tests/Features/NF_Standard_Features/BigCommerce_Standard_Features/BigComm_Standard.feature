@bigcomm_standard_regression @standard_regression_qe2 @standard_regression_qe1
Feature: verify BigCommerce Standard use cases - parallel use cases

  Background:
    Given I setup "BigCommerce Standard" Store configuration

  @bs_1 @standard_smoke @NFQE-TC-1079
  Scenario: Good buyer places an order on the BigCommerce Standard store
    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    When I wait for time to get Payment Gateway status
    Then I verify buyer payment "success" status on Payment Gateway

  @bs_2 @bigcomm_standard_sanity @standard_sanity @standard_smoke @NFQE-TC-1080 @smallsmoke
  Scenario: Bad buyer places an order on the BigCommerce Standard store, when auto-cancel & auto-refund functionality is Enabled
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

  @bs_5 @bigcomm_standard_sanity @standard_sanity @standard_smoke @NFQE-TC-1083
  Scenario: Suspicious buyer places an order on the BigCommerce Standard store to verify NF status review to pass
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway

  @bs_7 @bigcomm_standard_sanity @standard_sanity @standard_smoke @NFQE-TC-1087 @smallsmoke
  Scenario: Suspicious buyer places an order on the BigCommerce Standard store to verify review to fail, when auto-cancel & auto-refund functionality is Enabled
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Enabled" Auto-Refund functionality settings
    # Then I "Enabled" Auto-Capture fucntionality settings
    Then I set "Cancelled" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "Refunded" on BigCommerce Standard Admin store
    Then I verify buyer payment "refunded" status on Payment Gateway

  @bs_9 @bigcomm_standard_sanity @standard_sanity @standard_smoke @NFQE-TC-1089 @smallsmoke
  Scenario: Refunding full a Good buyer order on the BigCommerce Standard store
    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I process the "full refund" from BigCommerce Standard Merchant Admin store
    Then I verify refunded order details and "Refunded" status on BigCommerce Standard Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"

  # @bs_10 @bs_recharge
  # Scenario: 10.0 Good buyer place an Recharge Order on the BigCommerce Standard store
  #   Given I am a "std_good_buyer" at the BigCommerce Standard store
  #   When I add a recharge item to my cart and navigate to BigCommerce Standard store checkout
  #   And I place an recharge product order as "std_good_buyer" using "Credit Card" on BigCommerce Standard store
  #   Then I verify recharge order Thank you page on BigCommerce Standard store
  #   Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
  #   Given I login to the portal as a "admin"
  #   When I open the transaction index page
  #   And I search for the transaction for the buyer
  #   Then I verify the transaction details for "std_good_buyer"
  #   And I verify the order type is "First Order"
  #   And I logout from the portal as a "admin"
#    Given I Get transaction details on Recharge
#    When I update the Charge Date of next order as today's Date
#    And I Get the Charge ID for the next order
#    And I process the Charge for the next order
#    Then I verify the "recurring" details on Recharge
#    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
#    Given I login to the portal as a "admin"
#    When I open the transaction index page
#    And I search for the transaction for the buyer
#    Then I verify the transaction details for "std_good_buyer"
#    And I verify the order type is "Recurring"
#    And I logout from the portal as a "admin"

  @bs_13 @bigcomm_standard_sanity @standard_sanity @NFQE-TC-1090
  Scenario: Refunding partial a Good buyer order on the BigCommerce Standard store
    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I process the "partial refund" from BigCommerce Standard Merchant Admin store
    Then I verify refunded order details and "Partially Refunded" status on BigCommerce Standard Admin store
    Then I verify the "refunded" transaction details on NF Portal as "admin"

  @bs_16 @NFQE-TC-1091
  Scenario: Good buyer places an order on the BigCommerce Standard store with chargeback protection on, and when the order is cancelled on the BigComm store BE, changeback protection is also cancelled for that transaction on the portal

    Given I am a "std_good_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify the "captured" transaction details on NF Portal as "admin"
    And I enable chargeback protection as "admin"
    When I wait for time to get Payment Gateway status
    Then I verify buyer payment "success" status on Payment Gateway
    When I "Canceled" the order on the BigCommerce store as "admin"
    Then I verify the "captured" transaction details on NF Portal as "admin"
    Then I verify as "admin" that chargeback protection is removed from the order on the portal
