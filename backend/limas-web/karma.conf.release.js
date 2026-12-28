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
    
//    autoWatch : true,
        singleRun : true,
    browsers : ['Chrome'],

    files : [
      'release/public/js/jquery.min.js',
      'release/public/js/modernizr-2.8.3.min.js',
      'release/3rdparty/sugar.js',
      'release/3rdparty/date.js',
      'release/3rdparty/xml2json.min.js',
      'release/public/js/sha256.min.js',
      'release/public/js/bootstrap.min.js',
      'release/public/js/angular.min.js',
      'release/public/js/angular-resource.min.js',
      'release/public/js/angular-cookies.min.js',
      'release/public/js/angular-translate.min.js',
      'release/public/js/angular-sanitize.min.js',
      'release/public/js/angular-messages.min.js',
      'release/public/js/angular-route.min.js',
      'release/public/js/ripples.min.js',
      'release/public/js/material.min.js',
      'release/public/js/jquery-bootstrap-modal-steps.min.js',
      'release/public/js/lodash.min.js',
      'release/public/js/angularjs-dropdown-multiselect.min.js',
      'release/public/js/ui-bootstrap-tpls.min.js',
      'release/public/js/angular-ui-tree.min.js',
      'release/public/js/dialogs-default-translations.min.js',
      'release/public/js/dialogs.min.js',
      'release/public/js/tree-grid-directive.js',
      'release/public/js/ng-file-upload.min.js',
      'release/public/js/angular-idle.min.js',
      'release/public/js/xlsx.full.min.js',
      
      'app/bower_components/angular-mocks/angular-mocks.js',
      
      'release/js/model.min.js',
      'release/js/limas.min.js',
            
      'release/js/services.min.js',
      
      'release/js/dashboard.min.js',
      'release/js/navBar.min.js',
      'release/js/userLicenses.min.js',
      'release/js/floatingLicenses.min.js',
      'release/js/standardLicenses.min.js',
      'release/js/systemUsers.min.js',
      'release/js/features.min.js',
      'release/js/profiles.min.js',
      'release/js/userGroups.min.js',
      'release/js/serverLicensing.min.js', 
      'release/js/resetPassword.min.js',
//      'release/js/licensedServerConfig.min.js', 
//      'release/js/licensesBaseController.min.js', 
//      'release/js/login.min.js', 

      'release/js/directives.min.js',



      
      'tests/unit-tests/*.js',
      'tests/unit-tests/**/*.js',
      
// Match all templates for nghtml2js
      'release/directives/**/*.html'
    ],

    preprocessors: {
 	   'release/directives/**/*.html': 'ng-html2js'
 	},
	ngHtml2JsPreprocessor: {
	  stripPrefix: 'release/',
	  moduleName: 'templates'
	},
	
    junitReporter : {
      outputFile: 'test_out/unit.xml',
      suite: 'unit'
    }
  });
};
