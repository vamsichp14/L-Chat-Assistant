angular.module('navBar').
controller('updatedCustomerLicenseCtrl', ['$rootScope', '$http', '$scope', 'dialogs','UserGroupService','FeatureService','ProfileService','SystemUserService','CustomerService', 'LicensedServerConfigService','ServerLicensingService','StandardLicenseService',
                                          function ($rootScope, $http, $scope, dialogs,UserGroupService,FeatureService,ProfileService, SystemUserService, CustomerService, LicensedServerConfigService, ServerLicensingService, StandardLicenseService) {

	$scope.setLicenseFile= function(changeEvent) {
		$scope.$apply(function() {
			$scope.licenseFile = changeEvent.target.files[0];
		})
	}
	$scope.importUpdatedServerLicense = function() {		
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
	}	
}]);