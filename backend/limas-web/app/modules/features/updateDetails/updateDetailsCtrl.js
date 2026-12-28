/**
 * 
 */
angular.module('features').


	controller('updateDetailsCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'FeatureService', 'LicensingBackendService',
	    function ($scope, $rootScope, $location, $log, dialogs, FeatureService, LicensingBackendService) {

		$scope.version = undefined;
		$scope.feature = undefined;
		
		$scope.setVersion = function(featureID, versionID) {
			
			FeatureService.getFeatureByID(featureID, function(feature){
				$scope.feature = feature;
				
				for (var i = 0; i < $scope.feature.featureVersion.length; i++) {
					var v = $scope.feature.featureVersion[i];
					if (v.id == versionID) {
						$scope.version = v;
						break;
					}
				} 
			});			
		}
        
		$scope.deleteUpdateFile = function() {
       	 FeatureService.deleteUpdateFile($scope.feature, $scope.version, null, function(errorMessage) {dialogs.error('Failed to delete update file on backend', getServerErrorMessage(errorMessage))});
       	LicensingBackendService.deleteUpdateFile($scope.feature, $scope.version, null, function(errorMessage) {dialogs.error('Failed to remove update file from update server', getServerErrorMessage(errorMessage))});
        }
		
		$scope.download = function() {
			LicensingBackendService.downloadUpdateFile($scope.feature, $scope.version);
		}
	          
	}]);