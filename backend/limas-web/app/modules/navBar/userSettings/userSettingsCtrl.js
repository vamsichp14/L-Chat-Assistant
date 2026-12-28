/**
 * 
 */
angular.module('navBar').


	controller('userSettingsCtrl', ['$scope', '$log', 'dialogs', 'SystemUserService', 'LoginService','sharedIDService',
	    function ($scope, $log, dialogs, SystemUserService, LoginService,sharedIDService) {

		$scope.header = 'User settings';

		$scope.userOld = undefined;
		$scope.user = undefined;
		
		$scope.pwEdited = false;
		$scope.password = '';

		$scope.applySettings = function() {
			if ($scope.pwEdited)
				$scope.user.password = $scope.password;
			
			SystemUserService.updateSystemUser($scope.userOld, $scope.user, $scope.pwEdited, function(){
			},
			function(errorMessage) {
				dialogs.error('Failed to update user settings', getServerErrorMessage(errorMessage));
			});
		}
		
		$scope.loadSuperUser = function() {
            var loggedInUserName = LoginService.getLoggedInUserName();
			var userNameSalt = '';
			var salt = sharedIDService.generateCharString(5,16);
			var userNameSalt = loggedInUserName + salt;

            var hashedLoggedInUserName = LoginService.hashUsername(userNameSalt);
			SystemUserService.getSystemUser(hashedLoggedInUserName, function(user) {
				$scope.userOld = user;
				$scope.user = jQuery.extend(false, {}, $scope.userOld);
				$scope.password = '';	
				$scope.password = 'default';	
			});
			
		}
	          
	}]);