/**
 * This controller is used for displaying user details if username already exists in the system.
 */
angular.module('systemUsers').


	controller('systemUserFoundCtrl', ['$scope', '$rootScope', '$log', 'dialogs', 'SystemUserService','UserGroupService', 'ProfileService','ServerLicensingService',
		function ($scope, $rootScope, $log, dialogs, SystemUserService, UserGroupService, ProfileService, ServerLicensingService) {
		
		$scope.savedSystemUser = "";
		$scope.userNameExistsMessage = "";
		$scope.enable = false;
		$scope.isSuperuserType = false;
		$scope.enableEmail = false;
		
		$rootScope.$on('systemUserChanged', function() {
			$scope.savedSystemUser = SystemUserService.savedSystemUser;
			$scope.userNameExistsMessage = SystemUserService.userNameExistsMessage;
			$scope.enable = SystemUserService.enable;
			$scope.isSuperuserType = SystemUserService.isSuperuserType;
			$scope.enableEmail = SystemUserService.enableEmail;
		});
		
	}]);