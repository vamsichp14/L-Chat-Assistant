/**
 * 
 */
angular.module('profiles').


	controller('editProfileCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'ProfileService', 'FeatureService','sharedIDService',
	    function ($scope, $rootScope, $location, $log, dialogs, ProfileService, FeatureService,sharedIDService) {

		$scope.header = '';
		$scope.profileName = '',
		$scope.profileID = null;
		$scope.oldProfile = null;


		$scope.applySettings = function() {

			if (typeof $scope.profileID == 'undefined') {
				
				// first: add empty profile
				var profile = ProfileService.createProfile(undefined, $scope.profileName);
				ProfileService.addProfile(profile, function(result) {
				var dataArray = [result];
                sharedIDService.setSharedDataProfile(dataArray);
					// automaticaly show details:
					ProfileService.getShowProfileDetails().add(result)
				}, 
				function(errorMessage) {dialogs.error ('Failed to create profile', getServerErrorMessage(errorMessage))});
				
				
			}
			else {
				
				ProfileService.updateProfileName($scope.oldProfile,$scope.profileName, null, 
				function(errorMessage) {dialogs.error ('Failed to update profile name', getServerErrorMessage(errorMessage))}, true); // true: do not show notification!

				
			}
				
		}
	          
		$scope.setProfileID = function(id) {
			$scope.profileID = id;

			if (!(typeof $scope.profileID == 'undefined')) {
				$scope.header = 'Update profile';
				
				ProfileService.getProfileForID(id, function(profile){
						$scope.oldProfile = profile;
						$scope.profileName = profile.name;
				});
			}
			else {
				$scope.header = 'Create profile';
				$scope.profileName = ''
			}

		}

	}]);