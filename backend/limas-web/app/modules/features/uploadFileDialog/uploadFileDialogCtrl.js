/**
 * 
 */
angular.module('features').


	controller('uploadFileDialogCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'LicensingBackendService', 'LoginService', 'FeatureService',
	    function ($scope, $rootScope, $location, $log, dialogs, LicensingBackendService, LoginService, FeatureService) {

		$scope.selectedFile = undefined
		$scope.header = 'Upload file'
		$scope.errorMsgHeader = undefined
		$scope.errorMsg = undefined

		$scope.run = function() {
			// init own parameters
			$scope.header = "Upload file '" +  $rootScope.fileToUpload.name + "'"
			$scope.errorMsgHeader = undefined
			$scope.errorMsg = undefined
			
			// overtake parameters set in editVersion dialog
			$scope.feature =  $rootScope.feature;
			$scope.fileToUpload = $rootScope.fileToUpload;
			$scope.version = $rootScope.version;
			$scope.oldVersion = $rootScope.oldVersion;
			$scope.isDataUpdate = $scope.isDataUpdate;
			$scope.uploadFinished = false;
			
			LicensingBackendService.uploadUpdateFile($scope.feature, $scope.version, $scope.fileToUpload, LoginService.getLoggedInUserName(), $scope.errorMsg, 
				function(result) {
					$scope.uploadFinished = true;
					$scope.version.updateFileReference = $scope.fileToUpload.name;
					$scope.version.systemUser = LoginService.getLoggedInUser();
					$scope.version.dataUpdate = $scope.isDataUpdate;
					$scope.version.size = $scope.fileToUpload.size;
					$scope.version.uploadUpdates = true;
					// this is a new version
					if ($scope.oldVersion == null) 
						FeatureService.addVersion($scope.feature, $scope.version, null,	function(errorMessage) {
							dialogs.error('Failed to create feature version', getServerErrorMessage(errorMessage));
						});
					else // version update
					{
						$scope.oldVersion.uploadUpdates = true;
						$scope.oldVersion.size = $scope.fileToUpload.size;
						FeatureService.updateVersion($scope.feature, $scope.oldVersion, $scope.version,null, function(errorMessage) {
							dialogs.error('Failed to update feature version', getServerErrorMessage(errorMessage));
						});
					}
				}, 
				function(errorMsg){
					$scope.errorMsg = errorMsg;
					$scope.errorMsgHeader = 'Failed to upload file'
				});

		}
	          
	}]);