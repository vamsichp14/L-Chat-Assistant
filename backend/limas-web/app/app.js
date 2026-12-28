'use strict';



// Declare app level module which depends on views, and components
angular.module('limasApp', [
			  'ngRoute',
			  'ngResource',
			  'ngMessages',
			  'ngNotificationsBar',
			  'ngSanitize',
			  'ngCookies',
			  'ngIdle', 
			  'ngAnimate',
			  'ui.bootstrap',
			  'ui.tree',
			  'treeGrid',
			  'rzModule', 
			  'angularjs-dropdown-multiselect',
			  'dialogs.main',
			  'pascalprecht.translate',
			  'dialogs.default-translations',
			  'ngFileUpload',
			  'angularUtils.directives.dirPagination',
			  'dashboard',
			  'reports',
			  'navBar',
			  'userLicenses',
			  'floatingLicenses',
			  'standardLicenses',
			  'systemUsers',
			  'features',
			  'profiles',
			  'userGroups',
			  'serverLicensing',
			  'resetPassword'
]).

config(['$sceDelegateProvider', '$routeProvider', '$translateProvider', '$httpProvider', '$logProvider', '$rootScopeProvider', 'notificationsConfigProvider',
        function($sceDelegateProvider, $routeProvider, $translateProvider, $httpProvider, $logProvider, $rootScopeProvider, notificationsConfigProvider) {
	
  $logProvider.debugEnabled(true);	
	
  // setup default url:
//  $routeProvider.otherwise({redirectTo: '/dashboard'});
  
  $sceDelegateProvider.resourceUrlWhitelist(['self', 'http://localhost:8080/limas/**']);

  // make default http header settings
  $httpProvider.defaults.headers.common["X-Requested-With"] = 'XMLHttpRequest';
  $httpProvider.defaults.headers.post['Content-Type'] = 'application/json; charset=utf-8';
  $httpProvider.defaults.headers.put['Content-Type'] = 'application/json; charset=utf-8';
  
  //Prevents getting the response from the cache for HTTP requests. This happens only in IE browser. 
  // This issue was found during download of the license file.
  if(navigator.userAgent.indexOf('MSIE')!==-1
		  || navigator.appVersion.indexOf('Trident/') > 0){
	  $httpProvider.defaults.headers.common['Cache-Control'] = 'no-cache';
	  $httpProvider.defaults.headers.common.Pragma = "no-cache";
  }
  
  // setup translation:
  $translateProvider.useSanitizeValueStrategy('sanitize');

  $rootScopeProvider.limasState = LIMASStates.UNKNOWN;

  // notification bar:
  	// auto hide
    notificationsConfigProvider.setAutoHide(true)

    // delay before hide
    notificationsConfigProvider.setHideDelay(500)

	// Set an animation for hiding the notification
    notificationsConfigProvider.setAutoHideAnimation('fadeOutNotifications');

    // delay between animation and removing the nofitication
    notificationsConfigProvider.setAutoHideAnimationDelay(800);	
  
  
}]).

run(['$log', '$rootScope', '$location', function($log, $rootScope, $location) {
	var protocol = $location.$$protocol;
	var location = $location.$$host;
	var port     = $location.$$port;
	var absUrl   = $location.$$absUrl;

	// debug mode?
	if (absUrl.indexOf('/app/') > 0) {
		$rootScope.CONFIG = CONFIG(protocol + '://' + location +  ':' + port, true);
	}
	else {
		$rootScope.CONFIG = CONFIG(protocol + '://' + location +  ':' + port, false);
	}

	$rootScope.limasState = LIMASStates.UNKNOWN;

	
	$log.info("LIMAS app started");
}])
