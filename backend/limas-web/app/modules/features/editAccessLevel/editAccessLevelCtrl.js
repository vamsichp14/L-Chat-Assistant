/**
 * 
 */
angular.module('features').


	controller('editAccessLevelCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'FeatureService', 'LoginService',
	    function ($scope, $rootScope, $location, $log, dialogs, FeatureService, LoginService) {

		$scope.parentFeature = null;
		$scope.accessLevel = null;
		$scope.oldAccessLevel = null;

		$scope.header = '';
		
		
		$scope.applySettings = function() {
			
			if ($scope.oldAccessLevel == null) // this is a new accessLevel
				FeatureService.addAccessLevel($scope.parentFeature, $scope.accessLevel, null, 
				function(errorMessage) {
					dialogs.error('Failed to create access level', getServerErrorMessage(errorMessage));
				});
			else // accessLevel update
				FeatureService.updateAccessLevel($scope.parentFeature, $scope.oldAccessLevel, $scope.accessLevel,null, 
				function(errorMessage) {
					dialogs.error('Failed to update access Level', getServerErrorMessage(errorMessage));
				});
		}
		
		$scope.setAccessLevelIDs = function(featureID, accessLevelId) {

			FeatureService.getFeatureByID(featureID, function(feature){
				$scope.parentFeature = feature;
				
				if (typeof accessLevelId == 'undefined') {
					$scope.header = "Create Access Level"
					$scope.oldAccessLevel = null;
					$scope.accessLevel = FeatureService.createAccessLevel($scope.parentFeature.id);
				
					
				}
				else {
					$scope.header = "Edit Access Level"
					$scope.oldAccessLevel = $scope.parentFeature.accessLevel.filter(function(accessLevel){return accessLevel.accessLevelId == accessLevelId;})[0];
					$scope.accessLevel = jQuery.extend(false, {}, $scope.oldAccessLevel);
					
				}
				
			});
		};

	}]);