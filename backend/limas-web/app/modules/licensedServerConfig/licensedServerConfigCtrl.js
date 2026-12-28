angular.module('limasApp').
	controller('licensedServerConfigCtrl', ['$rootScope', '$scope', 'dialogs', 'LicensedServerConfigService',
	    function ($rootScope, $scope, dialogs, LicensedServerConfigService) {

		$scope.setLicenseFile= function(changeEvent) {
			$scope.$apply(function() {
				$scope.licenseFile = changeEvent.target.files[0];
			})
		}
		
	$scope.licenseFile = null;
	$scope.kpitMail = $rootScope.CONFIG.KPIT_MAIL;
	
	$scope.importServerLicense = function() {
		if($rootScope.isManipulated){
			var reader = new FileReader();        
			reader.onload = function(onLoadEvent) {
				var license = onLoadEvent.target.result;			
				LicensedServerConfigService.importUpdatedServerLicense(license, function(result) {
					dialogs.notify('License import finished', 'Updated Server license was imported into the server.');
				}, function(errorMessage) {
					dialogs.error('Failed to upload license file', getServerErrorMessage(errorMessage))
				})    			
			};
			reader.readAsText($scope.licenseFile);	
		}else{		
			var reader = new FileReader();
			reader.onload = function(onLoadEvent) {
				var license = onLoadEvent.target.result;
				LicensedServerConfigService.importServerLicense(license, function(result) {
					dialogs.notify('License import finished', 'Server license was imported into the server.')
				}, function(errorMessage) {
					dialogs.error('Failed to upload license file', getServerErrorMessage(errorMessage))
				});
			};
			reader.readAsText($scope.licenseFile);		
		}
	}
	
//	$scope.hardwareId = ''
//	
//	$scope.requestHardwareId = function() {
//		LicensedServerConfigService.requestHardwareId(function(result) {
//			$scope.hardwareId = result;
//		})
//	}
	

}])