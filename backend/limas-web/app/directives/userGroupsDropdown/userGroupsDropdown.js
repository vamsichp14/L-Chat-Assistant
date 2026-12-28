angular
	.module('limasApp')
	.directive(
			"userGroupsDropdown",
			function(GlobalSettingsService) {
	
				function updateUserGroupLabels($scope) {
					if ($scope.selected == null || $scope.selected.length == 0) {
						$scope.selectedUserGroupLabels = 'User Groups';
						return;
					}
					
					if( Object.prototype.toString.call( $scope.selected ) === '[object Array]' ) {
						
						var result = $scope.selected[0].name;
						
						// max shown items: maxSelectionsToShow
						for (var i = 1; i < $scope.selected.length && i < $scope.maxSelectionsToShow; i++)
							result += ', ' +  $scope.selected[i].name;
						
						if (i < $scope.selected.length)
							result += ', ...'
						
						$scope.selectedUserGroupLabels = result;
						
					}
					else {
						$scope.selectedUserGroupLabels = $scope.selected.name;;
					}
					
					
				}
				
				return {
					templateUrl : "directives/userGroupsDropdown/userGroupsDropdownTemplate.html",
					transclude : true,
					restrict : "ECMA",
					replace : false,
					scope : {
						maxSelectionsToShow : "@maxSelectionsToShow",
						selected : "=selected", // pass an array in case of multi selection
						usergroupfilter : "=usergroupfilter",
						filtercustomerconfig : "=filtercustomerconfig",
						readonly : "@readonly",
						treeid : "@treeid",
						showNumberOfUsers: "@showNumberOfUsers",
						disableSelections: "=disableSelections",
						showSearchInput: "@showSearchInput",
						dropDownWidth: "@dropDownWidth"
						},
					controller : ['$scope', '$log', function($scope, $log) {
						
						$scope.selectedUserGroupLabels = '';
						
						if (!$scope.dropDownWidth)
							$scope.dropDownWidth = "max-content";

						$scope.$watch('selected.length', function() {
							updateUserGroupLabels($scope);
						  });		
						
						$scope.$watch('selected', function() {
							updateUserGroupLabels($scope);
						})
						
						$scope.getDropDownWidth = function() {
							return {'width' : GlobalSettingsService.getSettings().userGroupWidth}
						}
						
						$scope.getAllGroups = function() {
							
							if (!$scope.selected || $scope.selected.length == 0)
								return 'No group selected'
							else if (Object.prototype.toString.call( $scope.selected ) === '[object Array]')
								return $scope.selected.map(function(group){return group.name}).join(', ')								
							else
								return $scope.selected.name;
						}
						
						
					}]
				};
	
			});