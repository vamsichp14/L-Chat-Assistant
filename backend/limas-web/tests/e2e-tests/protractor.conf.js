exports.config = {
  directConnect: true,
  
//  capabilities: {
//	  'browerName': 'chrome'
//  },
  
  
  // Spec patterns are relative to the location of the spec file. They may
  // include glob patterns.
  suites: {
    login: 'loginSpec.js',
    navBar: 'navBarSpec.js', //TBT -> aplic settings
    systemUsers: 'systemUsersSpec.js',
    features: 'featuresSpec.js',
	  profiles: 'profilesSpec.js',
    userLicenses: 'userLicensesSpec.js',
    floatingLicenses: 'floatingLicensesSpec.js',
    dashboard: 'dashboardSpec.js',
	  userGroups: 'userGroupsSpec.js',
//	  customers: 'customersSpec.js'
  },  
  
  
//  specs: ['**/*.js'],
//  specs: ['navBarSpec.js'],
  
  // If set, protractor will save the test output in json format at this path.
  // The path is relative to the location of this config.
  resultJsonOutputFile: 'resultJsonOutputFile.txt',
  
  framework: 'jasmine',
  
//Options to be passed to Jasmine-node.
  jasmineNodeOpts: {
    showColors: true, // Use colors in the command line report.
    isVerbose: false,
    includeStackTrace: true,
    defaultTimeoutInterval: 30000
  },
  
  // ensure that the browser opens in max size:
  onPrepare: function() {
	    setTimeout(function() {
	        browser.driver.executeScript(function() {
	            return {
	                width: window.screen.availWidth,
	                height: window.screen.availHeight
	            };
	        }).then(function(result) {
	            browser.driver.manage().window().setSize(result.width, result.height);
	        });
	    });
	},
  
}