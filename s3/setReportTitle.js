const fs = require('fs')

const cucumberConfigPath = 'cucumber.json'
const reportTitle = process.env.Report

fs.readFile(cucumberConfigPath, 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading cucumber.json:', err)
        process.exit(1)
    }

    const cucumberConfig = JSON.parse(data)
    cucumberConfig.default.format[2] = reportTitle === undefined ? "html:reports/cucumber-report.html" : "html:reports/" + reportTitle + "-report.html"
    cucumberConfig.default.format[3] = reportTitle === undefined ? "json:reports/cucumber-report.json" : "json:reports/" + reportTitle + "-report.json"
    cucumberConfig.default.format[4] = reportTitle === undefined ? "rerun:reports/failedSteps.txt" : "rerun:reports/" + reportTitle + "-failedSteps.txt"

    try {
        if (reportTitle.includes('Standard')) {
            cucumberConfig.default.parallel = 1
        } else if (reportTitle.includes('NF') && reportTitle.includes('Checkout') && reportTitle.includes('Firefox')) {
            cucumberConfig.default.parallel = 5
        } else if (reportTitle.includes('NF') && reportTitle.includes('Checkout')) {
            if(reportTitle.includes('NMI')) {
                cucumberConfig.default.parallel = 5
            } else {
                cucumberConfig.default.parallel = 3
            }
        } else {
            cucumberConfig.default.parallel = 3
        }
    } catch (e) {
        console.log('No Report Title was assigned')
    }


    fs.writeFile(cucumberConfigPath, JSON.stringify(cucumberConfig, null, 2), (err) => {
        if (err) {
            console.error('Error writing playwright.json:', err)
            process.exit(1)
        }
        console.log(`Dynamic report title set as "${cucumberConfig.default.format[2]}" in cucumber.json`)
    })
})