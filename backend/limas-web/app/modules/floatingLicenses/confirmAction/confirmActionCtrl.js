/**
 * 
 */
angular.module('floatingLicenses').


	controller('confirmActionCtrlFL', ['$scope', '$rootScope', '$location', '$log', 'FloatingLicenseService', 'ProfileService',
	    function ($scope, $rootScope, $location, $log, FloatingLicenseService, ProfileService) {

		$scope.floatingLicenseConfigurations = [];
        $scope.sortTypeFL = 'lastName'; // set the default sort type
		$scope.sortReverseFL  = false;  // set the default sort order

		$scope.setAction = function(action) {
			$scope.floatingLicenseConfigurations = [];
			 $scope.action = action;
			 FloatingLicenseService.selectedFloatingLicenses.forEach(function(license){
		    		this.push(license);
		    }, $scope.floatingLicenseConfigurations) 
		};
		
		$scope.applySettings = function() {
			if ($scope.action == 'delete')
				FloatingLicenseService.deleteSelectedLicenses();
		}
		
	}]);