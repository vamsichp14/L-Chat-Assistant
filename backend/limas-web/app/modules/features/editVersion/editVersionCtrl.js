/**
 * 
 */
angular.module('features').


	controller('editVersionCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'FeatureService', 'LicensingBackendService', 'ApplicationSettingsService', 'LoginService',
	    function ($scope, $rootScope, $location, $log, dialogs, FeatureService, LicensingBackendService, ApplicationSettingsService, LoginService) {

		$scope.feature = null;
		$scope.version = null;
		$scope.oldVersion = null;
		$scope.updateFileReference = null;

		$scope.header = '';
		$scope.updateType = 'Data update';
		
		$scope.isDataUpdate = true;
		$scope.selectedFile = {};
		$scope.selectedFile.src = '';
		
		$scope.applySettings = function() {
			
			// new file selected: first upload file, then update version in DB
			if ($scope.selectedFile.src) {
				// set parameters for uploadFileDialog:
				$rootScope.fileToUpload = $scope.selectedFile.src;
				$rootScope.feature = $scope.feature;
				$rootScope.version = $scope.version;
				$rootScope.oldVersion = $scope. oldVersion;
				$rootScope.isDataUpdate = $scope.isDataUpdate;
				$rootScope.version.size;
				$rootScope.version.availableVersionDate;
				$rootScope.version.uploadUpdates;
			
				//open upload dialog:
				$('#uploadFileDialogCtrl').modal('show');


			}
			// only update version in DB
			else {
				if ($scope.oldVersion == null) 
					FeatureService.addVersion($scope.feature, $scope.version, null,	function(errorMessage) {
						dialogs.error('Failed to create feature version', getServerErrorMessage(errorMessage));
					});
				else // version update
					FeatureService.updateVersion($scope.feature, $scope.oldVersion, $scope.version, null, function(errorMessage) {
						dialogs.error('Failed to update feature version', getServerErrorMessage(errorMessage));
					});				
			}

		}
		
		/**
		 * Initialize dialog
		 */
		$scope.setVersionIDs = function(featureID, versionValue) {

			$scope.updateFileReference = null;
			$scope.updateSettingsValid = false;

			ApplicationSettingsService.getApplicationSettings(function(settings) {
				
				if(settings.updateConfig.squirrelUpdateServer) {
					$scope.updateSettingsValid = true;
				}
				
				if (!settings || !settings.updateConfig || 
					 !settings.updateConfig.directory ||
					 !settings.updateConfig.dataSubDirectory  || 
					 !settings.updateConfig.applicationSubDirectory)
					return;
					
					$scope.updateSettingsValid = true;
				
			});


			FeatureService.getFeatureByID(featureID, function(feature){
				$scope.feature = feature;
				
				if (typeof versionValue == 'undefined') {
					$scope.header = "Create Version"
					$scope.oldVersion = null;
					$scope.version = FeatureService.createVersion($scope.feature.id);
				
					
				}
				else {
					$scope.header = "Edit Version"
					$scope.oldVersion = $scope.feature.featureVersion.filter(function(version){return version.featureVersion == versionValue;})[0];
					$scope.version = jQuery.extend(false, {}, $scope.oldVersion);
					
				}
				
				$scope.updateFileReference = $scope.version.updateFileReference;
				$scope.selectedFile.src = undefined;
				
				// in case of a root feature, this must be an application update
				// otherwise, it is an data update
				if ($scope.feature.parent == null) {
					$scope.isDataUpdate = false;
					$scope.updateType = 'Application update';
				}
				else {
					$scope.isDataUpdate = true;
					$scope.updateType = 'Data update';
				}
					
				
				
			});
		};

		/**
		 * Delete version on update server, then update version in DB
		 */
		$scope.deleteUpdateFileReference = function() {

			// new version: reset values
			if ($scope.oldVersion == null) {
				$scope.updateFileReference = undefined
				return;
			}
		
			// delete version on update server, then update version in DB
			LicensingBackendService.deleteUpdateFile($scope.feature, $scope.version, LoginService.getLoggedInUserName(), 
				function(result) {
					$scope.version.updateFileReference = undefined;
					$scope.version.dataUpdate = false;
					$scope.version.systemUser = undefined;
					$scope.version.size = undefined;
					$scope.version.availableVersionDate = undefined;
					$scope.oldVersion.size = undefined;
					$scope.oldVersion.availableVersionDate = undefined;	
					// update version in DB:
					$scope.version.updateComment = '';
					FeatureService.updateVersion($scope.feature, $scope.oldVersion, $scope.version, 
					function(result) {
						$scope.oldVersion = $scope.feature.featureVersion.filter(function(version){return version.featureVersion == $scope.version.featureVersion;})[0]
						$scope.updateFileReference = undefined;
					} ,function(errorMessage) {
						dialogs.error('Failed to update feature version', getServerErrorMessage(errorMessage))
					});

				}, 
				function(errorMessage) {
					dialogs.error('Failed to remove update file from update server', getServerErrorMessage(errorMessage))
				});

		}
	    
	}]);