angular.module('limasApp').
  
factory('StandardLicenseService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'UserGroupService', 'LoginService',
    function($log, $rootScope, $resource, LimasVMService, UserGroupService, LoginService) {

	var StdLicenseResource = $resource($rootScope.CONFIG.BACKEND_URL + 'slconfig/', {}, {update: {method: 'PUT'}});
	var selections = new Map();	

	 function updateSelectedStdConfigs(standardLicesneConfigs, successCallback, errorCallback) {	    	
	    	var	myLocalStdLicenseResource = $resource($rootScope.CONFIG.BACKEND_URL + 'slconfig', '', {update: {method: 'PUT', isArray: true}});	    	
	    	LimasVMService.updateArray(standardLicesneConfigs,'', myLocalStdLicenseResource, function(result) {				
		    	if (successCallback)
		    	  successCallback(result);		    	 
			}, errorCallback)
	    }
	 
	function deleteStandardLicense(license, successCallback, errorCallback) {			
		LimasVMService.deleteObject(license, 'standard license ' + license.id,
    			$rootScope.CONFIG.BACKEND_URL + 'slconfig/', {}, function(result) {					
					license.customerConfig.standardLicenseConfigs.remove(function(sl){return sl.id == license.id});					
					if (successCallback)
						successCallback()
    	}, errorCallback)
    }	
	
    return {    	
    	
	    /**
	     * Retrieve all standard licenses in the passed user group
	     */
    	getStandardLicensesInCustomer: function(customer, successCallback, errorCallback) {
	    	var licenses = customer.standardLicenseConfigs
	    	if (successCallback)
	    		successCallback(licenses)
	    	
	    	return licenses;
	    },  
	    
	    getCustomers: function(successCallback, errorCallback) {
	    	LimasVMService.getObjects('customers', CustomersResource, '', successCallback, errorCallback)
	    },
	    
	    getStdConfigs:function(successCallback, errorCallback) {
    		LimasVMService.getObjects('standardLicesneConfigs', StdLicenseResource, '', successCallback , errorCallback)	    	
	    },

	    createNewStandardLicense:
	    	function(profile, role, customerConfig, customer, numberOfLicenses, expirationDate, maintenanceDate, 
	    			createdDate,modifiedDate,systemUser,successCallback, errorCallback) {

	    	var newStandardLicenseConfiguration = new StandardLicenseConfiguration(null,
	    			true, 
	    			new Date(expirationDate).getTime(), 
	    			new Date(maintenanceDate).getTime(), 
	    			customerConfig,
	    			customer,
	    			profile, 
	    			role, 
	    			numberOfLicenses, 
	    			0,     																	
	    			new Date(createdDate).getTime(), 
	    			new Date(modifiedDate).getTime(),
	    			systemUser);    			
	    	LimasVMService.addObject(newStandardLicenseConfiguration, 'standard ', 
	    			StdLicenseResource, '', successCallback, errorCallback);
	    },   

	    updateStandardLicenseConfigs: function(standardLicenseConfigs, successCallback, errorCallback) {
	    	var updatedStandardLicesneConfig = jQuery.extend(false, {}, standardLicesneConfigs);
	    	var	myLocalStdLicenseResource = $resource($rootScope.CONFIG.BACKEND_URL + 'slconfig/', {}, {update: {method: 'PUT', isArray: true}});   
	    	LimasVMService.updateObject(updatedStandardLicesneConfig, standardLicenseConfigs,'', myLocalStdLicenseResource, function(result) {
	    		if (successCallback)
	    			successCallback(result);	    		
	    	}, errorCallback)	  	
	    },	       	
    	
		/** 
		 * Delete selected standard license
		 */
	    deleteSelectedLicenses:	function(licenses) {   			
	    	selections.forEach(function(standardlicense) {	    		
	    		deleteStandardLicense(standardlicense);
	    		selections.delete(standardlicense.id);
	    	})
	    },
	    	
	    setNumberOfStandardLicensesForSelectedLicenses: function(numberOfLicenses, successCallback, errorCallback) {
	    	var standardlicenses = [];	
			selections.forEach(function (standardlicense, key) {
				if (numberOfLicenses != null) 
					standardlicense.numberOfLicenses =  numberOfLicenses;				
				standardlicenses.push(standardlicense);
			});
			updateSelectedStdConfigs(standardlicenses, successCallback, errorCallback);		
    	},	    	    	
	    	
	    prolongSelectedStdLicenses : function (expirationDate, maintenanceDate, successCallback, errorCallback) {
	    	var standardlicenses = [];			
			selections.forEach(function (standardlicense, key) {
				if (expirationDate != null) 
					standardlicense.expirationDate =  expirationDate.getTime();
				if (maintenanceDate != null) 
					standardlicense.maintenanceDate = maintenanceDate.getTime();
				standardlicenses.push(standardlicense);
			});
			updateSelectedStdConfigs(standardlicenses, successCallback, errorCallback);
		},
		
		prolongPeriodForSelectedStdLicenses : function (expirationDays, maintenanceDays, successCallback, errorCallback) {			
			var standardlicenses = [];			
			selections.forEach(function (standardlicense, key) {
				if (expirationDays != null) 
					standardlicense.expirationDate = new Date(standardlicense.expirationDate).addDays(expirationDays).getTime();
				if (maintenanceDays != null) 
					standardlicense.maintenanceDate = new Date(standardlicense.maintenanceDate).addDays(maintenanceDays).getTime();
				standardlicenses.push(standardlicense);
			});
			updateSelectedStdConfigs(standardlicenses, successCallback, errorCallback);			
		},		
		
	    selectedStandardLicenses : selections	    
    };
  }]);
