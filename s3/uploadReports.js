const fs = require('fs')
const path = require('path')
const AWS1 = require('aws-sdk')
const slackReporter = require('../s3/slackReporter')


const BUCKET_NAME = JSON.parse(process.env.AWS || '{}').bucketName
const s3bucket = new AWS1.S3()

function getCurrentTimestamp() {
    return new Date().toISOString().replace(/:/g, '-')
}

const timestampedFolder = getCurrentTimestamp()

async function uploadReportsTo_S3Bucket(file, name, type) {
    const params = {
        Bucket: BUCKET_NAME,
        Key: `reports/${timestampedFolder}/${name}`,
        Body: file,
        ContentType: `image/${type}`,
    }
    return new Promise((resolve, reject) => {
        s3bucket.upload(params, (err, data) => {
            if (err) {
                console.error('Error uploading to S3:', err)
                reject(err)
            } else {
                console.log('Success!')
                console.log(data)
                resolve(data.Location)
            }
        })
    })
}


function getReportFile(dir, fileList = []) {
    const files = fs.readdirSync(dir)
    console.log(dir)
    console.log(files)
    files.forEach((file) => {
        const filePath = `${dir}/${file}`
        if (['.gitkeep', '.Trash-0', 'assets'].indexOf(file) === -1) {
            if (fs.statSync(filePath).isDirectory()) {
                getReportFile(filePath, fileList)
            } else {
                const obj = {
                    path: filePath,
                    name: file,
                    type: file.split('.')[1],
                }
                fileList.push(obj)
            }
        }
    })
    return fileList
}

async function upload_cucumberReports() {
    const reportsDir = path.join(__dirname, '..', 'reports')
    const testReports = getReportFile(reportsDir, [])
    const reportHTML = testReports.find(report => report.name.endsWith('.html'))
    const reportJson = testReports.find(report => report.name.endsWith('.json'))
    if (!reportHTML) {
        console.log('No HTML report found.')
        return
    } else {
        console.log('HTML report found:', reportHTML)
        console.log(reportsDir)
        console.log(reportHTML)
    }

    if (!reportJson) {
        console.log('No HTML report found.')
        return
    } else {
        console.log('HTML report found:', reportJson)
        console.log(reportsDir)
        console.log(reportJson)
    }

    const data_html = fs.readFileSync(reportHTML.path)
    const data_json = fs.readFileSync(reportJson.path)
    try {
        const s3_HtmlReportLink = await uploadReportsTo_S3Bucket(data_html, reportHTML.name, reportHTML.type)
        const s3_JsonReportLink = await uploadReportsTo_S3Bucket(data_json, reportJson.name, reportJson.type)
        await slackReporter.notifySlack(s3_HtmlReportLink, s3_JsonReportLink)
    } catch (err) {
        console.error('Error uploading Mochawesome report:', err)
    }
}

try {
    upload_cucumberReports()
} catch (e) {
    console.error(e)
}