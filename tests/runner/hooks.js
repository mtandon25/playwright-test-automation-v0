const {Before, After, Status} = require("@cucumber/cucumber")
const {chromium, firefox, webkit, devices} = require('playwright')
const fs = require('fs')


Before({timeout: 100 * 1000}, async function (scenario) {

    const browserOptions = {
        headless: true,
        args: [`--headless=new`]
    }

    console.log("browser :"+ process.env.BROWSER)
    switch (process.env.BROWSER) {

        case 'firefox':
            this.browser = await firefox.launch({
                headless: true,
                args: [`-headless`]
            })
            this.context = await this.browser.newContext()
            break;

        case 'webkit':
            this.browser = await webkit.launch(browserOptions)
            this.context = await this.browser.newContext()
            break;

        case 'chrome_mobile':
            this.browser = await chromium.launch(browserOptions)
            this.context = await this.browser.newContext({
                hasTouch: true,
                ...devices['Pixel 5']
            })
            break;

        case 'safari_mobile':
            this.browser = await chromium.launch(browserOptions)
            this.context = await this.browser.newContext({
                hasTouch: true,
                ...devices['iPhone 12']
            })
            break;

        default:
            this.browser = await chromium.launch(browserOptions)
            this.context = await this.browser.newContext()
            break;
    }

    const sceanrioUniqueId = `${scenario.testCaseStartedId}_scenario_${(scenario.pickle.name).split(" ", 1)[0]}`
    fs.mkdir('testData/dynamicFiles', { recursive: true }, (err) => {
        if (err) throw err;
    })
    const dynamicJsonFile = `testData/dynamicFiles/${sceanrioUniqueId}_dynamic_file.json`
    fs.writeFileSync(dynamicJsonFile, JSON.stringify({}))

    this.page = await this.context.newPage()
    this.context.dynamicJson = dynamicJsonFile
    const newData = {
        "continueexecution": true
    }
    fs.writeFileSync(this.context.dynamicJson, JSON.stringify(newData, null, 2));
    this.context.Platform = process.env.Platform
    this.context.Gateway = process.env.Gateway
    this.context.Environment = process.env.Environment
    if (process.env.BROWSER !== "chrome_mobile") {
        await this.page.setViewportSize({width: 1920, height: 1080})
    }
})

After({timeout: 100 * 1000}, async function (scenario) {
    if (scenario.result.status === Status.FAILED) {
        const screenshot = await this.page.screenshot({
            path: 'reports/screenshots/' + scenario.pickle.name + '.png',
            fullPage: false
        })
        this.attach(screenshot, 'image/png')

        console.log('[ FAILED ] Scenario : ' + scenario.pickle.name)
        await this.page.waitForTimeout(2000)

    }
    await this.page.close()
    await this.context.close()
    await this.browser.close()
})


