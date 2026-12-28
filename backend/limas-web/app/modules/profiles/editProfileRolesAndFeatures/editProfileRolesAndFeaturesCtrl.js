/**
 * 
 */
angular.module('profiles').


	controller('editProfileRolesAndFeaturesCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'ProfileService', 'FeatureService',
	    function ($scope, $rootScope, $location, $log, dialogs, ProfileService, FeatureService) {

		$scope.header = '';

		$scope.newRoleName = '';
		$scope.newRoleValue = '';
		$scope.profileID = null;
		$scope.oldProfile = null;

		$scope.allParentFeatures = [];
		$scope.selectableFeatures = [];
		$scope.selectedFeatures = [];
		$scope.newLicensePingbackTime = this;
		$scope.isPingbackEnabled = this;

		$scope.featureText = {buttonDefaultText: 'Add feature'};
		$scope.featureSettings = {
				displayProp: 'name', 
				idProp: 'id',
				enableSearch: true,
				selectionLimit: 1,
				closeOnSelect: true,
				smartButtonMaxItems: 1,
				smartButtonTextConverter: function(itemText, originalItem) {			        
					return itemText;
				},
				buttonClasses: 'btn btn-info',
				scrollable: true
			};
						
	          
		$scope.setProfileID = function(id) {
			

			$scope.$apply(function() {
				
				$scope.selectableFeatures = [];
				$scope.selectedFeatures = [];
				$scope.allParentFeatures = [];
				$scope.newRoleName = '';
				$scope.newRoleValue = '';
				
				$scope.profileID = id;

				
				FeatureService.getFeatures(function(features) {
					var allFeatures = [];
					for(var i=0; i<features.length; i++){
						if(!features[i].isCustomerConfig){
							allFeatures.push(features[i]);
						}
					}
					$scope.allParentFeatures = [];
					$scope.header = "Edit profile features & roles"

					// get list of all parent features
						allFeatures.filter(function(feature){return feature.parent == null}).forEach(function(feature){
						$scope.allParentFeatures.push(feature);
					});	
					
					
				
					ProfileService.getProfileForID(id, function(profile){
						$scope.oldProfile = profile;
						
						$scope.isPingbackEnabled = $scope.oldProfile.pingbackTimeEnabled;
						if($scope.oldProfile.pingbackTimeEnabled) {
							$scope.newLicensePingbackTime = profile.licensePingbackTime;
							$scope.newLicensePingbackTime.pingbackTime = profile.licensePingbackTime.pingbackTime;
						}
						
						if (!$scope.oldProfile.features)
							$scope.oldProfile.features = []
						
						// init selectable features: all parent features minus the features already assigned to the profile
						$scope.selectableFeatures =[];
						$scope.allParentFeatures.forEach(function(feature) {
							if (!$scope.oldProfile.features.some(function(f){return f.id == feature.id})) {
								this.push(feature)
							}
						}, $scope.selectableFeatures)


	
						// init tooltip:
						$scope.showTooltip = $scope.oldProfile.features.length == 0 && $scope.oldProfile.profileRoles.length == 0;

					});


					
					
				})
			});
		}



		$scope.closeDialog = function(modal) {

			// manually close the dialog:
			var elem = angular.element(".modal");

			// check if there are any pending changes:
			if ($scope.newRoleName != '') {
				var dlg = dialogs.confirm("Pending data", "You have unsaved user role data. Do you really want to close the dialog?")
				dlg.result.then(function(btn){
					elem.modal('hide')
				});
				return;
			}

			elem.modal('hide')
		}


		/**
		 * Check for duplicate role values
		 */
		$scope.roleValueError = '';
		$scope.checkRoleValues = function() {

			if ($scope.oldProfile.profileRoles.clone().add({name: $scope.newRoleName, value: $scope.newRoleValue}).unique('value').length < $scope.oldProfile.profileRoles.length + 1) {
				$scope.roleValueError = 'No duplicate role values allowed!';
			}
			else {
				$scope.roleValueError = '';
			}
			
		}
		

		/**
		 * Check for duplicate role names
		 */
		$scope.roleNameError = '';
		$scope.checkRoleNames = function() {
			
			if ($scope.oldProfile.profileRoles.clone().add({name: $scope.newRoleName, value: $scope.newRoleValue}).unique('name').length < $scope.oldProfile.profileRoles.length + 1) {
				$scope.roleNameError = 'No duplicate role names allowed!';
			}
			else {
				$scope.roleNameError = '';
			}			
		}
			
		/**
		 * FEATURE editing
		 */
		$scope.featureEvents = {
			onItemSelect: addFeature	
		};

		// add feature
		function addFeature(feature) {

			var selectedFeature = $scope.allParentFeatures.find(function(f){return f.id == feature.id});
			if (!selectedFeature)
				return;

			// update profile on server:
			ProfileService.addFeatureToProfile($scope.oldProfile, selectedFeature, function(profile) {
				$scope.selectableFeatures.remove(function(f){return f.id == feature.id});
				$scope.selectedFeatures = [];

				$rootScope.$broadcast('profiles:edit')

			},
			function(errorMessage) {dialogs.error ('Failed to add feature to profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!

		}

		// mark feature as deleted
		$scope.deleteFeature = function(feature) {

			// update profile on server:
			ProfileService.removeFeatureFromProfile($scope.oldProfile,feature, function(profile) {
				$scope.selectableFeatures.push(feature);

				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to remove feature from profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!

			
		};


		/**
		 * ROLE editing
		 */


		$scope.deleteRole = function(role) {

			// update profile on server:
			ProfileService.removeRoleFromProfile($scope.oldProfile,role, function(profile) {
				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to remove role from profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!
		};

		$scope.updateRole	= function(role) {

			// update profile on server:
			ProfileService.updateRoleInProfile($scope.oldProfile, role, function(profile) {

				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to update role from profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!
		};

		// add role
		$scope.addRole = function() {

			var newRole = ProfileService.createRole($scope.oldProfile.id);
			newRole.name = $scope.newRoleName;
			newRole.value = $scope.newRoleValue;

			// update profile on server:
			ProfileService.addRoleToProfile($scope.oldProfile, newRole, function(profile) {
				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to add role to profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!

			$scope.newRoleName = ''
			$scope.newRoleValue = ''
		};

		$scope.canAddRole = function() {
			return  $scope.roleNameError == '' && $scope.roleValueError == '' && $scope.newRoleName && $scope.newRoleName.length != 0
		}
		
		// add PingBack
		$scope.addPingBack = function() {
			var newLicensePingbackTime;
			if($scope.oldProfile.isPingbackTimeEnabled) {
				newLicensePingbackTime = $scope.oldProfile.licensePingbackTime;
				newLicensePingbackTime.pingbackTime = $scope.newLicensePingbackTime.pingbackTime;
			} else {
				$scope.oldProfile.pingbackTimeEnabled = $scope.isPingbackEnabled;
				newLicensePingbackTime = ProfileService.createNewLicensePingbackTime($scope.oldProfile);
				newLicensePingbackTime.pingbackTime = $scope.newLicensePingbackTime.pingbackTime;
				$scope.oldProfile.licensePingbackTime = newLicensePingbackTime;
			}

			// update pingbacktime on server:
			ProfileService.updateProfileWithPingBackTime($scope.oldProfile, function(profile){
				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to add pingbacktime to profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!

		};

		$scope.canAddPingBack = function() {
			return  $scope.newLicensePingbackTime.pingbackTime && $scope.newLicensePingbackTime.pingbackTime.length != 0;
		}
		
		$scope.deletePingBack = function() {
				
				$scope.isPingbackEnabled = false;
				$scope.oldProfile.pingbackTimeEnabled = false;
				$scope.oldProfile.licensePingbackTime = null;

			// update pingbacktime on server:
			ProfileService.updateProfileWithPingBackTime($scope.oldProfile, function(profile){
				$rootScope.$broadcast('profiles:edit')
			},
			function(errorMessage) {dialogs.error ('Failed to add pingbacktime to profile', getServerErrorMessage(errorMessage))}); // true: do not show notification!

		};


	}]);