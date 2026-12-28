/**
 * 
 */
angular.module('userLicenses').


	controller('newStandardLicenseCtrl', ['$scope', '$rootScope', '$compile', '$location', '$log', 'LoginService' ,'UserGroupService', 'StandardLicenseService', 'GlobalSettingsService', 'ProfileService','ServerLicensingService','dialogs','CustomerService',
	    function ($scope, $rootScope, $compile, $location, $log, LoginService, UserGroupService, StandardLicenseService, GlobalSettingsService,ProfileService,ServerLicensingService,dialogs, CustomerService) {

			$scope.minDate = GlobalSettingsService.minDate;				
			$scope.profiles = [];			
			$scope.selectedProfile = [];
			$scope.profileRoles = [];
			$scope.selectedRole = [];
			$scope.selectedNumberOfLicenses = 10;
			$scope.userGroups = [];
			$scope.selectedCustomer = null;
			$scope.customer = null;
			$scope.selectedExpiration = Date.today().add($rootScope.CONFIG.DEFAULT_EXPIRATION_DATE).days();
			$scope.selectedMaintenance = Date.today().add($rootScope.CONFIG.DEFAULT_MAINTENANCE_DATE).days();			
			$scope.createdDate = Date.today();
			$scope.modifiedDate = Date.today();
			$scope.systemUser = LoginService.getLoggedInUser();		

			CustomerService.getCustomers( function(Customers) {
				for(var k = 0; k < Customers.length; k++){						
					$scope.selectedCustomer = Customers[k];						
				}
			},
			function(errorCode) {
				dialogs.error('Failed to get customer', getServerErrorMessage(errorCode))
			});
			 
			$scope.getSelectedProfile = function() {
				return $scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id});
			}

			$scope.getSelectedRole = function() {
				return $scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id});
			}
			
			$scope.createNewStandardLicense = function() {				
				try {					
					StandardLicenseService.createNewStandardLicense(
							$scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id}),
							$scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id}),  
							$scope.selectedCustomer, 
							$scope.customer,
							$scope.selectedNumberOfLicenses, 
							$scope.selectedExpiration, 
							$scope.selectedMaintenance,							
							$scope.createdDate,
							$scope.modifiedDate,
							$scope.systemUser,
							function(result) {  
								if ($scope.selectedCustomer.id) {
									var customer = ServerLicensingService.getCustomerForId($scope.selectedCustomer.id)
									if (customer) {										
										customer.standardLicenseConfigs.push(result);
									}										 
								}
							});								
				}
				catch (e) {
					dialogs.error("Failed to create standard license", e)
				}
			};
			
			
			$scope.setCustomerID = function(customerID) {
				$scope.selectedCustomer = ServerLicensingService.getCustomerForId(customerID);
				init();				
			}
			
			function init() {				
				StandardLicenseService.getStandardLicensesInCustomer($scope.selectedCustomer, function(licenses){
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
			}
			
		      /**
	         * Verification
	         * 
	         */
	        $scope.stepVerifications = [verifyStep1, verifyStep2, verifyStep3, verifyStep4, verifyStep5];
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
				return $scope.selectedExpiration != null && $scope.selectedMaintenance != null;
			}

			function verifyStep5() {
				return true;
			}			
		
	}]);