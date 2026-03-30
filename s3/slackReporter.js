const axios = require("axios");
const fs = require("fs");
const AWS1 = require("aws-sdk");

const s3bucket = new AWS1.S3()
const BUCKET_NAME = JSON.parse(process.env.AWS || '{}').bucketName
const reportLinkPath = JSON.parse(process.env.AWS || '{}').reportPath
const reportDownloadPath = JSON.parse(process.env.AWS || '{}').reportDownloadPath

async function downloadJson(jsonReportLink) {
    return new Promise((resolve, reject) => {
        const params = {
            Bucket: BUCKET_NAME,
            Key: jsonReportLink.replace(reportLinkPath, ''),
        };
        s3bucket.getObject(params, (err, data) => {
            if (err) {
                console.error('Error downloading file from S3:', err);
            } else {
                const jsonData = JSON.parse(data.Body.toString('utf-8'));
                resolve(jsonData);
            }
        });
    })
}

async function processResultScenarioData(jsonReportLink) {
    const jsonFile = await downloadJson(jsonReportLink)
    let totalScenarios = 0;
    let passedScenarios = 0;
    let failedScenarios = 0;
    let skippedScenarios = 0;
    let failedScenariosData = [];

    jsonFile.forEach((feature) => {
        feature.elements.forEach((scenario) => {
            totalScenarios++;
            const hasFailedStep = scenario.steps.some((step) => step.result.status === 'failed');
            const hasSkippedStep = scenario.steps.some((step) => step.result.status === 'skipped');
            if (hasFailedStep) {
                console.log(`Scenario: ${scenario.name}`);
                const failingScenarios = {
                    scenarioName: `${scenario.name}`
                }
                failedScenariosData.push(failingScenarios);
                failedScenarios++;
            } else if (hasSkippedStep) {
                skippedScenarios++;
            } else {
                passedScenarios++;
            }
        });
    });
    console.log('Total Scenarios:', totalScenarios);
    console.log('Scenarios Passed:', passedScenarios);
    console.log('Scenarios Passed:', skippedScenarios);
    console.log('Scenarios Failed:', failedScenarios);
    console.log('Failing Scenarios:');
    failedScenariosData.forEach((failingScenario) => {
        console.log(failingScenario.scenarioName);
    });
    const scenariosData = {
        passed_UseCases: passedScenarios,
        failed_UseCases: failedScenarios,
        skipped_UseCases: skippedScenarios,
        total: totalScenarios
    };
    return {
        scenariosData,
        failedScenarios,
        failedScenariosData
    }
}

const chart = (data, title) => {
    return {
        type: "doughnut",
        data: {
            datasets: [
                {
                    data: [
                        data.passed_UseCases,
                        data.failed_UseCases,
                        data.skipped_UseCases,
                    ],
                    backgroundColor: [
                        "rgb(26, 187, 156)",
                        "rgb(231, 76, 60)",
                        "rgb(52, 152, 219)",
                    ],
                },
            ],
            labels: [
                `${data.passed_UseCases} Passed`,
                `${data.failed_UseCases} Failed`,
                `${data.skipped_UseCases} Skipped`,
            ],
        },
        options: {
            title: {
                display: true,
                text: title,
                fontSize: 15,
            },
            legend: {
                position: 'top',
                labels: {
                    fontSize: 11,
                },
            },
            plugins: {
                datalabels: {
                    anchor: "center",
                    align: "center",
                    color: "#fff",
                    font: {
                        size: 11,
                        weight: "bold",
                    },
                    backgroundColor: "rgba(238, 238, 238, 0)",
                    borderColor: "rgba(238, 238, 238, 0)",
                    borderWidth: 1,
                    borderRadius: 5,
                    display: false
                },
                doughnutlabel: {
                    labels: [
                        {
                            text: "Total",
                            color: "#808080",
                            font: {
                                size: "17",
                            },
                        },
                        {
                            text: data.total,
                            font: {
                                size: "40",
                            },
                        },
                    ],
                },
            },
        },
    };
}


