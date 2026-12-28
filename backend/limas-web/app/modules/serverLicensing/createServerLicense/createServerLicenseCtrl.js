/**
 * 
 */
angular.module('serverLicensing').


	controller('createServerLicenseCtrl', ['$scope', '$rootScope', '$location', '$log', 'ServerLicensingService', 'LicensingBackendService','sharedIDService',
	    function ($scope, $rootScope, $location, $log, ServerLicensingService, LicensingBackendService,sharedIDService) {

		$scope.customer = undefined;
		$scope.customerID = '';
		$scope.filename = '';

		$scope.setCustomerID = function(customerID) {
			 $scope.customerID = customerID;
			 $scope.customer = ServerLicensingService.getCustomerForId(customerID);
			 $scope.filename = $scope.customer.name + '_server_license.txt';
		};
		
        
		
		$scope.applySettings = function() {
			var custID = sharedIDService.getCustUUID($scope.customer.id)
			ServerLicensingService.createServerLicense(custID, $scope.filename);
		}
			

			
			
			
			


		
		
		
		

		
		
		
	}]);