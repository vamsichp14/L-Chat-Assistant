angular.module('limasApp').
  
factory('ServerLicensingService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'GlobalSettingsService','UserGroupService','SystemUserService',
    function($log, $rootScope, $resource, LimasVMService,GlobalSettingsService, UserGroupService, SystemUserService) {
		var selections = new Map();
	
		var CustomersResource = $resource($rootScope.CONFIG.BACKEND_URL + 'cust/', {}, {update: {method: 'PUT'}});
		
		

		
    return {
    	
	    getCustomers: function(successCallback, errorCallback) {
	    	LimasVMService.getObjects('customers', CustomersResource, 'customers', successCallback, errorCallback)
	    	return LimasVMService.limasVirtualModel().customers;
	    },
	    
	    deleteCustomer : function(customer, successCallback, errorCallback) {
	    	
			// first delete user group
	    	if (customer.userGroups) {
	    		for(var i = 0; i < customer.userGroups.length; i++){
	    			UserGroupService.deleteUserGroup( null, customer.userGroups[i], function(userGroupResult) {

	    				customer.userGroups[i] = null;
	    			}, errorCallback)
	    		}
	    				
	    				// second: delete system user
	    				if (customer.systemUser) {
	    					SystemUserService.deleteSystemUser(customer.systemUser, function(sysUserResult) {
	    						
	    						customer.systemUser = null;
	    						
	    						// 3rd: delete customer
	    						LimasVMService.deleteObject(customer, 'customer ' + customer.name, $rootScope.CONFIG.BACKEND_URL + 'cust/', 'customers', successCallback, errorCallback)
	    					}, errorCallback)
	    				}
	    				else {
	    					// delete customer
	    					LimasVMService.deleteObject(customer, 'customer ' + customer.name, $rootScope.CONFIG.BACKEND_URL + 'cust/', 'customers', successCallback, errorCallback)
	    				}
	    				
	    	    		
	    		
	    	
	    	}
	    	else {
				// second: delete system user
				if (customer.systemUser) {
					SystemUserService.deleteSystemUser(customer.systemUser, function(sysUserResult) {
						
						customer.systemUser = null;
						
						// 3rd: delete customer
						LimasVMService.deleteObject(customer, 'customer ' + customer.name, $rootScope.CONFIG.BACKEND_URL + 'cust/', 'customers', successCallback, errorCallback)
					}, errorCallback)
				}
				else {
					// delete customer
					LimasVMService.deleteObject(customer, 'customer ' + customer.name, $rootScope.CONFIG.BACKEND_URL + 'cust/', 'customers', successCallback, errorCallback)
				}
	    		
	    	}
	    	
	    	
	    	
	    },		     
	    
	    updateCustomer : function(oldCustomer, newCustomer, successCallback, errorCallback) {
	    	newCustomer.customerLicense = '';
	    	var groups = [];
			console.log('newCustomer',newCustomer);
	    	for(var i =0; i< newCustomer.userGroups.length; i++){
	    		if(newCustomer.userGroups[i] != undefined){
	    			groups.push(newCustomer.userGroups[i]);
	    		}
	    	}
	    	var standardLicenseConfigs = [];
	    	for(var i=0; i<newCustomer.standardLicenseConfigs.length; i++){
	    		if(newCustomer.standardLicenseConfigs[i]!= undefined){	    			
                    standardLicenseConfigs.push(newCustomer.standardLicenseConfigs[i]);
	    		}
	    	}
	    	// remove references to group and system user made by ui:
	    	var customerCopy = jQuery.extend(false, {}, newCustomer);
	    	customerCopy.groups = groups;	
	    	customerCopy.standardLicenseConfigs = standardLicenseConfigs;	
	    	customerCopy.systemUser = undefined;
	    	customerCopy.customerLicense = '';
	    	
			LimasVMService.updateObject(oldCustomer, customerCopy, 'customers ' + oldCustomer.name, CustomersResource, successCallback, errorCallback)
	    },
 
	    
	    addCustomer : function(customer, successCallback, errorCallback) {
			LimasVMService.addObject(customer, 'customer ' + customer.name, CustomersResource, 'customers', successCallback, errorCallback);
	    },	 

	    uploadCustomerWithLicense : function(customer, successCallback, errorCallback) {
	    	var uploadLicenseResource = $resource($rootScope.CONFIG.BACKEND_URL + 'cust/c/', {}, {update: {method: 'PUT'}});
			LimasVMService.addObject(customer, 'server license', uploadLicenseResource, '', successCallback, errorCallback);
	    },	 
	    updateCustomerWithNewLicense: function(newCustomer, successCallback, errorCallback) {
	    	var uploadUpdatedLicenseResource = $resource($rootScope.CONFIG.BACKEND_URL + 'customer/s', '', {update: {method: 'PUT'}});
			LimasVMService.updateObject(newCustomer, newCustomer, 'updated server license', uploadUpdatedLicenseResource, successCallback, errorCallback);
	    },
	    
    	getCustomerForId : function(customerID) {
    		return LimasVMService.limasVirtualModel().customers.find(function(customer){return customerID == customer.id;});
    	},
    	
    	createCustomer : function() {
    		return new Customer();
    	},
    	
		verifyCustomerSystemUser : function(customer, successCallback, errorCallback) {
			if (!customer.systemUser)
				return;
			
			if (customer.userGroups) {
				customer.systemUser.groups = [customer.userGroups];
				
				if (customer.userGroups.floatingLicenseConfigs && customer.userGroups.floatingLicenseConfigs.length > 0) {
					customer.systemUser.profiles = [customer.userGroups.floatingLicenseConfigs[0].productProfile]
				}
				else {
					customer.systemUser.profiles = [];
				}
			}
			else {
				customer.systemUser.groups = [];
				customer.systemUser.profiles = [];
			}
				
			SystemUserService.updateSystemUser(customer.systemUser, customer.systemUser, false, successCallback, errorCallback)
		},
		
		createServerLicense : function(customerID, fileName, successCallback, errorCallback) {
			
			// 1. read the customer. the customer will contain the license in the customerLicense field
			LimasVMService.getObject('customer with id ' + customerID,  $rootScope.CONFIG.BACKEND_URL + 'cust/c/' + customerID , function(result) {
				
				// 2. download server license
				var license = result.customerLicense
//				var license = JSON.stringify(result)
				LimasVMService.downloadFile(fileName, license);
				
			}, errorCallback)
		}
		
		

    };
  }]);
