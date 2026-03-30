@non_parallel
Feature: verify Magento Connect Standard order placing with - parallel use cases

  Background:
    Given I setup "Magento Standard" Store configuration

  @ms_1
  Scenario: 1.0 Good buyer places an order on the Magento Connect Standard store
    Given I login to the Magento Connect Admin account
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_good_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "processing" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the "captured" transaction details on NF Portal as "admin"
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     |
      | Credit Card (Braintree)         | Auth          | Enabled           | captured       |
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth          | Enabled           | captured       |
      | Credit Card (Braintree)         | Auth & Capture| Enabled           | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Enabled           | captured       |

  @ms_2
  Scenario: 2.0 Bad buyer places an order on the Magento Connect Standard store, when auto-refund and auto-cancel functionality is disabled
    Given I login to the Magento Connect Admin account
    Then I "Disabled" Auto-cancel and "Disabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_bad_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "fraud" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the "captured" transaction details on NF Portal as "admin"
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     |
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       |


  @ms_3
  Scenario: 3.0 Suspicious buyer places an order on the Magento Connect Standard store to verify NF status review to pass
    Given I login to the Magento Connect Admin account
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_suspicious_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "holded" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the transaction details and update the status from review to "Pass" on NF Portal as "admin"
    Then I verify the NF updated order status as "processing" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus2>" status on Payment Gateway
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     | authorized     |
      | Credit Card (Braintree)         | Auth          | Enabled           | authorized     | captured       |

    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     | authorized     |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth          | Enabled           | authorized     | captured       |
      | Credit Card (Braintree)         | Auth & Capture| Enabled           | captured       | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Enabled           | captured       | captured       |

  # Since both braintree and auth.net orders cannot be refunded(partial or full) these 2 scenarios need to be executed manually
  # @ms_4 @magento_standard_sanity @standard_sanity
  # Scenario: 4.1 Refunding full a Good buyer order on the Magento Connect Standard store
  #   Given I am a "std_good_buyer" at the Magento standard store
  #   When I add an item to my cart and navigate to Magento standard checkout
  #   And I place order using "<PaymentMethod>" on Magento standard store
  #   Then I verify the Thank you page on Magento standard store
  #   Then I verify order details and status "processing" on Magento standard Admin store
  #   Then I verify the "captured" transaction details on NF Portal as "admin"
  #   Then I process the "full refund" from Magento Connect Merchant Admin store
  #   And I verify "refunded" order details and status "closed" on Magento Connect Admin store
  #   Examples:
  #    | PaymentMethod                   |
  #    | Credit Card (Braintree)         |
  #    | Credit Card (Authorize.Net CIM) |


  # @ms_5 @magento_standard_sanity @standard_sanity
  # Scenario: 5.1 Refunding partial a Good buyer order on the Magento Connect Standard store

  #   Given I am a "std_good_buyer" at the Magento standard store
  #   When I add 2 items to my cart and navigate to Magento standard checkout
  #   And I place order using "<PaymentMethod>" on Magento standard store
  #   Then I verify the Thank you page on Magento standard store
  #   Then I verify order details and status "processing" on Magento standard Admin store
  #   Then I verify the "captured" transaction details on NF Portal as "admin"
  #   Then I process the "partial refund" from Magento Connect Merchant Admin store
  #   And I verify "partially refunded" order details and status "pending" on Magento Connect Admin store
  #   Examples:
  #    | PaymentMethod                   |
  #    | Credit Card (Braintree)         |
  #    | Credit Card (Authorize.Net CIM) |