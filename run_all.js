const { spawn } = require('child_process');

const jobs = [
//"Report=MagentoQE-Standard-QE2 npm run pretest && Environment=QE2 Platform=MAGENTO Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@magento_standard_regression'",
// "Report=WooComm-Standard-QE2 npm run pretest && Environment=QE2 Platform=WOOCOMMERCE Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@woocomm_standard_regression'",
 "doppler run --config qe_02 -- sh -c \"Report=BigComm-Standard-QE2 npm run pretest && Environment=QE2 Platform=BIGCOMMERCE Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@bigcomm_standard_regression'\"",
"doppler run --config qe_02 -- sh -c \"Report=Shopify-Standard-QE2 npm run pretest && Environment=QE2 Platform=SHOPIFY Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@shopify_standard_regression'\"",
];
// const jobs = [
// "Report=Shopify-Standard-QE1 npm run pretest && Environment=QE1 Platform=SHOPIFY Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@shopify_standard_regression'",
// "Report=BigComm-Standard-QE1 npm run pretest && Environment=QE1 Platform=BIGCOMMERCE Gateway=STANDARD BROWSER=chromium npx cucumber-js --tags='@bigcomm_standard_regression'",
// ];

const processes = jobs.map(cmd => {
  const [exec, ...args] = cmd.split(' ');
  return spawn(exec, args, { stdio: 'inherit', shell: true });
});

// Exit main process if any child fails
processes.forEach(proc => {
  proc.on('exit', code => {
    if (code !== 0) {
      console.error(`A test job failed with exit code ${code}`);
      process.exit(code);
    }
  });
});
