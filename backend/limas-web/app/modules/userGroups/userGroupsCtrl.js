/**
 * 
 */
angular.module('userGroups').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/userGroups', {
	    templateUrl: 'modules/userGroups/userGroups.html',
	    controller: 'userGroupsCtrl'
	  });
	}]).

	controller('userGroupsCtrl', ['$scope',
	    function ($scope) {

			$scope.userGroupNameFilter = '';

			$scope.clearFilter = function() {
				$scope.userGroupNameFilter = '';
			}


	}]);