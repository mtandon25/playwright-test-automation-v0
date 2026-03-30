const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function formatDateWithOrdinal_(date) {
    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
  
    let suffix = 'th';
    if (day % 10 === 1 && day !== 11) suffix = 'st';
    else if (day % 10 === 2 && day !== 12) suffix = 'nd';
    else if (day % 10 === 3 && day !== 13) suffix = 'rd';
  
    return day + suffix + ' ' + month + '. ' + year;
}

async function createAutomationTestCycleDaily() {  
    const url = 'https://qtmcloud.qmetry.com/rest/api/latest/projects/10025/testcycle-folders'; 
    const apiKey = '97c6c51927a464b3d36d7f8ce467768473961a570de3e2bb4429d865de6a3891d5e9ab60846ea3652b51782d145d7a63141c400d1de6f419ad30cc503c450a52b3354489bf76d0206394b314f09dcc63'; // keep your real key here
  
    // Get current environment
    const environment = process.env.Environment;
    
    if (!environment) {
        console.error('Environment variable is not set. Please set Environment=QE1|QE2|PROD');
        return null;
    }
    
    // Map environment to parentId
    // QE1 -> 2213313, QE2 -> 2213314, PROD -> 2213315
    const envToParentIdMap = {
        'QE1': 2213313,
        'QE2': 2213314,
        'PROD': 2213315
    };
    
    const parentId = envToParentIdMap[environment];
    
    if (!parentId) {
        console.error(`Invalid environment: ${environment}. Supported environments: QE1, QE2, PROD`);
        return null;
    }
    
    console.log(`Creating test cycle for environment: ${environment} with parentId: ${parentId}`);
  
    let targetFolderId = '';
    let testCycleKey = null;
  
    // Generate folder name like "29th Dec. 2025"
    const folderName = await formatDateWithOrdinal_(new Date());
  
    try {
        const payload = {
          folderName: folderName,
          parentId: parentId
        };
  
        const response = await axios.post(url, payload, {
          headers: {
            apiKey: apiKey,
            'Content-Type': 'application/json'
          }
        });
  
        const statusCode = response.status;
        const body = JSON.stringify(response.data);
        const bodyjson = response.data;
  
        console.log(
          'ParentId: ' + parentId +
          ' | Status: ' + statusCode +
          ' | Response: ' + body
        );
  
        if (statusCode === 200 || statusCode === 201 || statusCode === 202) {
          console.log('Folder creation accepted for parentId ' + parentId);
        } else {
          console.log('Folder creation failed for parentId ' + parentId);
        }
  
        targetFolderId = bodyjson.folderId || bodyjson.id; // depending on QMetry API response
  
        // Step 2: Clone Test Cycle into this folder
        const urlClone = 'https://qtmcloud.qmetry.com/rest/api/latest/testcycles/J35bsAldIrrpzw/clone';
        const payloadClone = {
          summary: "Daily_Automated",
          testCaseFilter: {
            executionResult: ["Not Executed"]
          },
          targetFolderId: targetFolderId,
          targetProjectId: 10025,
          withActualStatus: true,
          cloneLatestExecutionOnly: false,
          createMetaData: true,
          withDefects: false,
          withAttachments: true,
          withComment: true,
          withActualResultOfStep: false,
          withExecutionCustomFields: false
        };
  
        const responseClone = await axios.post(urlClone, payloadClone, {
          headers: {
            apiKey: apiKey,
            'Content-Type': 'application/json'
          }
        });
  
        const statusCodeClone = responseClone.status;
        const bodyClone = JSON.stringify(responseClone.data);
  
        if (statusCodeClone === 200 || statusCodeClone === 201 || statusCodeClone === 202) {
          console.log('Clone request accepted for folderId ' + targetFolderId + ': ' + bodyClone);
          
          // Step 3: Extract task ID from clone response and check task status
          const taskId = responseClone.data.id || responseClone.data.taskId;
          // Wait 5 seconds before calling task URL
          await new Promise(resolve => setTimeout(resolve, 5000));
          if (taskId) {
            const taskUrl = `https://qtmcloud.qmetry.com/rest/api/latest/tasks/${taskId}`;
            
            try {
              const taskResponse = await axios.get(taskUrl, {
                headers: {
                  apiKey: apiKey,
                  'Content-Type': 'application/json'
                }
              });
              
              const taskData = taskResponse.data;
              console.log('Task status response:', JSON.stringify(taskData));
              
              // Extract test cycle key from description (format: NFQE-TR-1195 or similar)
              if (taskData.description) {
                const testCycleKeyMatch = taskData.description.match(/([A-Z]+-[A-Z]+-\d+)/);
                if (testCycleKeyMatch) {
                  testCycleKey = testCycleKeyMatch[1];
                  console.log('Extracted test cycle key: ' + testCycleKey);
                } else {
                  console.log('Could not extract test cycle key from description: ' + taskData.description);
                }
              }
            } catch (taskError) {
              console.error('Error checking task status for taskId ' + taskId + ':', taskError.message);
              if (taskError.response) {
                console.error('Task response status:', taskError.response.status);
                console.error('Task response data:', JSON.stringify(taskError.response.data));
              }
            }
          } else {
            console.log('No task ID found in clone response');
          }
        } else {
          console.log('Clone request failed for folderId ' + targetFolderId + ': ' + statusCodeClone + ' | ' + bodyClone);
        }
    } catch (error) {
        console.error('Error processing parentId ' + parentId + ':', error.message);
        if (error.response) {
          console.error('Response status:', error.response.status);
          console.error('Response data:', JSON.stringify(error.response.data));
        }
    }
    
    // Return test cycle key for the current environment
    return testCycleKey;
}

