/**
 * 
 */
angular.module('userLicenses').


	controller('confirmActionCtrl', ['$scope', '$rootScope', '$location', '$log', 'UserService', 'ProfileService',
	    function ($scope, $rootScope, $location, $log, UserService, ProfileService) {

		$scope.licenses = [];
        $scope.sortTypeEL = 'lastName'; // set the default sort type
		$scope.sortReverseEL  = false;  // set the default sort order

		$scope.setAction = function(action) {
			 $scope.licenses = [];
			 $scope.action = action;
			 UserService.selectedLicenses.forEach(function(license){
		    		this.push(license);
		    }, $scope.licenses) 
		};
		
		$scope.applySettings = function() {
			if ($scope.action == 'delete')
				UserService.deleteSelectedLicenses();
		}
		
		$scope.dateToString = function(date){return dateToString(date)}
		
	          
	}]);