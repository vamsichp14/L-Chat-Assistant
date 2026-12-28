/**
 * 
 */
angular.module('userLicenses').


	controller('newFloatingLicenseCtrl', ['$scope', '$rootScope', '$compile', '$location', '$log', 'LoginService' ,'UserGroupService', 'FloatingLicenseService', 'GlobalSettingsService', 'ProfileService','ServerLicensingService','dialogs',
	    function ($scope, $rootScope, $compile, $location, $log, LoginService, UserGroupService, FloatingLicenseService, GlobalSettingsService,ProfileService,ServerLicensingService,dialogs) {

			$scope.minDate = GlobalSettingsService.minDate;	
		
			
			$scope.profiles = [];
			$scope.selectedProfile = [];

			$scope.profileRoles = [];
			$scope.selectedRole = [];

			$scope.selectedNumberOfLicenses = 10;
			$scope.userGroups = [];
			$scope.selectedUserGroup = null;
			$scope.selectedExpiration = Date.today().add($rootScope.CONFIG.DEFAULT_EXPIRATION_DATE).days();
			$scope.selectedExpiration.setHours( 11, 59, 59, 0 );
			$scope.selectedMaintenance = Date.today().add($rootScope.CONFIG.DEFAULT_MAINTENANCE_DATE).days();
			$scope.selectedMaintenance.setHours( 11, 59, 59, 0 );
			
			$scope.createdDate = null;
			$scope.modifiedDate = null;
			$scope.systemUser = LoginService.getLoggedInUser();
					
			
			$scope.maxCheckoutTimeInHours = $rootScope.CONFIG.DEFAULT_MAX_CHECKOUT_TIME;
			$scope.availableForCheckout = false;
			
			$scope.checkoutTimeCollection = [];
			$scope.dateInputCount = 0;

			$scope.getSelectedProfile = function() {
				return $scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id});
			}

			$scope.getSelectedRole = function() {
				return $scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id});
			}



			$scope.createNewFloatingLicense = function() {				
				try {
					FloatingLicenseService.createNewFloatingLicense(
							$scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id}),
							$scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id}),  
							$scope.selectedUserGroup, 
							$scope.selectedNumberOfLicenses, 
							$scope.selectedExpiration, 
							$scope.selectedMaintenance,
							$scope.maxCheckoutTimeInHours,
							$scope.availableForCheckout,
							$scope.checkoutTimeCollection,
							$scope.createdDate,
							$scope.modifiedDate,
							$scope.systemUser,
								function(result) { $rootScope.$broadcast('usergroups:licenses:edit')  });	
								
				}
				catch (e) {
					dialogs.error("Failed to create floating license", e)
				}
				

			};
			
			$scope.setCustomerID = function(customerID) {
				$scope.userGroups = ServerLicensingService.getCustomerForId(customerID).groups;				
				$scope.selectedUserGroup = $scope.userGroups[$scope.userGroups.length-1];
				init();
				
			}
			
			$scope.setUserGroupID = function(userGroupID) {
				$scope.selectedUserGroup = UserGroupService.getUserGroupForId(userGroupID);
				init();
				
			}
			
			function init() {
				
				FloatingLicenseService.getFloatingLicensesInUserGroup($scope.selectedUserGroup, function(licenses){
					var assignedProfiles = licenses.map(function(license){return license.productProfile});
					var result = ProfileService.getListOfAvailableProfiles(assignedProfiles, true)
					
					$scope.profiles = result.profiles;
					$scope.selectedProfile = [];
					if (result.selectedProfile)
						$scope.selectedProfile = {id: result.selectedProfile.id};

					$scope.profileRoles = result.selectedProfile.profileRoles;
					if (result.selectedRole)
						$scope.selectedRole = {id : result.selectedRole.id};
	
				});
				//emptying floating license checkout time related fields.
				$scope.availableForCheckout = false;
				$scope.checkoutTimeCollection = [];
				$scope.dateInputCount = 0;
			}
			
		      /**
	         * Verification
	         * 
	         */
	        $scope.stepVerifications = [verifyStep1, verifyStep2, verifyStep3, verifyStep4, verifyStep5, verifyStep6];
	        $scope.curentVerification = null;
	        $scope.hasErrors = function() {
	        	if ($scope.curentVerification == null)
	        		return false;
	        	
	        	return !$scope.curentVerification();
	        }
	        
			$scope.setStep = function(step) {
				$scope.$apply(function() {
				    $scope.curentVerification = $scope.stepVerifications[step-1];
				});

				if (step == 2) {
					if (!$scope.selectedProfile || $scope.selectedProfile.length == 0)
					return;
				
					$scope.profileRoles = $scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id}).profileRoles;
					if ($scope.profileRoles && $scope.profileRoles.length > 0)
						$scope.selectedRole = {id : $scope.profileRoles[0].id};
				}
			}
			
			function verifyStep1() {
				return $scope.selectedProfile != null;
			}

			function verifyStep2() {
				return $scope.selectedRole != null;
			}
			
			function verifyStep3() {
				return $scope.selectedNumberOfLicenses > 0 && $scope.selectedNumberOfLicenses % 1 === 0;
			}
			
			function verifyStep4() {
				var floatingLicenseCheckoutConfigs = $scope.checkoutTimeCollection;
				var isValidNumber = true;
				
				//validate if available for checkout check box is selected and no checkout time is specified.
				if($scope.availableForCheckout && (floatingLicenseCheckoutConfigs == null || floatingLicenseCheckoutConfigs.length == 0)) {
					return false;
				}
				
				if(floatingLicenseCheckoutConfigs.length > 0 && $scope.availableForCheckout) {
					for(var i=0; i<floatingLicenseCheckoutConfigs.length; i++) {
						if(floatingLicenseCheckoutConfigs[i] < 0 || floatingLicenseCheckoutConfigs[i] % 1 !== 0) {
							isValidNumber = false;
						}
					}
				}
				
				if(!isValidNumber) {
					return false;
				}
				
				return $scope.maxCheckoutTimeInHours > 0 && $scope.maxCheckoutTimeInHours % 1 === 0;
			}
				
			function verifyStep5() {
				return $scope.selectedExpiration != null && $scope.selectedMaintenance != null;
			}

			function verifyStep6() {
				return true;
			}
			
			/**
			 * appends date-input directive
			 * 
			 */
			$scope.appendDateInput = function() {
				//create and append date-input directive 
				var el = $compile('<input type="number" class="form-control floating-label" placeholder="Number of days" min="1" ng-model="checkoutTimeCollection['+$scope.dateInputCount+']">')($scope);
				angular.element(document.getElementById("dateInput")).append(el);
				//increase counter
				$scope.dateInputCount = $scope.dateInputCount + 1;
			}
		
	}]);