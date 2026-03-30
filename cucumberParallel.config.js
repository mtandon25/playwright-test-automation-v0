const {setParallelCanAssign} = require('@cucumber/cucumber')

// Define a custom rule that allows only one scenario with @non_parallel to run at a time
setParallelCanAssign(function (scenario) {
    // Check if the sceanrio being considered has the @non_parallel tag
    if (scenario.tags.some(tag => tag.name === '@non_parallel')) {
        return false
    }
    // For other scenarios, allow them to run in parallel
    return true
})
