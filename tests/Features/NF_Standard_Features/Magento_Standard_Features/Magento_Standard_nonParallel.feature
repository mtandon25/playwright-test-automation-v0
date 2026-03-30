Feature: verify Magento Connect Standard use cases - non parallel use cases

  Background:
    Given I setup "Magento Standard" Store configuration

  @ms_6
  Scenario: 6.0 Suspicious buyer places an order on the Magento Connect Standard store to verify review to fail, when auto-refund and auto-cancel functionality is disabled
    Given I login to the Magento Connect Admin account
    Then I "Disabled" Auto-cancel and "Disabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_suspicious_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store 
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "holded" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "fraud" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus2>" status on Payment Gateway
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     | authorized     |
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     | authorized     |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       | captured       |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       | captured       |

  @ms_7
  Scenario: 7.0 Suspicious buyer places an order on the Magento Connect Standard store to verify review to fail, when auto-refund and auto-cancel functionality is enabled
    Given I login to the Magento Connect Admin account
    Then I "Enabled" Auto-cancel and "Enabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_suspicious_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "holded" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "canceled" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus2>" status on Payment Gateway
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     | voided         |
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     | voided         |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       | voided         |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       | voided         |


  @ms_8
  Scenario: 8.0 Bad buyer buyer places an order on the Magento Connect Standard store, when auto-refund and auto-cancel functionality is enabled
    Given I login to the Magento Connect Admin account
    Then I "Enabled" Auto-cancel and "Enabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_bad_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "canceled" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the "captured" transaction details on NF Portal as "admin"
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | 
      | Credit Card (Braintree)         | Auth          | Disabled          | voided         | 
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | 
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | voided         | 
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured         | 
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | voided         | 

  @ms_9
  Scenario: 9.0 Suspicious buyer places an order on the Magento Connect Standard store to verify review to fail, when auto-refund disabled and auto-cancel functionality is enabled
    Given I login to the Magento Connect Admin account
    Then I "Enabled" Auto-cancel and "Disabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_suspicious_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "holded" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the transaction details and update the status from review to "Fail" on NF Portal as "admin"
    Then I verify the NF updated order status as "fraud" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus2>" status on Payment Gateway
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      | Credit Card (Braintree)         | Auth          | Disabled          | authorized     | voided         |

    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | GatewayStatus2 |
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | authorized     | voided         |
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured       | captured         |
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | captured       | voided         |

  @ms_10
  Scenario: 10.0 Bad buyer buyer places an order on the Magento Connect Standard store, when auto-refund disabled and auto-cancel functionality is enabled
    Given I login to the Magento Connect Admin account
    Then I "Enabled" Auto-cancel and "Disabled" Auto-refund functionality on Magento Connect Admin NF settings
    Then I setup the gateway "<PaymentMethod>" as "<PaymentIntent>"
    Then I "<AutoCaptureStatus>" Auto-capture functionality on Magento Connect Admin NF settings
    Given I am a "std_bad_buyer" at the Magento standard store
    When I add an item to my cart and navigate to Magento standard checkout
    And I place order using "<PaymentMethod>" on Magento standard store
    Then I verify the Thank you page on Magento standard store
    Then I verify order details and status "canceled" on Magento standard Admin store
    Then I verify the magento order details and "<PaymentMethod>" payment "<GatewayStatus1>" status on Payment Gateway
    Then I verify the "captured" transaction details on NF Portal as "admin"
    
    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | 
      | Credit Card (Braintree)         | Auth          | Disabled          | voided         | 

    @magento_standard_regression
    Examples:
      | PaymentMethod                   | PaymentIntent | AutoCaptureStatus | GatewayStatus1 | 
      # | Credit Card (Authorize.Net CIM) | Auth          | Disabled          | voided         | 
      | Credit Card (Braintree)         | Auth & Capture| Disabled          | captured         | 
      # | Credit Card (Authorize.Net CIM) | Auth & Capture| Disabled          | voided         |