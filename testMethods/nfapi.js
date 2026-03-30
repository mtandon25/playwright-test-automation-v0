const {expect} = require('@playwright/test')
const fs = require('fs');
const nfapiData = require("../testData/portal/portalData.json")
const { set, unset } = require('lodash')
const commonMethods = require("../testMethods/commonMethods")

class nfapiMethods{
    async jsonSetup(page,context,table){
        const dynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        let jsonData = nfapiData
        let finalValue
        table.rows().forEach(([path, value]) => {
            finalValue = typeof value === "string" ? value.trim() : value;
            if (finalValue.startsWith("NFAPI:")) {
                const envKey = finalValue.split(":")[1];
                finalValue = context.nfapi[envKey];
                if (!finalValue) {
                    throw new Error(`Doppler value '${envKey}' not found in environment variables`);
                }
            } else if (finalValue === "true") {
                finalValue = true;
            } else if (finalValue === "false") {
                finalValue = false;
            }else if(finalValue.startsWith("invoice")){
                finalValue = (Math.floor(1000000 + Math.random() * 9000000)).toString();
            }else if(finalValue.startsWith("ip")){
                const key = finalValue.split(":")[1];
                if(key === "same"){
                    if(dynamicData.hasOwnProperty("ipAddress")){
                        finalValue = dynamicData.ipAddress;
                    }else{
                        finalValue = dynamicData.nfapi.customerIP
                    }
                }else if(key === "random"){
                    const randomPublicIP = [
                        Math.floor(Math.random() * (223 - 1) + 1),
                        Math.floor(Math.random() * 256),
                        Math.floor(Math.random() * 256),
                        Math.floor(Math.random() * 256)
                    ].join('.');
                    finalValue = randomPublicIP
                }
            }else if(finalValue.startsWith("email")){
                const key = finalValue.split(":")[1]
                if(key === "random"){
                    finalValue = commonMethods.generateRandomEmail(8,"user")
                }else{
                    finalValue = dynamicData.nfapi.customer.email
                }
            }else if(finalValue.startsWith("billing")||finalValue.startsWith("shipping")){
                const streets = ['Main St', 'Maple Ave', 'Oak St', 'Pine St', 'Elm St', '2nd St', '3rd Ave'];
                const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
                const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA'];
                const key = finalValue.split(":")[1]
                if(key === "random"){
                    finalValue = {
                    address: `${Math.floor(Math.random() * 9999) + 1} ${streets[Math.floor(Math.random() * streets.length)]}`,
                    city: cities[Math.floor(Math.random() * cities.length)],
                    state: states[Math.floor(Math.random() * states.length)],
                    country: 'US',
                    zip: `${Math.floor(10000 + Math.random() * 89999)}`
                    };
                }else if(key === "same" && finalValue.startsWith("billing")){
                    finalValue = dynamicData.nfapi.billTo
                }else {
                    finalValue = dynamicData.nfapi.shipTo
                }
            }else if(finalValue.startsWith("payment")){
                const key = finalValue.split(":")[1]
                if(key === "card4444"){
                    finalValue = "5555555555554444"
                }else if(key === "card1111"){
                    finalValue = "4111111111111111"
                }else if(key === "same"){
                    finalValue = dynamicData.payment.creditCard.cardNumber
                }
            }

            if(path === "billing_address"){
                set(jsonData,"billTo.address",finalValue.address)
                set(jsonData,"billTo.city",finalValue.city)
                set(jsonData,"billTo.state",finalValue.state)
                set(jsonData,"billTo.country",finalValue.country)
                set(jsonData,"billTo.zip",finalValue.zip)
            }else if(path === "shipping_address"){
                set(jsonData,"shipTo.address",finalValue.address)
                set(jsonData,"shipTo.city",finalValue.city)
                set(jsonData,"shipTo.state",finalValue.state)
                set(jsonData,"shipTo.country",finalValue.country)
                set(jsonData,"shipTo.zip",finalValue.zip)
            }else if(finalValue === '<empty>'){
                set(jsonData, path, "");
            }else if(finalValue === '<null>'){
                set(jsonData, path, null);
            } else if(finalValue === '<remove>'){
                unset(jsonData, path)
            } else if(finalValue === "sessionID_inavlid"){
                set(jsonData, "device.sessionId", 123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232)
            } else if(finalValue === "multiKey_invalid"){
                set(jsonData, "device.sessionId", 123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232123344232)
                set(jsonData, "device.acceptLanguage", 123)
            } else if(finalValue === "sessionID_valid"){
                set(jsonData, "device.sessionId", "123")
            } else if(finalValue === "multiKey_valid"){
                set(jsonData, "device.sessionId", "123")
                set(jsonData, "device.userAgent", "userAgent")
                set(jsonData,"device.browserLanguage","browserLanguage")
                set(jsonData,"device.acceptLanguage","acceptLanguage")
                set(jsonData,"device.cookie","cookie")
                dynamicData.finalValue = finalValue
            } else if(finalValue === "device_notObject"){
                set(jsonData, "device", "1233")
            } else if(finalValue === "<empty_object>"){
                set(jsonData, "device", {})
            } else if(finalValue === "userAgent_valid"){
                set(jsonData, "device.userAgent", "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36")
                dynamicData.finalValue = finalValue
            }  else {
                set(jsonData, path, finalValue)
            }
        });

        this.updateNFAPI(dynamicData,jsonData)
        dynamicData.nfapi = jsonData
        console.log("Request Body setup is complete!!!")
        // console.log(jsonData)
        fs.writeFileSync(context.dynamicJson, JSON.stringify(dynamicData, null, 2))
    }

    async updateNFAPI(jsonObj, newData) {
        if (jsonObj.hasOwnProperty("nfapi")) {
            jsonObj["nfapi2"] = jsonObj["nfapi"];
        }
        jsonObj["nfapi"] = newData;
        return jsonObj;
    }
}
module.exports = new nfapiMethods()