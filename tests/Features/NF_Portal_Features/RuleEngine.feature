@ruleEngine_regression
Feature: Rule Engine Testing

Background:
Given I setup "PORTAL" Store configuration

@r_01 @rule_engine
Scenario: 1 As a Rules Admin on Portal, add a rule group with a new version, with cluster and rules in it, including nested rules, add a flag, add a tag, publish the version and validate the rule version execution on transaction logs.
Given I login to the portal as a "admin"
When I navigate to the Rule Engine page
And I click on the rule group "CAB Testing"
And I create a new version for the rule group
And I open the new version
And I add a rule group
And I add "1" rules with "3" conditions
# And I nest rules with position "1" and "2"
Then I publish the rule
And For the merchant "engineering-qe-testing+ruletesting@nofraud.com" I set the integration "Automation Rule Testing" with the rule group "CAB Testing"
Then I post transaction using the "default" rule version using APIs
Then I verify that the "1" rules got executed with "default" values

@r_02 @rule_engine
Scenario: 2 As a Rules Admin on Portal, modify names for a rule group, version, cluster, and rule. Rearrange conditions, update rule conditions, remove nested conditions, publish and validate the effect on transaction.
Given I login to the portal as a "admin"
When I navigate to the Rule Engine page
And I click on the rule group "CAB Testing"
And I create a new version for the rule group using the last version as the parent
And I open the new version
And I modify the name of the "Cluster"
And I modify the name of the "Rule"
# And I remove the nested conditions
And I rearrange the conditions
And I update the "3" conditions
Then I publish the rule
And For the merchant "engineering-qe-testing+ruletesting@nofraud.com" I set the integration "Automation Rule Testing" with the rule group "CAB Testing"
Then I post transaction using the "updated" rule version using APIs
Then I verify that the "1" rules got executed with "updated" values

@r_03 @rule_engine
Scenario: 3 As a Rules Admin on Portal, delete a cluster and rule from an existing rule group, publish it and validate the effect on transaction.
Given I login to the portal as a "admin"
When I navigate to the Rule Engine page
And I click on the rule group "CAB Testing"
And I create a new version for the rule group
And I open the new version
And I add a rule group
And I add "1" rules with "1" conditions
And I add a rule group
And I add "1" rules with "1" conditions
Then I publish the rule
When I navigate to the Rule Engine page
And I click on the rule group "CAB Testing"
And I create a new version for the rule group using the last version as the parent
And I open the new version
And I delete the last cluster and "1" rules
Then I publish the rule
And For the merchant "engineering-qe-testing+ruletesting@nofraud.com" I set the integration "Automation Rule Testing" with the rule group "CAB Testing"
Then I post transaction using the "default" rule version using APIs
Then I verify that the "1" rules got executed with "default" values

@r_04 @rule_engine
Scenario: 4 On the portal, as an admin, verify that errors messages are visible when the user tries to publish rules with incomplete information
Given I login to the portal as a "admin"
When I navigate to the Rule Engine page
And I click on the rule group "CAB Testing"
And I create a new version for the rule group
And I open the new version
And I add a rule group
And I add a rule with a invalid condition
Then I verify that the error messages for the rule are visible

@rco_01
Scenario: 1 As a portal admin, delete a rule and a condition from an existing merchant rule group, publish it.
Given I login to the portal as a "admin"
When I navigate to the Custom Overrides page
And I delete a rule and a condition from a rule group
Then I publish the custom rule

@rco_02
Scenario: 2 On the portal, as an admin, create 2 or more rules having 5 conditions each, including nested rules, and publish.
Given I login to the portal as a "admin"
When I navigate to the Custom Overrides page
And I add "1" custom rules with "5" conditions
And I nest custom rules with position "1" and "2"
Then I publish the custom rule
And I add "1" custom rules with "5" conditions
And I nest custom rules with position "1" and "2"
And I publish the custom rule
Then I verify that "2" rules were created with "5" conditions each

@rco_03
Scenario: 3 On the portal, as an admin, modify names for a rule. Rearrange conditions, update rule conditions, remove nested conditions, publish.
Given I login to the portal as a "admin"
When I navigate to the Custom Overrides page
And I add "1" custom rules with "5" conditions
And I publish the custom rule
And I modify the name for the custom rule number "1"
And I nest custom rules with position "1" and "2"
And I rearrange the conditions
# And I update custom rule conditions
# And I remove nested conditions
And I publish the custom rule
# Then I verify that the custom rules were updated correctly
