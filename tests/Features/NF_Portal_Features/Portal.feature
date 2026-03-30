@portal_regression @non_parallel
Feature: Portal Testing

Background:
Given I setup "PORTAL" Store configuration

# @p_01
# Scenario: 1 Create Integration -> Post transaction -> Archrive -> Post transaction -> Unarchive -> Update -> Updated info. is present on the transaction
# Given I login to the portal as a "starter_plan_merchant"
# When I open the integration page
# And I create a new integration
# And I placed an order using the portal APIs for a "good_buyer_updateAPIkey"
# And I open the transaction index page
# And I search for the transaction for the buyer
# And I open the integration page 
# And I archive the integration
# Then I verify that the integration is archived
# And I open the transaction index page
# And I search for the transaction for the buyer
# Given I placed an order using the portal APIs for a "good_buyer_archivedintegration"
# When I open the integration page
# And I unarchive the integrations
# And I update the "integration name"
# And I placed an order using the portal APIs for a "good_buyer_updateAPIkey"
# And I open the transaction index page
# And I search for the transaction for the buyer
# And I open the integration page 
# And I archive the integration
# Then I verify that the integration is archived

# @p_02
# Scenario: 2 As a Merchant on the Portal, verify that the merchant can explore transaction search capabilities through different search methods on the portal
# Given I placed an order using the portal APIs for a "good_buyer"
# Given I login to the portal as a "admin"
# When I open the transaction index page
# And I search for the transaction for the buyer
# And I save the details for that transaction
# And I search for the transaction using the advance search options
# Then I verify the transaction details

# @p_03
# Scenario: 3 As a Merchant on the Portal, I verify that the top right dropdown on the username is working as expected and update the account details from the "My Accounts" page
# Given I login to the portal as a "starter_plan_merchant"
# When I open the settings page from the top right dropdown
# When I open the accounts page from the top right dropdown
# And I update the account first and last name
# Then I refresh the page and verify that the accounts details have been saved
# Then I logout from the portal as a "starter_plan_merchant"

# @p_04
# Scenario: 4 Verify General, Review, Notification, Advance and Billing settings page for a merchant
# Given I login to the portal as a "starter_plan_merchant"
# When I open the settings page
# And I navigate to Advance settings
# And I open the billing page
# And I open the settings page
# And I navigate to Genaral page
# And I open the settings page
# And I navigate to Review page
# And I open the settings page
# And I navigate to Notification page
# And I open the transaction index page

# @p_05
# Scenario: 5 Gmail Test
# Then I should see an email with subject "Activate Your NoFraud Account Now"

# @p_01
# Scenario: 1 As a portal admin remove the customer data from the transaction.
# Given I placed an order using the portal APIs for a "good_buyer"
# Given I login to the portal as a "admin"
# When I open the transaction index page
# And I search for the transaction for the buyer
# And I open the Admin options
# And I click on remove customer data button
# Then I verify all the customer data is removed from the transaction
# And I logout from the portal as a "admin"

# @p_03
# Scenario: 3 As a portal admin verify that all rules are triggered for a transaction.
# Given I placed an order using the portal APIs for a "good_buyer"
# Given I login to the portal as a "admin"
# When I open the transaction index page
# And I search for the transaction for the buyer
# And I open the processing logs section
# Then I verify all the rules are triggred

# @p_04
# Scenario: 4 As an internal worker verify that you can impersonate merchants.
# Given I login to the portal as a "admin"
# And I navigate to the customer page 
# And I search & open a merchant account
# And I click on the impersonate button
# And I change any account setting for the merchant
# And I click on done
# And I navigate to the customer page 
# And I search & open a merchant account
# Then I verify that a log is created in the Admin->history section for the merchant

# @p_05
# Scenario: 5 As a merchant verify that you can change the default payment method but are unable to remove it
# Given I login to the portal as a "starter_plan_merchant"
# When I open the billing page
# And I add a new payment method
# Then I verify that I change the default payment method but cannot remove it

