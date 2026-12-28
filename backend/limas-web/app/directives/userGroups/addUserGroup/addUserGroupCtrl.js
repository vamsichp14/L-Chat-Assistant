/**
 * 
 */
angular.module('limasApp').


	controller('addUserGroupCtrl', ['$scope','$log', 'dialogs', 'UserGroupService', 'ServerLicensingService','sharedIDService',
	    function ($scope,$log, dialogs, UserGroupService, ServerLicensingService,sharedIDService) {

        $scope.customer = null;
		$scope.header = '';
		$scope.group = null;
		$scope.parentID = null;
		$scope.parent = null;
		$scope.groupName = ''
		$scope.customerID = null 
		$scope.groupID = null;

		$scope.applySettings = function() {
			
			if ($scope.group) { // update group
				
				UserGroupService.updateUserGroup($scope.group, $scope.groupName, '', function(result) {
					
					if ($scope.customerID) {
						$scope.customer = ServerLicensingService.getCustomerForId($scope.customerID)
						if ($scope.customer) {
							for(var i=0; i<$scope.customer.userGroups.length; i++){
							if($scope.customer.userGroups[i].id == $scope.group.id)							
								$scope.customer.userGroups[i] = result;
                             }
						}
					}
					
					
				}, function(errorCode) {
					dialogs.error('Failed to update user group', getServerErrorMessage(errorCode));
				})
			}
			else { // new group
				var newGroup = UserGroupService.createUserGroup($scope.groupName);
				newGroup.isCustomerConfig  = $scope.customerID != null;

				UserGroupService.addUserGroup($scope.parent, newGroup, function(result) {

					var dataArray = [result];
                    sharedIDService.setSharedGroupData(dataArray);
					if ($scope.customerID) {
						$scope.customer = ServerLicensingService.getCustomerForId($scope.customerID)
						if ($scope.customer) {											
							$scope.customer.userGroups[$scope.customer.userGroups.length]=result;
						}
					}
				}, function(errorCode) {
					dialogs.error('Failed to create user group', getServerErrorMessage(errorCode));
				});
			}
			
		};
		
		$scope.initialize = function(groupID, parentID, customerID) {
			
			$scope.customerID = customerID;
			
			if (groupID) {
				
				// in case of a customer group, get the group from server. otherwise use the cached one
				if (customerID) {
					UserGroupService.getUserGroupForIdFromServer(groupID, function(result) {
						$scope.group = result;
						$scope.parent = $scope.group.parent;
						$scope.groupName = $scope.group.name;

					});
				}
				else {
					
					$scope.group = UserGroupService.getUserGroupForId(groupID);;
					$scope.parent = $scope.group.parent;
					$scope.groupName = $scope.group.name;
					
				}
				
				
			}
			else {
				
				$scope.groupName = '';
				$scope.group = null;
				
				if (parentID) {
					
					$scope.parent = UserGroupService.getUserGroupForId(parentID);
					$scope.parentID = parentID;
					
					// in case of a customer group, get the group from server. otherwise use the cached one
					if (customerID) {
						UserGroupService.getUserGroupForIdFromServer(parentID, function(result) {
							$scope.parent = result;
							$scope.parentID = parentID;
						});
					}
					else {
						$scope.parent = UserGroupService.getUserGroupForId(parentID);
						$scope.parentID = parentID;
					}
				}
				else {
					$scope.parent = null;
				}
			}
			
			
		};
		
		

	          
	}]);