async function generateChart(name, jsonReportLink) {
    const resultData = await processResultScenarioData(jsonReportLink)
    const chartHeight = 160;
    const scenariosEncodedChart = encodeURIComponent(JSON.stringify(chart(resultData.scenariosData, `${name} Test Result`)));
    const testResultChartUrl = `https://quickchart.io/chart?h=${chartHeight}&c=${scenariosEncodedChart}`;
    const failingScenarios = resultData.failedScenariosData
    const failedCount = resultData.failedScenarios
    return {
        testResultChartUrl,
        failingScenarios,
        failedCount
    }
}


async function notifySlack(htmlReportLink, jsonReportLink) {
    const reportLink = htmlReportLink.replace(reportLinkPath, reportDownloadPath)
    const slackWebHookUrl = JSON.parse(process.env.SLACK || '{}').webHookURL
    const reportUrlString = htmlReportLink.replace(reportLinkPath + "reports/", "")
    const testRunName = (reportUrlString.split("/")[1]).replace('-report.html', '')
    const testResultChart = await generateChart(testRunName, jsonReportLink)
    const imagePie = testResultChart.testResultChartUrl
    const failedScenarios = testResultChart.failingScenarios

    let failingStepsHeader, failedScenarioNames, failingStepsElementsPayLoad, failingHeaderElementsPayLoad
    if (testResultChart.failedCount > 0) {
        if (testResultChart.failedCount < 3) {
            failingStepsHeader = "Failing Scenario's: \n"
            failedScenarioNames = failedScenarios.map((failingScenario, index) => `${index + 1}) ${failingScenario.scenarioName}`).join('\n\n');
            failingStepsElementsPayLoad = [
                {
                    "type": "text",
                    "text": failedScenarioNames
                }
            ]
            failingHeaderElementsPayLoad = [
                {
                    "type": "text",
                    "text": failingStepsHeader,
                    "style": {
                        "bold": true
                    }
                }
            ]
        } else {
            failingStepsElementsPayLoad = []
            failingHeaderElementsPayLoad = []
        }
    } else {
        failingStepsElementsPayLoad = []
        failingHeaderElementsPayLoad = []
    }


    const slackPayload =
        {
            "attachments": [
                {
                    "blocks": [
                        {
                            "type": "rich_text",
                            "elements": [
                                {
                                    "type": "rich_text_section",
                                    "elements": [
                                        {
                                            "type": "text",
                                            "text": "Test Runner: ",
                                            "style": {
                                                "bold": true
                                            }
                                        },
                                        {
                                            "type": "text",
                                            "text": testRunName,
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            "type": "image",
                            "image_url": imagePie,
                            "alt_text": "Test Result"
                        },
                        {
                            "type": "rich_text",
                            "elements": [
                                {
                                    "type": "rich_text_section",
                                    "elements": failingHeaderElementsPayLoad
                                }
                            ]
                        },
                        {
                            "type": "rich_text",
                            "elements": [
                                {
                                    "type": "rich_text_section",
                                    "elements": []
                                },
                                {
                                    "type": "rich_text_preformatted",
                                    "border": 1,
                                    "elements": failingStepsElementsPayLoad
                                }
                            ]
                        }
                    ]
                },
                {
                    fallback: 'HTML Report Link',
                    actions: [
                        {
                            type: 'button',
                            text: 'View Cucumber HTML Report',
                            url: reportLink
                        }
                    ]
                }
            ]
        }
    
    if (!slackWebHookUrl) {
        console.error('Slack webhook URL is not configured. Please set the SLACK environment variable with webHookURL property.')
        return
    }
    
    axios.post(slackWebHookUrl, slackPayload)
        .then(() => console.log('Slack notification sent successfully!'))
        .catch((error) => console.error('Error sending Slack notification:', error))
}

module.exports = {
    notifySlack
}