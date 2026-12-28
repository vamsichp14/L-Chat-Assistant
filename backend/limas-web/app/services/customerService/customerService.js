angular.module('limasApp').
  
factory('CustomerService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'GlobalSettingsService','UserGroupService','SystemUserService',
    function($log, $rootScope, $resource, LimasVMService,GlobalSettingsService, UserGroupService, SystemUserService) {
		var selections = new Map();
	
		var CustomersResource = $resource($rootScope.CONFIG.BACKEND_URL + 'customer/', {}, {update: {method: 'PUT'}});
		
		
		
    return {
    	
	    getCustomers: function(successCallback, errorCallback) {
	    	LimasVMService.getObjects('customers', CustomersResource, '', successCallback, errorCallback)
	    }	
    };
  }]);
