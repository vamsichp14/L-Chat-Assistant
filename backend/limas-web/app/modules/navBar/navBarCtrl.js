/**
 * 
 */
angular.module('navBar').
	controller('navBarCtrl', ['$log', '$scope', '$rootScope', '$location', 'UserGroupService', 'LoginService', 'GlobalSettingsService',
	    function ($log, $scope, $rootScope, $location, UserGroupService, LoginService, GlobalSettingsService) {


		/**
		 * Config data
		 */
		$scope.version = $rootScope.CONFIG.APP_VERSION;
		
		/**
		 * Global settings:
		 */
		$scope.globalSettings = GlobalSettingsService.getSettings();
		$scope.usergroupfilter = null;
        

		/**
		 * Accessors
		 */
        $scope.isAdminLoggedIn = function() {
        	return LoginService.isAdminLoggedIn();
        }
        
        $scope.isSuperuserLoggedIn = function() {
        	return LoginService.isSuperuserLoggedIn();
        }
        
		/**
		 * Check if the passed location is the currently active one
		 */
		 $scope.isActive = function (viewLocation) { 
			 var i = $location.path();
		     return $location.path().indexOf(viewLocation) > -1;
		    };

		

		 $scope.getButtonStyle = function(button) {
			 if($scope.isActive(button))
				 return { 'font-weight':'bold', 'color':'#0089cd', 'text-decoration':'none' };
			 else
				 return { 'font-weight':'bold', 'color':'black' };
		 }   
		
	}])