function getTestCycleKeyForEnvironment(testCycleKeys, environment) {
    // Map environment to index in testCycleKeys array
    // testCycleKeys order: [QE1, QE2, PROD] corresponding to parentIds [2213313, 2213314, 2213315]
    const envMap = {
        'QE1': 0,
        'QE2': 1,
        'PROD': 2
    };
    
    const index = envMap[environment];
    if (index === undefined || !testCycleKeys[index]) {
        console.error(`No test cycle key found for environment: ${environment}`);
        return null;
    }
    
    return testCycleKeys[index];
}

async function executeAutomationTestCycleForEnvironment(testCycleKey) {
    // Handle both string (single test cycle key) and array (for backward compatibility)
    let keyToUse = testCycleKey;
    
    if (Array.isArray(testCycleKey)) {
        // Get current environment
        const environment = process.env.Environment;
        
        if (!environment) {
            console.error('Environment variable is not set. Please set Environment=QE1|QE2|PROD');
            return;
        }
        
        // Get the test cycle key for the current environment
        keyToUse = getTestCycleKeyForEnvironment(testCycleKey, environment);
        
        if (!keyToUse) {
            console.error(`Could not determine test cycle key for environment: ${environment}`);
            return;
        }
    }
    
    if (!keyToUse) {
        console.error('No test cycle key provided');
        return;
    }
    
    console.log(`Using test cycle key ${keyToUse}`);
    
    // Call executeAutomationTestCycle with the appropriate test cycle key
    return await executeAutomationTestCycle(keyToUse);
}

async function executeAutomationTestCycle(testCycleKey) {
    const apiKey = '497d7c80158270ee550640c52ba8b2a307e4b3b17973601aafbf3e0967e35d434a3acf01bccd223cc8cd08c0d194b6e2706c0f5e59706bea3e95d31788b843f48d013082f448f8a26f64b62e92d4c1d3'; // keep your real key here
    
    try {
        // Step 1: Find JSON report file in reports folder
        const reportsDir = path.join(__dirname, '..', 'reports');
        
        if (!fs.existsSync(reportsDir)) {
            console.error('Reports folder not found: ' + reportsDir);
            return;
        }

        const files = fs.readdirSync(reportsDir);
        const jsonFiles = files.filter(file => file.endsWith('.json'));
        
        if (jsonFiles.length === 0) {
            console.error('No JSON report file found in reports folder');
            return;
        }

        // Use the first JSON file found (or most recent if multiple exist)
        // Sort by modification time to get the most recent one
        const jsonFilesWithStats = jsonFiles.map(file => ({
            name: file,
            path: path.join(reportsDir, file),
            mtime: fs.statSync(path.join(reportsDir, file)).mtime
        })).sort((a, b) => b.mtime - a.mtime);

        const reportFile = jsonFilesWithStats[0];
        const absoluteFilePath = reportFile.path;
        
        console.log('Found JSON report file: ' + reportFile.name);
        console.log('Using report file: ' + absoluteFilePath);

        // Step 2: Request import result endpoint to get presigned S3 URL
        const importUrl = 'https://qtmcloud.qmetry.com/rest/api/automation/importresult';
        const payload = {
            format: "cucumber",
            testCycleToReuse: testCycleKey,
            attachFile: true,
            isZip: false,
            matchTestSteps: false,
            createMetaData: false
        };

        console.log('Requesting import result for test cycle: ' + testCycleKey);
        const importResponse = await axios.post(importUrl, payload, {
            headers: {
                'Content-Type': 'application/json',
                apiKey: apiKey
            }
        });

        const importStatus = importResponse.status;
        const importData = importResponse.data;
        
        console.log('Import request status: ' + importStatus);
        console.log('Import response:', JSON.stringify(importData));

        if (importStatus === 200 || importStatus === 201 || importStatus === 202) {
            // Step 3: Extract presigned S3 URL from response
            const s3PresignedUrl = importData.url || importData.uploadUrl || importData.presignedUrl;
            
            if (!s3PresignedUrl) {
                console.error('No presigned S3 URL found in import response');
                return;
            }

            console.log('Presigned S3 URL received: ' + s3PresignedUrl);

            // Step 4: Read the report file
            const fileContent = fs.readFileSync(absoluteFilePath);
            console.log('Reading report file: ' + absoluteFilePath);

            // Step 5: Upload file to S3 using PUT request
            const s3Response = await axios.put(s3PresignedUrl, fileContent, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                maxContentLength: Infinity,
                maxBodyLength: Infinity
            });

            const s3Status = s3Response.status;
            console.log('File upload to S3 status: ' + s3Status);
            
            if (s3Status === 200 || s3Status === 201 || s3Status === 204) {
                console.log('Successfully uploaded report file to S3');
                return s3Response.data;
            } else {
                console.log('File upload to S3 failed with status: ' + s3Status);
            }
        } else {
            console.log('Import request failed with status: ' + importStatus);
        }
    } catch (error) {
        console.error('Error executing automation test cycle:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', JSON.stringify(error.response.data));
        }
        throw error;
    }
}

(async () => {
    try {
        const testCycleKeys = await createAutomationTestCycleDaily();
        console.log(testCycleKeys)
        await executeAutomationTestCycleForEnvironment(testCycleKeys);
    } catch (e) {
        console.error(e);
    }
})();