# @p_08
# Scenario: 8 As a portal analyst/admin verify that you can create #hashtags and search for transactions using #hashtags.
# Given I placed an order using the portal APIs for a "good_buyer"
# Given I login to the portal as a "admin"
# When I open the transaction index page
# And I search for the transaction for the buyer
# And I enter the hashtags in the note section
# Then I verify that the #hashtages are searchable when searched from the global search and clickable

# @p_09
# Scenario: 9 As a merchant on a free plan place a transaction and verify that the transaction count, present on the billing page of the merchant’s account, decreases.
# Given I login to the portal as a "free_trial_merchant"
# When I open the billing page
# And I see the transaction count present
# And I placed an order using the portal APIs for a "good_buyer_transactioncount"
# Then I verify that the transaction count decreases on the billing page

# @p_10
# Scenario: 10 Register the new merchant with Starter Plan
# Given I visit the portal signup page
# When I login to the portal as a "new_merchant"
# And I open the billing page
# And I select the "Starter Plan"
# Then I verify that I signed up for the "Starter Plan"

# Scenario: 11 Register the new merchant with Emerging Plan
# Given I visit the portal signup page
# When I verify the new merchant account
# And I login to the portal as a "new_merchant"
# And I open the billing page
# And I select the "Emerging Plan"
# Then I verify that I signed up for the "Emerging Plan"

# Scenario: 12 Register the new merchant with Premium Plan
# Given I visit the portal signup page
# When I verify the new merchant account
# And I login to the portal as a "new_merchant"
# And I open the billing page
# And I select the "Premium Plan"
# Then I verify that I signed up for the "Premium Plan"

# Scenario: 13 Register the new merchant with Free Trial Plan
# Given I visit the portal signup page
# When I verify the new merchant account
# And I login to the portal as a "new_merchant"
# And I open the billing page
# And I select the "Free Trial Plan"
# Then I verify that I signed up for the "Free Trial Plan"

# Scenario: 14 Log in to portal as a CSR - level 1 and verify the details
# Given I login to the portal as a "CSR-level 1 employee"
# Then I verify that the portal is visible according to the access for "CSR-level 1 employee"

# Scenario: 15 Log in to portal as a CSR - level 2 and verify the details
# Given I login to the portal as a "CSR-level 2 employee"
# Then I verify that the portal is visible according to the access for "CSR-level 2 employee"

# Scenario: 16 Log in to portal as a CSR - level 3 and verify the details
# Given I login to the portal as a "CSR-level 3 employee"
# Then I verify that the portal is visible according to the access for "CSR-level 3 employee"

# Scenario: 17 Log in to portal as a CSR - Billing and verify the details
# Given I login to the portal as a "CSR-Billing employee"
# Then I verify that the portal is visible according to the access for "CSR-Billing employee"

# Scenario: 18 Log in to portal as a CSR - Manager and verify the details
# Given I login to the portal as a "CSR-Manager employee"
# Then I verify that the portal is visible according to the access for "CSR-Manager employee"

# Scenario: 19 Log in to portal as an admin and verify the details
# Given I login to the portal as a "admin"
# Then I verify that the portal is visible according to the access for "admin"

# Scenario: 20 Register a new sub admin for a merchant
# Given I login to the portal as a "starter_plan_merchant"
# When I open the sub user page
# And I send an invite for the sub admin user
# And I logout from the portal as a "admin"
# And accept the invite for the sub admin user
# And I login to the portal as a "sub_admin_merchant"
# Then I verify that the portal is visible according to the access for "sub_admin_merchant"

# Scenario: 21 Register a new agent for a merchant
# Given I login to the portal as a "starter_plan_merchant"
# When I open the sub user page
# And I send an invite for the sub admin user
# And I logout from the portal as a "admin"
# And accept the invite for the sub admin user
# And I login to the portal as a "agent_merchant"
# Then I verify that the portal is visible according to the access for "agent_merchant"

# Scenario: 22 Register a new limited agent for a merchant
# Given I login to the portal as a "starter_plan_merchant"
# When I open the sub user page
# And I send an invite for the sub admin user
# And I logout from the portal as a "admin"
# And accept the invite for the sub admin user
# And I login to the portal as a "limited_agent_merchant"
# Then I verify that the portal is visible according to the access for "limited_agent_merchant"






