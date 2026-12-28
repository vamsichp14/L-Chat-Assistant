/**
 * 
 */
angular.module('profiles').


	controller('configureProfileCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'ProfileService', '$controller',
	    function ($scope, $rootScope, $location, $log, dialogs, ProfileService, $controller) {

		// instantiate base controller
        $controller('profileTreeCtrl', {$scope:$scope, $rootScope:$rootScope});

		$scope.header = '';					
		$scope.profile = null;
		$scope.profileID = null;


		$scope.applySettings = function() {
			// iterate over all feature authorizations and copy versionEdit to version and accessLevelEdit to accessLevel
			var updatedPAs = [];
			$scope.profile.profileAuthorizations.forEach(function(pa){	

				if (pa.featureVersionId != pa.versionEdit || pa.accessLevelId != pa.accessLevelEdit) {
					pa.featureVersionId = pa.versionEdit;
					pa.accessLevelId = pa.accessLevelEdit;
					updatedPAs.push(pa);
				}
				
	    	});
	    		
			ProfileService.updateProfileAuthorizations($scope.profile, updatedPAs, null, function(errorMessage) {
				dialogs.error('Failed to save profile configuration', getServerErrorMessage(errorMessage))
			})
				
		}
	          
		$scope.setProfileID = function(id) {
			$scope.$apply(function() {
				$scope.profileID = id;
				ProfileService.getProfileForID(id, function(profile){
					$scope.profile = profile;

					// iterate over all feature authorizations and copy version to versionEdit and accessLevel to accessLevelEdit
					$scope.profile.profileAuthorizations.forEach(function(pa){
						pa.versionEdit = pa.featureVersionId
						pa.accessLevelEdit = pa.accessLevelId
					})

					$scope.createFeatureNodeTable($scope.profile);

				});
			});
		}

	}]);