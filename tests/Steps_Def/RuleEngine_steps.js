const {When, Then, Given} = require('@cucumber/cucumber')
require('dotenv').config()
const portalMethods = require('../../testMethods/Portal/portalMethods')
const { expect } = require('@playwright/test')

When('I navigate to the Rule Engine page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to the Rule Engine page")
    await portalMethods.openRE3(this.page)
})

When('I navigate to the Custom Overrides page', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I navigate to the Custom Overrides page")
    await portalMethods.openCustomOverride(this.page)
})

When('I click on the rule group {string}', {timeout: 100 * 1000}, async function (ruleGroup) {
    console.log("\n\n***Step***: I click on the rule group "+ruleGroup)
    await portalMethods.openRuleGroup(this.page, ruleGroup, this.context)
})

When('I create a new version for the rule group using the last version as the parent', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I create a new version for the rule group using the last version as the parent")
    await portalMethods.createRuleVersion(this.page, this.context, true)
})

When('I create a new version for the rule group', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I create a new version for the rule group")
    await portalMethods.createRuleVersion(this.page, this.context, false)
})

When('I modify the name of the {string}', {timeout: 100 * 1000}, async function (element) {
    console.log("\n\n***Step***: I modify the name of the " + element)
    await portalMethods.modifyName(this.page, this.context, element)
})

When('I delete the last cluster and {string} rules', {timeout: 100 * 1000}, async function (quantity) {
    console.log("\n\n***Step***: I delete the last cluster and rules")
    await portalMethods.deleteClusterAndRules(this.page, quantity)
})


When('I open the new version', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I open the new version")
    await portalMethods.openNewVersion(this.page, this.context)
})

When('I add a rule with a invalid condition', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I add a rule with a invalid condition")
    await portalMethods.addInvalidRule(this.page, this.context)
})

When('I verify that the error messages for the rule are visible', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I verify that the error messages for the rule are visible")
    await portalMethods.verifyErrorMessage(this.page, this.context)
})

When('I add a rule group', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I add a rule group")
    await portalMethods.addRuleGroup(this.page, this.context)
})

When('I remove the nested conditions', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I remove the nested conditions")
    await portalMethods.removeNestRules(this.page, this.context)
})

When('I update the {string} conditions', {timeout: 100 * 1000}, async function (conditions) {
    console.log("\n\n***Step***: I update the conditions")
    await portalMethods.updateConditions(this.page, this.context, parseInt(conditions, 10))
})

When('I rearrange the conditions', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I rearrange the conditions")
    await portalMethods.rearrangeConditions(this.page, this.context)
})

When('I nest rules with position {string} and {string}', {timeout: 100 * 1000}, async function (first, second) {
    console.log("\n\n***Step***: I nest rules")
    await portalMethods.nestRules(this.page, this.context, parseInt(first, 10), parseInt(second, 10))
})

When('I add {string} rules with {string} conditions', {timeout: 100 * 1000}, async function (quantity, conditions) {
    console.log("\n\n***Step***: I add a rule group")
    await portalMethods.addRule(this.page, this.context, parseInt(quantity, 10), parseInt(conditions, 10))
})

When('For the merchant {string} I set the integration {string} with the rule group {string}', {timeout: 100 * 1000}, async function (merchantName,integrationName,group) {
    console.log("\n\n***Step***: I set the rule on the integration")
    await portalMethods.setRuleOnIntegration(this.page, this.context, merchantName,integrationName,group)
})

When('I publish the rule', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I publish the rule")
    await portalMethods.publishRule(this.page, this.context)
})

Then('I delete a rule and a condition from a rule group', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I delete a custom rule")
    await portalMethods.deleteCustomRule(this.page, this.context)
})

Then ('I nest custom rules with position {string} and {string}', {timeout: 100 * 1000}, async function (rule1, rule2) {
    console.log("\n\n***Step***: I nest custom rules")
    await portalMethods.nestCustomRule(this.page, parseInt(rule1, 10), parseInt(rule2, 10))
})

Then ('I add {string} custom rules with {string} conditions', {timeout: 100 * 1000}, async function (rules, conditions) {
    console.log("\n\n***Step***: I add custom rules")
    await portalMethods.addCustomRule(this.page, parseInt(rules, 10), parseInt(conditions, 10))
})

Then('I verify that {string} rules were created with {string} conditions each', {timeout: 100 * 1000}, async function (rules, conditions) {
    console.log("\n\n***Step***: I publish the custom rule")
    await portalMethods.checkCustomRules(this.page, rules, conditions)
})

Then('I modify the name for the custom rule number {string}', async function (position) {
    console.log("\n\n***Step***: I modify the name for the custom rule number")
    await portalMethods.modifyCustomRule(this.page, position)
})

Then('I publish the custom rule', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I publish the custom rule")
    await portalMethods.publishCustomRule(this.page, this.context)
})

Then('I verify that the {string} rules got executed with {string} values', {timeout: 500 * 1000}, async function (numberOfRules, valuesType) {
    console.log("\n\n***********I verify the transaction details on NF Portal as a admin ***********")
    await this.page.setViewportSize({width: 1720, height: 1200})

    console.log("____________wait for time to verify updated status is 5 sec......._________")
    await this.page.waitForTimeout(5000)

    console.log("\n\n***********Go to page ***********")
    await this.page.goto(this.context.config.portalUrl)

    console.log("***Step***: I open the transaction index page")
    await portalMethods.openTransactionIndex(this.page)

    console.log("\n\n***Step***: I verify that the rules got executed")
    await portalMethods.verifyVersionDetails(this.page, numberOfRules, valuesType)
})
