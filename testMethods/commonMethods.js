const fs = require('fs')
const chkoutData = require('../testData/chkoutData.json')

class CommonMethods {
    async setStorage(page, item, value) {
        console.log("Set storage on key " + item + " with value " + value)
        await page.evaluate(
            ({ item, value }) => localStorage.setItem(item, value), { item, value }
        )
        console.log("Storage updated on key " + item + " with value " + value)
    }
    
    async getStorage(page, item, defaultValue, type) {
        const storage = (
            await page.evaluate(
                (item) => localStorage.getItem(item), item
            )
        )
        if (!storage || storage === 'undefined' || storage === 'null') {
            return defaultValue
        }
        if (type === 'number') {
            return parseInt(storage, 10)
        }
        return storage
    }

    async clearStandardDynamicJson(context, buyer) {
        console.log("adding present user info to stdDynamic file")
        try {
            const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'));
            const newData = {
                "AutoRefund": chkoutdynamicData?.AutoRefund || "",
                "AutoCancel": chkoutdynamicData?.AutoCancel || "",
                "Allow_only_CreditCard": chkoutdynamicData?.Allow_only_CreditCard || "",
                "AutoCapture": chkoutdynamicData?.AutoCapture || "",
                "paymentIntent": chkoutdynamicData?.paymentIntent || "",
                "continueexecution": true
            }
            fs.writeFileSync(context.dynamicJson, JSON.stringify(newData, null, 2));
        } catch (err) {
            console.error('Error reading or resetting the file:', err);
        }
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        chkoutdynamicData.userType = buyer;
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    async clearCheckoutDynamicJson(context, uType, viewPort) {
        if (uType !== "returning_guest_good_buyer" && uType !== "returning_guest_good_buyer_update") {
            try {
                const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson));
                const newData = {
                    "checkout_settings": {
                        "AutoRefund": chkoutdynamicData.checkout_settings?.AutoRefund || "",
                        "AutoCancel": chkoutdynamicData.checkout_settings?.AutoCancel || "",
                        "HelpfulLinks": chkoutdynamicData.checkout_settings?.HelpfulLinks || "",
                        "ManualCapture": chkoutdynamicData.checkout_settings?.ManualCapture || "",
                        "TermsAndConditions": chkoutdynamicData.checkout_settings?.TermsAndConditions || "",
                        "Klaviyo": chkoutdynamicData.checkout_settings?.Klaviyo || "",
                        "PhoneNumber": chkoutdynamicData.checkout_settings?.PhoneNumber || "",
                    },
                };
                fs.writeFileSync(context.dynamicJson, JSON.stringify(newData, null, 2));
            } catch (err) {
                console.error('Error reading or resetting the file:', err);
            }
        }
        console.log("adding present checkout user info to chkoutdynamic file")
        const chkoutdynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson))
        chkoutdynamicData.userType = uType;
        chkoutdynamicData.viewport = viewPort;
        fs.writeFileSync(context.dynamicJson, JSON.stringify(chkoutdynamicData, null, 2))
    }

    generateRandomText(length, size="any") {
        let randomChars
        if(size === "small"){
            randomChars = "abcdefghijklmnopqrstuvwxyz";
        } else{
            randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890";
        }
        let text = ""
        for (let i = 0; i < length; i++) {
            text += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
        }
        return text;
    }

    generateRandomEmail(length, uType) {
        let randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890";
        let email = ""
        for (let i = 0; i < length; i++) {
            email += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
        }
        if (uType === "new_guest_suspicious_buyer") {
            email = "review_" + email + "@nofraud.com"
        } else if (uType === "std_good_buyer") {
            email = "std_good_" + email + "@nofraud.com"
        } else if (uType === "std_bad_buyer") {
            email = "fail_" + email + "@nofraud.com"
        } else if (uType === "std_suspicious_buyer") {
            email = "review_" + email + "@nofraud.com"
        } else if (uType?.split("_")[0] === "demo") {
            email = uType?.replace("buyer", "") + email + "@nofraud.com"
        } else if (uType === "portal_merchant"){
            email = "qetest936+"+email + "@gmail.com"
        }else {
            email = email + "@nofraud.com"
        }
        return email;
    }

    generateRandomFullName(length, uType) {
        let index = chkoutData.findIndex(item => item.UserType === uType)
        let randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let firstName = "", lastName = "", fullName
        for (let i = 0; i < length; i++) {
            firstName += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
            lastName = uType.replace(/_/g, "")
        }
        if (uType?.split("_")[0] === "demo") {
            fullName = chkoutData[index].FirstName + " " + lastName
        } else {
            fullName = firstName + " " + lastName
        }
        return fullName
    }

    generateUserLastName(uType) {
        return uType?.replace(/_/g, "")
    }

    async clearAndType(page, element, value, iframe) {
        if (iframe) {
            await page.frameLocator(iframe).locator(element).fill('');
            await page.frameLocator(iframe).locator(element).fill(value);
            await page.frameLocator('#nf-iframe-ovl iframe').locator("#next-btn").click();
        } else {
            await page.locator(element).fill('');
            await page.locator(element).fill(value);
        }
    }

    async getCheckoutId(page, context) {
        const getCartIdData = async (data) => {
            if (data.url().includes('cartId')) {
                let checkoutId = data.url().split('?')[1].split('&')[0].split('=')[1];
                const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson));
                fs.writeFileSync(context.dynamicJson, JSON.stringify({...itemdata, checkoutId}, null, 2));
                page.removeListener('request', getCartIdData);
            }
        };
        page.on('request', getCartIdData);
    }

    async getCreateCartResponce(page, context) {
        const getCreateCartResponceData = async (data) => {
            if (data.url().includes('create_cart')) {
                console.log('==> getCreateCartResponceData Listener was added');
                const responceData = await data.json();
                const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson));
                fs.writeFileSync(context.dynamicJson, JSON.stringify({
                    ...itemdata,
                    createCartResponce: responceData
                }, null, 2));
                page.removeListener('response', getCreateCartResponceData);
                console.log('==> getCreateCartResponceData Listener was removed')
            }
        };
        page.on('response', getCreateCartResponceData);
    }

    async get_v2CreateCartResponce(page, context) {
        const getCreateCartResponceData = async (data) => {
            if (data.url().includes('merchant:')) {
                console.log('==> getCreateCartResponceData Listener was added');
                const responceData = await data.json();
                const itemdata = await JSON.parse(fs.readFileSync(context.dynamicJson));
                fs.writeFileSync(context.dynamicJson, JSON.stringify({
                    ...itemdata,
                    createCartResponce: responceData
                }, null, 2));
                page.removeListener('response', getCreateCartResponceData);
                console.log('==> getCreateCartResponceData Listener was removed')
            }
        };
        page.on('response', getCreateCartResponceData);
    }

    async compareStoreAndIframe(page, context) {
        const {storeAmount, checkoutIframeAmount} = await JSON.parse(fs.readFileSync(context.dynamicJson));
        let isConsistent = true;
        const formattedObject = Object.entries(checkoutIframeAmount).map((item, index) => {
            const storeItemValue = Object.entries(storeAmount)[index][1];
            const iframeValue = item[1];
            const isItemConsistent = JSON.stringify(storeItemValue) === JSON.stringify(iframeValue);
            return ({
                'item': item[0],
                'store value': storeItemValue,
                'iframe value': iframeValue,
                'consistent': isItemConsistent
                })
            }
        );
        const consistentInfo = formattedObject.reduce((acc, item) => [...acc, item.consistent], []);
        isConsistent = !consistentInfo.includes(false)
        console.table(formattedObject);
        console.log(`Amount items values information are ${isConsistent ? 'matching' : 'mismatching'}`);
    }

    async compareOrderTotals_Iframe(page, context, orderTotalJson1, orderTotalJson2) {
        const jsonContent = await JSON.parse(fs.readFileSync(context.dynamicJson));
        const iframeOrderTotalJson1 = jsonContent[orderTotalJson1]
        const iframeOrderTotalJson2 = jsonContent[orderTotalJson2]
        let isConsistent = true;
        const formattedObject = Object.entries(iframeOrderTotalJson1).map((item, index) => {
                const storeItemValue = Object.entries(iframeOrderTotalJson2)[index][1];
                const iframeValue = item[1];
                const isItemConsistent = JSON.stringify(storeItemValue) === JSON.stringify(iframeValue);
                return ({
                    'item': item[0],
                    'store value': storeItemValue,
                    'iframe value': iframeValue,
                    'consistent': isItemConsistent
                })
            }
        );
        const consistentInfo = formattedObject.reduce((acc, item) => [...acc, item.consistent], []);
        isConsistent = !consistentInfo.includes(false)
        console.table(formattedObject);
        console.log(`Amount items values information are ${isConsistent ? 'matching' : 'mismatching'}`)
    }

    async generateUser() {
        let today = new Date();
        return `guest_${('0' + today.getDate()).slice(-2)}${('0' + (today.getMonth() + 1)).slice(-2)}${today.getFullYear()}${('0' + today.getHours()).slice(-2)}${('0' + today.getMinutes()).slice(-2)}${('0' + today.getSeconds()).slice(-2)}@nofraud.com`;
    }

    async randomNameIntegration() {
        let randomName = "nofraud " + this.generateRandomText(8)
        return randomName;
    }

    async generateFullName(length) {
        let randomChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
        let firstName = "", lastName = "";
        for (let i = 0; i < length; i++) {
            firstName += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
            lastName += randomChars.charAt(Math.floor(Math.random() * randomChars.length));
        }
        return `${firstName} ${lastName}`;
    }

    async continueexecution(context) {
        const dynamicData = await JSON.parse(fs.readFileSync(context.dynamicJson, 'utf-8'))
        return dynamicData.continueexecution
    }
    
}

module.exports = new CommonMethods();