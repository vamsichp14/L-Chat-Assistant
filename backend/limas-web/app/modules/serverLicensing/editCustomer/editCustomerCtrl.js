/**
 * 
 */
angular.module('serverLicensing').


	controller('editCustomerCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'ServerLicensingService','UserGroupService','SystemUserService','sharedIDService',
	    function ($scope, $rootScope, $location, $log, dialogs, ServerLicensingService,UserGroupService, SystemUserService,sharedIDService) {

		$scope.customer = null;
		$scope.customerCopy = undefined;
		$scope.customerID = '';
		$scope.pwRepeat = '';
		$scope.pwError = false;
		var userGroups = [];
		$scope.serverType = {
			name: 'FullLicense'
		};

		$scope.setCustomerID = function(customerID) {
			
			if (customerID) {
				 $scope.customerID = customerID;
				 $scope.customer = ServerLicensingService.getCustomerForId(customerID);
				$scope.customerCopy = JSON.parse(JSON.stringify(copyCustomer($scope.customer)));				 
				 // init server type
				 if ($scope.customer.isStandard)
					 $scope.serverType.name = 'Standard';
				 else if ($scope.customer.isHybrid)
					 $scope.serverType.name = 'Hybrid';
				 else
					 $scope.serverType.name = 'FullLicense';
				 
				 // get system user:				 					
					 if ($scope.customer.systemUserId) {
						 SystemUserService.getSystemUserByID($scope.customer.systemUserId, function(result) {
							 $scope.customer.systemUser = result;
						 })
					 }
				 				 
			}
			else {
			    $scope.customerID = null;
			    $scope.customer = ServerLicensingService.createCustomer();
			    $scope.customer.isFullLicense = true;
			    $scope.serverType.name = 'Standard';
				$scope.customerCopy = null;
			}
		};
		
		$scope.applySettings = function() {
			
			 // set server type
			 if ($scope.serverType.name == 'Standard') {
				 $scope.customer.isStandard = true;
				 $scope.customer.isHybrid = false;
				 $scope.customer.isFullLicense = false;
			 }
			 else if ($scope.serverType.name == 'Hybrid') {
				 $scope.customer.isStandard = false;
				 $scope.customer.isHybrid = true;
				 $scope.customer.isFullLicense = false;
			 }
			 else {
				 $scope.customer.isStandard = false;
				 $scope.customer.isHybrid = false;
				 $scope.customer.isFullLicense = true;
			 }
			
			if ($scope.customerID) {
				
				// check if we have to update the customer:
				if ($scope.customer.name == $scope.customerCopy.name &&
						$scope.customer.serverHardwareId == $scope.customerCopy.serverHardwareId &&
						$scope.customer.userGroups.length == $scope.customerCopy.length &&
						$scope.customer.standardLicenseConfigs.length == $scope.customerCopy.standardLicenseConfigsLength &&
						$scope.customer.systemUserId == $scope.customerCopy.systemUserId &&
						$scope.customer.isStandard == $scope.customerCopy.isStandard &&
						$scope.customer.isHybrid == $scope.customerCopy.isHybrid &&
						$scope.customer.isFullLicense == $scope.customerCopy.isFullLicense)
					return;
				
				ServerLicensingService.updateCustomer($scope.customer, $scope.customer, function(result) {
					
//					$rootScope.$broadcast('customer:edit', $scope.customer);
					
				}, function(errorMessage) {
					dialogs.error('Failed to update customer', getServerErrorMessage(errorMessage))
				});
			}
			else {
				ServerLicensingService.addCustomer($scope.customer, function(result){
					var dataCustArray = [result];
					sharedIDService.setCustData(dataCustArray);
				},
					function(errorMessage) {
					dialogs.error('Failed to create customer', getServerErrorMessage(errorMessage))
					console.log(errorMessage);
				});
				
			}
		}
		
		$scope.cancelSettings = function() {
			
			if ($scope.customerID == null)
				return;
			
			$scope.customer.name = $scope.customerCopy.name;
			$scope.customer.serverHardwareId = $scope.customerCopy.serverHardwareId;

			// in case the group and system user has been edited, we have to update the customer in any case
			ServerLicensingService.updateCustomer($scope.customer, $scope.customer, null, function(errorMessage) {
				dialogs.error('Failed to update customer', getServerErrorMessage(errorMessage))
			});
			
		}
		
		$scope.deleteGroup = function(userGroups) {			
			UserGroupService.deleteUserGroup(null, userGroups, function(result) {				
				for(var i = 0; i< $scope.customer.userGroups.length; i++){
					if($scope.customer.userGroups[i].id == userGroups.id){						
						$scope.customer.userGroups[i] = undefined;						
					}						
				}				
				ServerLicensingService.updateCustomer($scope.customer, $scope.customer, null, function(errorMessage) {
					dialogs.error('Failed to update customer', getServerErrorMessage(errorMessage))
				});
			}, function(errorMessage) {
				dialogs.error('Failed to delete user group', getServerErrorMessage(errorMessage))
			})
		}
		
		$scope.deleteSystemUser = function(customer) {
			SystemUserService.deleteSystemUser(customer.systemUser, function(result) {
				
				customer.systemUser = undefined;
				customer.systemUserId = undefined;
				
				ServerLicensingService.updateCustomer($scope.customer, $scope.customer, null, function(errorMessage) {
					dialogs.error('Failed to update customer', getServerErrorMessage(errorMessage))
				});
			}, function(errorMessage) {
				dialogs.error('Failed to delete system user', getServerErrorMessage(errorMessage))
			})
		}		
		
		function copyCustomer(customer) {
			console.log(customer);
			return { "name" : customer.name, 
				"serverHardwareId": customer.serverHardwareId,
				"length": customer.userGroups.length,
				"standardLicenseConfigsLength": customer.standardLicenseConfigs.length,
				"systemUserId": customer.systemUserId,
				"isStandard": customer.isStandard, 
				"isHybrid": customer.isHybrid, 
				"isFullLicense": customer.isFullLicense};
		}
		
		

	          
	}]);