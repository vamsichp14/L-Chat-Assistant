/**
 * 
 */
angular.module('systemUsers').


	controller('editSystemUserCtrl', ['$scope', '$rootScope', '$log', 'dialogs', 'SystemUserService','UserGroupService', 'ProfileService','ServerLicensingService','sharedIDService',
	    function ($scope, $rootScope, $log, dialogs, SystemUserService, UserGroupService, ProfileService, ServerLicensingService,sharedIDService) {

		// profile multi select
		$scope.profilesFilter = []; 
		
		$scope.header = '';
		$scope.systemUser = null;
		$scope.systemUserOld = null;
		
		$scope.pwEdited = false;
		$scope.password = '';
		$scope.pwRepeat = '';
		
		$scope.systemUserID = null;
		$scope.isSuperuser = false;
		$scope.selectedProfiles = [];
		$scope.selectedUserGroups = [];
		$scope.usergroupfilter = null;
		
		
		$scope.applySettings = function() {
			
			if ($scope.isSuperuser == true || $scope.customerID != null)
				SystemUserService.setSuperuserRole($scope.systemUser)
			else 
				SystemUserService.setAdministratorRole($scope.systemUser)
			
			if ($scope.password != SystemUserService.getDefaultPassword())
				$scope.systemUser.password =  $scope.password;
			
			if (typeof $scope.systemUserID == 'undefined') {
				
				$scope.systemUser.isCustomerConfig  = $scope.customerID != null;
				
				SystemUserService.addSystemUser($scope.systemUser,
					function(result) {
						var dataArray = [result];
						sharedIDService.setSharedDataSysUser(dataArray);
						if ($scope.customerID) {
							var customer = ServerLicensingService.getCustomerForId($scope.customerID)
							if (customer) {
								customer.systemUserId = result.id;
								customer.systemUser = result;
							}
								 
						}
					}, 
					function(errorMessage){
						//if user already exists, show a friendly message to the user and allow the user to enable if it is disabled.
						if(!errorMessage.data.enabled) {
							if(errorMessage.data.email == $scope.systemUser.email) {
								SystemUserService.userNameExistsMessage =  "The user with email '"+ errorMessage.data.email 
									+"' already exists and it has been disabled. Do you wish to enable the user?";
								$scope.systemUser = errorMessage.data;
								$scope.systemUser.password = "";
								$scope.password = "";
								$scope.pwRepeat = "";
								$scope.systemUser.enabled = true;
								$scope.systemUserOld = errorMessage.data;
								
								SystemUserService.enableEmail = true;
								SystemUserService.savedSystemUser = errorMessage.data;
								SystemUserService.enable = true;
								SystemUserService.isSuperuserType = SystemUserService.isSuperuser(errorMessage.data);
							    $rootScope.$broadcast('systemUserChanged');
							
							    var elem = angular.element("#systemUserFoundCtrl"); 
							    elem.modal('show');
							}else if (errorMessage && errorMessage.data && errorMessage.data.message === 'Invalid input! Please provide valid input(s).') {
								dialogs.error ('Failed to create system user', getServerErrorMessage(errorMessage));
			                }
							else{
								SystemUserService.userNameExistsMessage =  "The user '"+ errorMessage.data.userName 
									+"' already exists and it has been disabled. If you wish to enable the user, please enter a valid email address.";
								$scope.systemUser = errorMessage.data;
								$scope.systemUser.password = "";
								$scope.password = "";
								$scope.pwRepeat = "";
								$scope.systemUser.enabled = true;
								$scope.systemUserOld = errorMessage.data;
								$scope.systemUser.email = "";
								
								SystemUserService.enableEmail = false;
								SystemUserService.savedSystemUser = errorMessage.data;
								SystemUserService.enable = true;
								SystemUserService.isSuperuserType = SystemUserService.isSuperuser(errorMessage.data);
								$rootScope.$broadcast('systemUserChanged');
							
							    var elem = angular.element("#systemUserFoundCtrl"); 
							    elem.modal('show');
							}
							
						}
						else {
							SystemUserService.savedSystemUser = errorMessage.data;
							SystemUserService.userNameExistsMessage =  "The user '"+ errorMessage.data.userName 
								+"' already exists! Choose a different user name.";
							SystemUserService.enable = false;
							SystemUserService.isSuperuserType = SystemUserService.isSuperuser(errorMessage.data);
							SystemUserService.enableEmail = true;
							$rootScope.$broadcast('systemUserChanged');
							var elem = angular.element("#systemUserFoundCtrl"); 
							elem.modal('show');
						}
					});
			}
			else {
				SystemUserService.updateSystemUser($scope.systemUserOld, $scope.systemUser , $scope.password != SystemUserService.getDefaultPassword(), 
					function(result) {
						if ($scope.customerID) {
							var customer = ServerLicensingService.getCustomerForId($scope.customerID)
							if (customer) {
								customer.systemUserId = result.id;
								customer.systemUser = result;
							}
						}
						
						$rootScope.$broadcast('systemusers:edit');
						
					},
					function(errorMessage) {dialogs.error('Failed to update system user on server', getServerErrorMessage(errorMessage));});
			}
		}
		
		$scope.setAdminID = function(adminID, customerID) {
			$scope.systemUserID = adminID;
			$scope.customerID = customerID;
			$scope.pwEdited = false;

			if (typeof $scope.systemUserID == 'undefined') {
				$scope.header = "Create System User"
				$scope.systemUser = SystemUserService.createEmptyAdmin();
				$scope.password = '';	
				$scope.pwRepeat = $scope.password;
				
				$scope.selectedProfiles = $scope.systemUser.profiles;
				$scope.selectedUserGroups = $scope.systemUser.groups;
				
				// if customer id is set, ensure that the system user has super user role
				if ($scope.customerID )
					$scope.isSuperuser = true;
				else
					$scope.isSuperuser = SystemUserService.isSuperuser($scope.systemUser);

			}
			else {
				$scope.header = "Edit System User"
				$scope.hashValue = sharedIDService.getUUIDOfSysUser(adminID);
				

					SystemUserService.getSystemUserByID($scope.hashValue, function(sysuser) {
						$scope.systemUserOld = sysuser;
						$scope.systemUser = jQuery.extend(false, {}, $scope.systemUserOld);
						$scope.password = SystemUserService.getDefaultPassword();
						$scope.pwRepeat = $scope.password;
						
						$scope.selectedProfiles = $scope.systemUser.profiles;
						$scope.selectedUserGroups = $scope.systemUser.groups;
						
						if ($scope.customerID )
							$scope.isSuperuser = true;
						else
							$scope.isSuperuser = SystemUserService.isSuperuser($scope.systemUser);

				});
			}
				
		};


	  
	          
	}]);