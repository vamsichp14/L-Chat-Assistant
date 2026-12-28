/**
 * 
 */
angular.module('standardLicenses').


	controller('standardLicenseConfirmActionCtrl', ['$scope', '$rootScope', '$location', '$log', 'StandardLicenseService', 'ProfileService',
	    function ($scope, $rootScope, $location, $log, StandardLicenseService, ProfileService) {

		$scope.standardLicenseConfigurations = [];
        $scope.sortTypeFL = 'lastName'; // set the default sort type
		$scope.sortReverseFL  = false;  // set the default sort order

		$scope.setAction = function(action) {
			$scope.standardLicenseConfigurations = [];
			 $scope.action = action;
			 StandardLicenseService.selectedStandardLicenses.forEach(function(license){
		    		this.push(license);
		    }, $scope.standardLicenseConfigurations) 
		};
		
		$scope.applySettings = function() {
			if ($scope.action == 'delete')
				StandardLicenseService.deleteSelectedLicenses();
		}
		
	}]);