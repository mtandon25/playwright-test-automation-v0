const {When, Then, Given} = require('@cucumber/cucumber')
require('dotenv').config()
const portalMethods = require('../../testMethods/Portal/portalMethods')
const nfapiMethods = require('../../testMethods/nfapi')
const { expect } = require('@playwright/test')

Given('I setup the json for portal API with:', {timeout: 100 * 1000}, async function (table) {
    console.log("\n\n***Step***: I setup the json for portal API")
    await nfapiMethods.jsonSetup(this.page,this.context,table)
})

When('I place an order using the postman API and verify the response', {timeout: 100 * 1000}, async function () {
    console.log("\n\n***Step***: I place an order using the postman API and verify the response")
    await portalMethods.placeAPIOrder(this.page, this.context)
})

Then('I verify the transaction status using api requests {string}', {timeout: 100 * 1000}, async function (apiName) {
    console.log("\n\n***Step***: I verify the transaction status using api requests")
    await portalMethods.verifyTransactionStatus_usingAPI(this.page, this.context,apiName)
})