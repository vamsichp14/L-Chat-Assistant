module.exports = function(config){
  config.set({

    basePath : './',
    
    frameworks: ['browserify', 'jasmine'],

    plugins : [
               'karma-chrome-launcher',
               'karma-firefox-launcher',
               'karma-jasmine',
               'karma-junit-reporter',
               'karma-browserify',
               'ng-html2js',
               'karma-ng-html2js-preprocessor'
        ], 
    
    autoWatch : true,
    browsers : ['Chrome'],

    files : [
      'app/public/js/jquery.min.js',
      'app/public/js/modernizr-2.8.3.min.js',
      'app/3rdparty/sugar.js',
      'app/3rdparty/date.js',
      'app/3rdparty/xml2json.min.js',
      'app/public/js/sha256.min.js',
      'app/public/js/bootstrap.min.js',
      'app/public/js/angular.min.js',
      'app/public/js/angular-resource.min.js',
      'app/public/js/angular-cookies.min.js',
      'app/public/js/angular-translate.min.js',
      'app/public/js/angular-sanitize.min.js',
      'app/public/js/angular-messages.min.js',
      'app/public/js/angular-route.min.js',
      'app/public/js/ripples.min.js',
      'app/public/js/material.min.js',
      'app/public/js/jquery-bootstrap-modal-steps.min.js',
      'app/public/js/lodash.min.js',
      'app/public/js/angularjs-dropdown-multiselect.min.js',
      'app/public/js/ui-bootstrap-tpls.min.js',
      'app/public/js/angular-ui-tree.min.js',
      'app/public/js/dialogs-default-translations.min.js',
      'app/public/js/dialogs.min.js',
      'app/public/js/tree-grid-directive.js',
      'app/public/js/ng-file-upload.min.js',
      'app/public/js/angular-idle.min.js',
      'app/public/js/xlsx.full.min.js',
      
      'app/bower_components/angular-mocks/angular-mocks.js',
      
      'app/model/limasModel.js',
      'app/app.js',
      
      'app/services/profileService/profileService.js',
      'app/services/userService/userService.js',
      'app/services/userGroupService/userGroupService.js',
      'app/services/viewModelService/limasVMService.js',
      'app/services/licenseRequestService/licenseRequestService.js',
      'app/services/floatingLicenseService/floatingLicenseService.js', 
      'app/services/standardLicenseService/standardLicenseService.js', 
      'app/services/systemUserService/systemUserService.js',
      'app/services/featureService/featureService.js',
      'app/services/loginService/loginService.js',
      'app/services/applicationSettingsService/applicationSettingsService.js',
      'app/services/globalSettingsService/globalSettingsService.js',
      'app/services/serverLicensingService/serverLicensingService.js',
      'app/services/standardLicenseService/standardLicenseService.js',
      'app/services/licensedServerConfigService/licensedServerConfigService.js',
      'app/services/licensingBackendService/licensingBackendService.js',
      'app/services/resetPasswordService/resetPasswordService.js',
      'app/services/connectorService/limasConnectorService.js',
      
      
      
      'app/config.js',
      'app/modules/dbConfig/dbConfigCtrl.js',
      'app/modules/licensesBaseController/licensesBaseCtrl.js',
      'app/modules/login/loginCtrl.js',  
      'app/modules/help/limasHelpCtrl.js',  
      'app/modules/licensedServerConfig/licensedServerConfigCtrl.js',  
      'app/modules/navBar/navBar.js',
      'app/modules/navBar/navBarCtrl.js',
      'app/modules/navBar/userSettings/userSettingsCtrl.js',  
      'app/modules/navBar/applicationSettings/applicationSettingsCtrl.js',
      'app/modules/dashboard/dashboard.js',
      'app/modules/dashboard/dashboardCtrl.js',
      'app/modules/dashboard/newLicense/newLicenseCtrl.js',
      'app/modules/userLicenses/userLicenses.js',
      'app/modules/userLicenses/userLicensesCtrl.js',
      'app/modules/userLicenses/newUserLicense/newUserLicenseCtrl.js',
      'app/modules/userLicenses/editUser/editUserCtrl.js',
      'app/modules/userLicenses/confirmAction/confirmActionCtrl.js',
      'app/modules/userLicenses/offlineGdprImport/gdprImportCtrl.js',
      'app/modules/userLicenses/userHardwareIdsImport/userHardwareImportCtrl.js',
      'app/modules/floatingLicenses/floatingLicenses.js',
      'app/modules/floatingLicenses/floatingLicensesCtrl.js',
      'app/modules/floatingLicenses/newFloatingLicense/newFloatingLicenseCtrl.js',
      'app/modules/floatingLicenses/confirmAction/confirmActionCtrl.js',
      'app/modules/standardLicenses/standardLicenses.js',
      'app/modules/standardLicenses/standardLicensesCtrl.js',
      'app/modules/standardLicenses/newStandardLicenseCtrl.js',
      'app/modules/standardLicenses/standardLicenseConfirmAction/standardLicenseConfirmActionCtrl.js',
      'app/modules/systemUsers/systemUsers.js',
      'app/modules/systemUsers/systemUsersCtrl.js',
      'app/modules/systemUsers/editSystemUser/editSystemUserCtrl.js',  
      'app/modules/systemUsers/systemUserFoundCtrl.js',
      'app/modules/userGroups/userGroups.js',
      'app/modules/userGroups/userGroupsCtrl.js',
      'app/modules/serverLicensing/serverLicensing.js',
      'app/modules/serverLicensing/serverLicensingCtrl.js',
      'app/modules/serverLicensing/editCustomer/editCustomerCtrl.js',
      'app/modules/serverLicensing/createServerLicense/createServerLicenseCtrl.js',  
      'app/modules/standardLicenses/standardLicenses.js',
      'app/modules/standardLicenses/standardLicensesCtrl.js',
      'app/modules/standardLicenses/newStandardLicenseCtrl.js',
      'app/modules/standardLicenses/standardLicenseConfirmAction/standardLicenseConfirmActionCtrl.js',
      'app/modules/features/features.js',
      'app/modules/features/featuresCtrl.js',
      'app/modules/features/updateDetails/updateDetailsCtrl.js',
      'app/modules/features/editFeature/editFeatureCtrl.js',
      'app/modules/features/editVersion/editVersionCtrl.js',
      'app/modules/profiles/profiles.js',
      'app/modules/profiles/profilesCtrl.js',
      'app/modules/profiles/profileTreeCtrl.js',
      'app/modules/profiles/editProfile/editProfileCtrl.js',  
      'app/modules/licensedServerConfig/licensedServerConfigCtrl.js',
      'app/modules/resetPassword/resetPassword.js',
      'app/modules/resetPassword/resetPasswordCtrl.js',
        
      'app/directives/userGroupsDropdown/userGroupsDropdown.js',
      'app/directives/userGroups/userGroups.js',
      'app/directives/validatedInput/validatedInput.js',
      'app/directives/focus/focus.js',
      'app/directives/fileread/fileread.js',
      'app/directives/profilesMultiSelect/profilesMultiSelect.js',
      'app/directives/licenseDetails/licenseDetails.js',
      'app/directives/pwdInput/pwdInput.js',



      'tests/unit-tests/*.js',
      'tests/unit-tests/**/*.js',
      
      // Match all templates for nghtml2js
      'app/directives/**/*.html'
    ],

    preprocessors: {
 	   'app/directives/**/*.html': 'ng-html2js'
 	},
	ngHtml2JsPreprocessor: {
	  stripPrefix: 'app/',
	  moduleName: 'templates'
	},
	
    junitReporter : {
      outputFile: 'test_out/unit.xml',
      suite: 'unit'
    }
  });
};
