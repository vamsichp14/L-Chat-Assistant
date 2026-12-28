/**
 * 
 */
angular.module('userLicenses').


	controller('newUserLicenseCtrl', ['$scope', '$rootScope', '$location', '$log', 'UserService', 'GlobalSettingsService', 'ProfileService','dialogs','sharedIDService',
	    function ($scope, $rootScope, $location, $log, UserService, GlobalSettingsService,ProfileService, dialogs,sharedIDService) {

			$scope.selectedHardwareIds = [];
			$scope.hardwareIds = [];
			$scope.hardwareIdSettings = {
				displayProp: 'name', 
				idProp: 'id',
				enableSearch: true,
				smartButtonMaxItems: 3,
				smartButtonTextConverter: function(itemText, originalItem) {			        
					return itemText;
				},
				buttonClasses: 'btn btn-info',
				scrollable: true
			};

			$scope.profiles = [];
			$scope.selectedProfile = [];

			$scope.profileRoles = [];
			$scope.selectedRole = [];

			$scope.selectedUser = null;
			$scope.isProfileditingPage = true;
			
			$scope.getSelectedProfile = function() {
				return $scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id});
			}

			$scope.getSelectedRole = function() {
				return $scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id});
			}


			$scope.createNewUserLicense = function() {
				
				try {
						UserService.createUserLicense($scope.selectedUser, 
								$scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id}),
								$scope.profileRoles.find(function(profileRole){return profileRole.id == $scope.selectedRole.id}),  
								$scope.selectedExpiration, 
								$scope.selectedMaintenance, 
								$scope.selectedHardwareIds,
								function(){$rootScope.$broadcast('users:edit');});
				}
				catch (e) {
					dialogs.error("Failed to create license", e)
				}
			};
			
			$scope.getProfileName = function(profile) {
				return ProfileService.getProfileForID(profile.id).name;
			}

			$scope.setUserID = function(userID) {

				$scope.selectedHardwareIds = [];
				var uuidOfGroup = sharedIDService.getUUIDOfGroup(userID);
				UserService.getUserByID(uuidOfGroup, function(user) {
					$scope.selectedUser = user;
					// this is a workaround to the multiselect: it requires a name property for hardware IDs
					$scope.hardwareIds = $scope.selectedUser.hardwareIds;
					$scope.hardwareIds.forEach(function(id) {
						id.name = id.hardwareId; 
						$scope.selectedHardwareIds.push(id);

					})

					
					
				});
			};

			$scope.initProfiles = function() {
					// create list of hwIDs (name only)
					var hardwareIds = $scope.selectedHardwareIds.
						map(function(hwId){return $scope.selectedUser.hardwareIds.find(function(userHwID){return userHwID.id == hwId.id})}).
						map(function(hwid){return hwid.hardwareId})

					var assignedProfiles = UserService.getAssignedProfilesForHwIds($scope.selectedUser, hardwareIds);
					var result = ProfileService.getListOfAvailableProfiles(assignedProfiles, false)

					$scope.profiles = result.profiles;
					$scope.selectedProfile = [];
					$scope.profileRoles = [];
					$scope.selectedRole = [];
					
					if ($scope.profiles.length == 0) {
						return;
					}
						


					if (result.selectedProfile)
						$scope.selectedProfile = {id: result.selectedProfile.id, licensePingbackTime: result.selectedProfile.licensePingbackTime};

					$scope.profileRoles = result.selectedProfile.profileRoles;
					if (result.selectedRole)
						$scope.selectedRole = {id : result.selectedRole.id};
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
					$scope.initProfiles();
				}

				if (step == 3) {
					if (!$scope.selectedProfile || $scope.selectedProfile.length == 0)
						return;
				
					$scope.profileRoles = $scope.profiles.find(function(profile){return profile.id == $scope.selectedProfile.id}).profileRoles;
					if ($scope.profileRoles && $scope.profileRoles.length > 0)
						$scope.selectedRole = {id : $scope.profileRoles[0].id};
					
					ProfileService.getProfileForID($scope.selectedProfile.id, function(profile){
					if (profile.licensePingbackTime != null){
						$scope.selectedExpiration = Date.today().add(profile.licensePingbackTime.pingbackTime).days();
						$scope.selectedExpiration.setHours( 11, 59, 59, 0 );
						$scope.selectedMaintenance = Date.today().add(profile.licensePingbackTime.pingbackTime).days();
						$scope.selectedMaintenance.setHours( 11, 59, 59, 0 );
					} 
					else {
						$scope.selectedExpiration = Date.today().add($rootScope.CONFIG.DEFAULT_EXPIRATION_DATE).days();
						$scope.selectedExpiration.setHours( 11, 59, 59, 0 );
						$scope.selectedMaintenance = Date.today().add($rootScope.CONFIG.DEFAULT_MAINTENANCE_DATE).days();
						$scope.selectedMaintenance.setHours( 11, 59, 59, 0 );
					}
					});
					
				}

			}

			function verifyStep1() {
				return $scope.selectedHardwareIds != null && $scope.selectedHardwareIds.length > 0;
			}
			
			function verifyStep2() {
				return $scope.profiles.length > 0 && $scope.selectedProfile != null;
			}

			function verifyStep3() {
				return $scope.selectedRole != null;
			}
			
			function verifyStep4() {
				return $scope.selectedExpiration != null && $scope.selectedMaintenance != null;
			}
			
			function verifyStep5() {
				return true;
			}
				
		
	}]);