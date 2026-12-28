/**
 * 
 */
angular.module('profiles').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/profiles', {
	    templateUrl: 'modules/profiles/profiles.html',
	    controller: 'profilesCtrl'
	  });
	}]).

	controller('profilesCtrl', ['$scope', '$rootScope', '$log', 'dialogs','FeatureService','sharedIDService', 'ProfileService',
	    function ($scope,$rootScope, $log,dialogs,FeatureService,sharedIDService, ProfileService) {

		$scope.profiles = undefined;
		
		function getProfiles() {
			ProfileService.getProfiles(function(profiles){
				$scope.profiles = profiles;
				sharedIDService.setSharedDataProfile($scope.profiles);
				
			},
			function(errorMessage) {
				dialogs.error('Failed to request profiles from server', getServerErrorMessage(errorMessage));
			});
		}
		
		getProfiles();

		/**
		 * Observe profile editing to update the list of profiles
		 */
        $rootScope.$on('profiles:edit', function(event, args) {
        	getProfiles();
        });
		
		
		/**
		 * FILTERS
		 */
		$scope.profileFilter = '';
		$scope.featureFilter = '';

		
		// reset filter settings:
		$scope.clearFilter = function () {
			$scope.profileFilter = '';
			$scope.featureFilter = '';
		}
		
		$scope.checkFeatureFilter = function(profile) {
			
			if ($scope.featureFilter == '')
				return true;
			
			for (var i = 0; i < profile.features.length; i++) {
				if (FeatureService.getFeatureByName( profile.features[i], $scope.featureFilter ))
					return true;
			}
			
			return false;
		}
		
		/**
		 * Feature multiselect
		 */
/*		$scope.features = undefined;
		
		function getFeatures() {
			FeatureService.getFeatures(function(features){
				$scope.features = features;
			},
			function(errorMessage) {
				dialogs.error('Failed to request featues from server', getServerErrorMessage(errorMessage));
			});
		}
		
		getFeatures();
  */     
        $scope.deleteProfile = function(profile) {
        	

	       		var dlg = dialogs.confirm("Delete profile", "Confirm to delete profile '" 
						+ profile.name 
						+ "'");    	           	
	   	
	   	
				dlg.result.then(function(btn){
					ProfileService.deleteProfile(profile, function(){
						getProfiles();
					},
					function(errorMessage) {
						dialogs.error('Failed to delete profile from server', getServerErrorMessage(errorMessage));
					});
				});

        	
        }
        
        $scope.canDelete = function(profile) {
        	return profile.assignedUserCount == 0 && profile.assignedLicenseCount == 0; 
        }

		$scope.isReadOnly = function(profile) {
			return profile.isCustomerConfig == true;
		}

		$scope.getDeleteProfileTooltip = function(profile) {

			if (!$scope.canDelete(profile))
				return 'Licenses exists for this profile. Deleting the profile is not permitted!'
			else
				return 'Delete profile'
		}
		
		
		$scope.toggleShowProfileConfiguration = function(profile) {
			if (ProfileService.getShowProfileDetails().has(profile))
				ProfileService.getShowProfileDetails().delete(profile)
			else
				ProfileService.getShowProfileDetails().add(profile)
		}

		$scope.showProfileDetails = function(profile) {
			return ProfileService.getShowProfileDetails().has(profile)
		}
        
        
	}]);