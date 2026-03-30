const {expect} = require('@playwright/test')
const fs = require('fs')
const chkoutData = require("../../testData/chkoutData.json");
const commonMethods = require("../commonMethods");


class bigCommStore_UserAccounts {

    async bigCommStore_createUserAccount(page, context, accountType) {
        console.log("Step Method :: bigCommStore_createUserAccount")

        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let uType = checkoutDynamicData.userType
        let index = chkoutData.findIndex(item => item.UserType === uType)
        const firstName = commonMethods.generateRandomText(5)
        const lastName =  commonMethods.generateUserLastName(uType)
        const newLoggedInUserEmail = commonMethods.generateRandomEmail(7, uType)
        let newCustomerAddress

        if(accountType === "required address fields") {
            newCustomerAddress =  [{
                "address1": chkoutData[index].Address,
                "city": chkoutData[index].City,
                "country_code": chkoutData[index].CountryCode,
                "first_name": firstName,
                "last_name": lastName,
                "postal_code": chkoutData[index].Zip,
                "state_or_province": chkoutData[index].State
            }]
        } else if(accountType === "no address fields") {
            newCustomerAddress =  []
        } else if(accountType === "multiple addresses fields" || accountType === "delete one of address fields") {
            newCustomerAddress =  [
                {
                    "address1": chkoutData[index].Address,
                    "address2": chkoutData[index].Apt,
                    "city": chkoutData[index].City,
                    "company": chkoutData[index].Company,
                    "country_code": chkoutData[index].CountryCode,
                    "first_name": firstName,
                    "last_name": lastName,
                    "phone": chkoutData[index].PhoneNumber,
                    "postal_code": chkoutData[index].Zip,
                    "state_or_province": chkoutData[index].State
                },
                {
                    "address1": chkoutData[index].Address1,
                    "address2": chkoutData[index].Apt1,
                    "city": chkoutData[index].City1,
                    "company": chkoutData[index].Company,
                    "country_code": chkoutData[index].CountryCode,
                    "first_name": firstName,
                    "last_name": lastName,
                    "phone": chkoutData[index].PhoneNumber,
                    "postal_code": chkoutData[index].Zip1,
                    "state_or_province": chkoutData[index].State
                }
            ]
        } else {
            newCustomerAddress =  [{
                "address1": chkoutData[index].Address,
                "address2": chkoutData[index].Apt,
                "city": chkoutData[index].City,
                "company": chkoutData[index].Company,
                "country_code": chkoutData[index].CountryCode,
                "first_name": firstName,
                "last_name": lastName,
                "phone": chkoutData[index].PhoneNumber,
                "postal_code": chkoutData[index].Zip,
                "state_or_province": chkoutData[index].State
            }]
        }


        const newCustomerData = [
            {
                "email": newLoggedInUserEmail,
                "first_name": firstName,
                "last_name": lastName,
                "company": chkoutData[index].Company,
                "phone": chkoutData[index].PhoneNumber,
                "addresses": newCustomerAddress,
                "authentication": {
                    "force_password_reset": false,
                    "new_password": chkoutData[index].customerPassword
                }
            }
        ]
        const createUserResponse = await page.request.post(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/customers`, {
            headers: {
                Accept: 'application/json',
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            },
            data: newCustomerData
        })

        await expect(createUserResponse.status()).toBe(200)
        const bigcommNewLoggedInUserInfo = await createUserResponse.json()

        checkoutDynamicData.email = newLoggedInUserEmail
        checkoutDynamicData.loggedInUserAccountType = accountType

        fs.writeFileSync(context.dynamicJson, JSON.stringify({
            ...checkoutDynamicData,
            newCustomerAddress,
            bigcommNewLoggedInUserInfo
        }, null, 2))
    }

    async deleteUserAccount_bigcommerce(page, context) {
        console.log("Step Method :: deleteUserAccount_bigcommerce")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const customer_id = checkoutDynamicData?.bigcommNewLoggedInUserInfo?.data[0]?.id
        const deleteUserResponse = await page.request.delete(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/customers?id:in=${customer_id}`, {
            headers: {
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            }
        })
        await expect(deleteUserResponse.status()).toBe(204)
    }


    async deleteCustomerAccountAddress_bigcommerce(page, context) {
        console.log("Step Method :: deleteCustomerAccountAddress_bigcommerce")
        const checkoutDynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        const address_id = checkoutDynamicData?.bigcommNewLoggedInUserInfo?.data[0]?.addresses[0]?.id

        const deleteCustomerAddressResponse = await page.request.delete(`https://api.bigcommerce.com/stores/${context.config.storeHash}/v3/customers/addresses?id:in=${address_id}`, {
            headers: {
                "Content-Type": 'application/json',
                "X-Auth-Token": context.config.bigCommAuthToken
            }
        })
        await expect(deleteCustomerAddressResponse.status()).toBe(204)
    }

}

module.exports = new bigCommStore_UserAccounts()