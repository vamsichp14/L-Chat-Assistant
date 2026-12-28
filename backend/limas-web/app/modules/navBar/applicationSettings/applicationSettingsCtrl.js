/**
 * 
 */
angular.module('navBar').


	controller('applicationSettingsCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'ApplicationSettingsService', 'LoginService',
	    function ($scope, $rootScope, $location, $log, dialogs, ApplicationSettingsService, LoginService) {

		$scope.activeMenu = 1;
		$scope.oldPassword = ''
		
		$scope.applicationSettings = undefined;
		$scope.databases = Databases;
		$scope.isFileImport = false;

		$scope.applySettings = function() {
			
			// check if password was modified:
			if($scope.applicationSettings.defaultLoginConfig.password != '_default_') {
				$scope.applicationSettings.defaultLoginConfig.password = LoginService.hashPassword($scope.applicationSettings.defaultLoginConfig.password); 
			}
			else {
				$scope.applicationSettings.defaultLoginConfig.password = $scope.oldPassword;
			}
			var arr = $scope.applicationSettings.keyPairs;
			arr1 = arr.filter(function(e1){return e1.active !=false;});
			var valueArr = arr1.map(function(item){ return item.name.toUpperCase(); });
			var valueArr1 = arr.map(function(item){ return item.name });
			var publicArr = arr.map(function(item){ return item.publicKey });
			var privateArr = arr.map(function(item){ return item.privateKey });
			var isDuplicate = false;
			valueArr.forEach(function(value) {
				if(valueArr.indexOf(value) != valueArr.lastIndexOf(value)){
					isDuplicate = true;
					 return false;
				}
			})
				
			if(!isDuplicate && !(publicArr.indexOf("")> -1) && !(privateArr.indexOf("")> -1) && !(valueArr1.indexOf("")>-1)){
				ApplicationSettingsService.updateApplicationSettings($scope.applicationSettings, null, function(errorMessage) {
					dialogs.error('Failed to save application settings on server', getServerErrorMessage(errorMessage))
				});
			}else{
				dialogs.error('Duplicate or Empty name field ', getServerErrorMessage(""));
			}
		}
		
		$scope.generateSymmtericKey = function() {
			ApplicationSettingsService.generateSymmtericKey(function(response) {
				console.log(response);
			}, function(errorMessage) {
				dialogs.error('Failed to generate symmetric key on server', getServerErrorMessage(errorMessage))
			});
		};

		$scope.isConnectorSyncEnabled = false;
		ApplicationSettingsService.getConnectorSyncEnableStatus(function(result) {
			 $scope.isConnectorSyncEnabled = result.status;
			 console.log(result.status);
			 console.log($scope.isConnectorSyncEnabled);
				}, function(errorCode) {
				 dialogs.error('Failed to get connector sync flag from server.' + getServerErrorMessage(errorCode));
		 });
		
		$scope.deleteKeyPair = function(key) {
			$scope.applicationSettings.keyPairs.remove(key);
		}
		$scope.updateKeyPair = function(key) {
								// var arr =
								// $scope.applicationSettings.keyPairs;
								key.active = !key.active;
								var arr = $scope.applicationSettings.keyPairs;

								arr
										.forEach(function(keyPair) {
											if (keyPair.name == key.name
													&& keyPair.publicKey == key.publicKey
													&& keyPair.privateKey == key.privateKey) {
												$scope.applicationSettings.keyPairs
														.remove(keyPair);
												$scope.applicationSettings.keyPairs
														.push(key);
											}

										});

							}
		$scope.trueFalse = function(key) {
								if (key.id != null) {
									return true;
								}
								return false;
							}
		$scope.createNewKeyPair = function() {
			var keyPair = ApplicationSettingsService.createKeyPair();
			$scope.applicationSettings.keyPairs.push(keyPair);
		}
		
		$scope.loadApplicationSettings = function() {
			
		$scope.applicationSettings = undefined	

			ApplicationSettingsService.getApplicationSettings(function(settings) {
				
				$scope.applicationSettings = jQuery.extend(false, {},  settings);
				$scope.oldPassword = $scope.applicationSettings.defaultLoginConfig.password
				$scope.applicationSettings.defaultLoginConfig.password = '_default_'
					
			}, function(errorMessage) {
				dialogs.error('Failed to load application settings from server', getServerErrorMessage(errorMessage))
			})
			
			
			
		}
		

		/**
         * Import gdpr license
         */
		$scope.setSelectedFile = function(event){
			if (event.target.files.length == 0)
				return;
			
	        var file = event.target.files[0];
	        $scope.$apply(function() {
	        	$scope.selectedFile = file;
	        });
	    };
	    
	    $scope.selectedFile = null;
	    
	    $scope.import = function(){
			try{

			  if (FileReader.prototype.readAsBinaryString) {
				r = new FileReader();
              	r.onloadend = function(e){	
              		$scope.applicationSettings.gdprConfig.gdprLicense = e.target.result;
              	};
				  r.readAsBinaryString($scope.selectedFile);
			  }
			  else {
				r = new FileReader();
              	r.onloadend = function(e){
              		$scope.applicationSettings.gdprConfig.gdprLicense = e.target.result;
              	};

				  r.readAsArrayBuffer($scope.selectedFile);
			  }
              
			}
			catch (e) {
				dialogs.error('Error','Unable to read gdpr license from file.');
				return;
			}

        };
	          
	}]);