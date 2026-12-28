/**
 * 
 */
angular.module('features').


	controller('editFeatureCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'FeatureService','sharedIDService',
	    function ($scope, $rootScope, $location, $log, dialogs, FeatureService,sharedIDService) {

		$scope.header = '';
		$scope.feature = null;
		$scope.oldFeature = null;
		$scope.parentFeatureID = null;
		$scope.featureID = null;
		
		$scope.applySettings = function() {
			if (typeof $scope.featureID == 'undefined')
				FeatureService.addFeature($scope.parentFeature, $scope.feature, function(result) {
					// automaticaly show details:
					$scope.features.add(result);
					var dataArrayFeature = [result];
                    sharedIDService.setSharedDataFeature(dataArrayFeature);
				}, function(errorCode) {
					dialogs.error('Failed to add feature', getServerErrorMessage(errorCode));
				});
			else
				FeatureService.updateFeature($scope.oldFeature, $scope.feature, null, function(errorMessage) {
					dialogs.error('Failed to update feature', getServerErrorMessage(errorCode));
				});
		}
		
		$scope.setFeatureIDs = function(parentFeatureID, featureID) {
			$scope.parentFeatureID = parentFeatureID;
			$scope.featureID = featureID;

			if (typeof $scope.featureID == 'undefined') {
				$scope.header = "Create Feature"
				$scope.feature = FeatureService.createFeature();
				
				if (typeof $scope.parentFeatureID != 'undefined' && $scope.parentFeatureID != '') {
					FeatureService.getFeatureByID(parentFeatureID, function(feature){$scope.parentFeature = feature;});
				}
				else {
					$scope.parentFeature = null;
				}
			}
			else {
				$scope.header = "Edit Feature"
				
				FeatureService.getFeatureByID(featureID, function(feature){
					$scope.oldFeature = feature;
					$scope.feature = jQuery.extend(false, {}, $scope.oldFeature);
				});
			}
			
			

				
		};
		
		

	          
	}]);