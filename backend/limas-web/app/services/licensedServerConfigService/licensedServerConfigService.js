angular.module('limasApp').
  
factory('LicensedServerConfigService', ['$log', '$rootScope', 'LimasVMService', 'ServerLicensingService', 'LoginService', 'CustomerService',
    function($log, $rootScope, LimasVMService, ServerLicensingService, LoginService, CustomerService) {

    return {
    	importServerLicense: function(licenseFile, successCallback, errorCallback) {
    		
    		// create a customer, add the license to it and send it to the server:
    		var customer = ServerLicensingService.createCustomer();
			customer.customerLicense = licenseFile;
			
			ServerLicensingService.uploadCustomerWithLicense(customer, function(result) {
    			
    			LoginService.getLimasState();
    			
    			if (successCallback)
    				successCallback(result)
    		}, errorCallback);
    		
    	},
    	
    	importUpdatedServerLicense: function(licenseFile, successCallback, errorCallback) {
    		// create a customer, add the license to it and send it to the server:
    		var customer = ServerLicensingService.createCustomer();
    		customer.customerLicense = licenseFile;    		
    		ServerLicensingService.updateCustomerWithNewLicense(customer, function(result) {	
    			LoginService.getLimasState();
    			if (successCallback)
    				successCallback(result)
    		}, errorCallback);    		
    	}
    	
//    	requestHardwareId: function(successCallback, errorCallback) {
//    		
////    		LicensingBackendService.requestHardwareId(successCallback, errorCallback);
//    		
//    	}
    	

    };
  }]);
