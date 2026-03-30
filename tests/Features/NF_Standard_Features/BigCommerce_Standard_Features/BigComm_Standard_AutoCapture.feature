@BigCommAutoCapture
Feature: verify BigCommerce Standard use cases - Auto Capture use cases

  Background:
    Given I setup "BigCommerce Standard" Store configuration
  
  @bs_17
  Scenario: 17.0 A suspicious buyer places an order on the BigCommerce Standard store to verify that the review to fail, when auto-capture is Disabled and Auto Refund and Auto cancel are enabled
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Enabled" Auto-Refund functionality settings
    Then I "Disabled" Auto-Capture fucntionality settings
    Then I set "Cancelled" for Fail order status settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "Cancelled" on BigCommerce Standard Admin store
    Then I verify buyer payment "refunded" status on Payment Gateway

  @bs_18
  Scenario: 18.0 Suspicious buyer places an order on the BigCommerce Standard store to verify review fails, when auto-capture is enabled Auto Refund is disabled and Auto cancel is enabled
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Cancel functionality settings
    Then I "Disabled" Auto-Refund functionality settings
    Then I set "Cancelled" for Fail order status settings
    Then I "Enabled" Auto-Capture fucntionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "Cancelled" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway

  @bs_19
  Scenario: 19.0 Suspicious buyer places an order on the BigCommerce Standard store to verify review to pass, when auto-capture is Disabled
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Disabled" Auto-Capture fucntionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "Awaiting Payment" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway

  @bs_20
  Scenario: 20.0 Suspicious buyer places an order on the BigCommerce Standard store to verify the review to pass, when auto-capture is enabled
    Given I login to the portal as a "merchant"
    When I open the settings page
    And I navigate to Advance settings
    When I select Integration for the Standard store
    Then I "Enabled" Auto-Capture fucntionality settings
    And I logout from the portal as a "merchant"
    Given I am a "std_suspicious_buyer" at the BigCommerce Standard store
    When I add an item to my cart and navigate to BigCommerce Standard store checkout
    And I place order using "Credit Card" on BigCommerce Standard store
    Then I verify the Thank you page on BigCommerce Standard store
    Then I verify order details and status "Manual Verification Required" on BigCommerce Standard Admin store
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "Awaiting Fulfillment" on BigCommerce Standard Admin store
    Then I verify buyer payment "success" status on Payment Gateway

