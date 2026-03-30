module.exports = {
    addCC: "//a[contains(text(),'Add a Credit Card')]",
    ccFrameLocator: "#card-element > div > iframe",
    ccNumberField: 'input[placeholder="Card number"]',//'//*[@id="root"]/form/div/div[2]/span[1]/span[2]/div/div[2]/span/input',
    ccExpDateField: 'input[placeholder="MM / YY"]',
    ccCVVField: 'input[placeholder="CVC"]',
    ccZipCodeField: 'input[placeholder="ZIP"]',
    ccFormSubmit: "#cc-form-submit",
    setDefaultCCButton: "//a[contains(text(),'Set Default')]",
    notContainRemoveButton: ".list-group > :nth-child(1)",
    ccRemoveButton: ".list-group > :nth-child(2) > .row > :nth-child(4)",
    verifyTransactionCount: ".transactions-left .font-size20",
    starterHeader: '.plan-div.starter-plan-div-select h3',
    starterPlanSelect: '.plan-div.starter-plan-div-select .plan-btn-div',
    starterPlanMonthly: '.transactions-index-title',
    selectStarterPlan1: '#starter-plan-1',
    selectStarterPlan2: '#starter-plan-2',
    selectStarterPlan3: '#starter-plan-3'
}