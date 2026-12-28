angular.module('limasApp').
  
factory('FloatingLicenseService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'UserGroupService', 'LoginService',
    function($log, $rootScope, $resource, LimasVMService, UserGroupService, LoginService) {

	var selections = new Map();
	
	function updateSelectedLicenses(updateFct, successCallback, errorCallback) {
			

		var floatinglicenses = [];

		// group licenses by groups:
		selections.forEach(function (floatinglicense, key) {
			floatinglicenses.push(floatinglicense);
		});
		
		var groupIds = floatinglicenses.groupBy(function(license) {
			return license.group.id; 
		});
		//

		for (var groupId in groupIds) {

			// take the group from the first license
			var group = groupIds[groupId][0].group;

			// prolong license by calling the passed prolong function:
			groupIds[groupId].forEach(function(floatinglicense) {
				updateFct(floatinglicense);
			})

			/**
			 * create array with all licenses of the group: 
			 */
			 
		 	var licenses = [];
		 	
		 	// overtake all non-modified licenses:
		 	group.floatingLicenseConfigs.forEach(function(license){
				// license is not part of the  selected floating licenses
				if ( !groupIds[groupId].find(function(l) {return l.id == license.id}))
					licenses.push(license);
			})
			
			// add modified license
			licenses = licenses.concat(groupIds[groupId]);
			////////////////////////////////////////////////////////

			// push to backend
			UserGroupService.updateUserGroupFloatingLicenses(group, licenses, function(updatedGroup) {

				// update selections:
				groupIds[updatedGroup.id].forEach(function(floatinglicense) {
					var updatedLicenseFromServer = updatedGroup.floatingLicenseConfigs.find(function(license){return license.id == floatinglicense.id})
					if (updatedLicenseFromServer) {
						// replace current object in selections with new floating license config object received from server:
						selections.delete(floatinglicense.id);
						selections.set(updatedLicenseFromServer.id, updatedLicenseFromServer);
					}

				});

				if (successCallback)
					successCallback(result)
				
			}, errorCallback)
		}
	}

	function deleteFloatingLicense(license, successCallback, errorCallback) {
		var loggedInUser = LoginService.getLoggedInUser();
		
		LimasVMService.deleteObject(license, 'floating license ' + license.id,
    			$rootScope.CONFIG.BACKEND_URL + 'flconfig/'+ loggedInUser.userName + '/', '', function(result) {
					
					license.group.floatingLicenseConfigs.remove(function(fl){return fl.id == license.id})
					
					if (successCallback)
						successCallback()
    	}, errorCallback)

    }
	
	/**
     * create instances of FloatingLicenseCheckoutConfiguration and add them to an array.
     */
	function getFloatingLicenseCheckoutConfigs(checkoutTimes) {
		var floatingLicenseCheckoutConfigurations = [];
    	for(var i=0; i<checkoutTimes.length; i++) {
    		if(checkoutTimes[i] != "") {
    			var flc = new FloatingLicenseCheckoutConfiguration(null, checkoutTimes[i]);
    			floatingLicenseCheckoutConfigurations.push(flc);
    		}
    	}
    	return floatingLicenseCheckoutConfigurations;
	}

	
	
    return {
    	/**
	     * Retrieve all expiring licenses
	     */
    	getExpiringFloatingLicenses: function(	isExpirationDate, date, successCallback, errorCallback) {

    		var dateString = date.toString('MMMM d, yyyy')
			var loggedInUser = LoginService.getLoggedInUser();
    		
        	var resource = undefined;
        	if (isExpirationDate) {
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'flconfig/e/' + dateString + '/' + loggedInUser.id);
        	}else{
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'flconfig/m/' + dateString + '/' + loggedInUser.id );
        	}

    		LimasVMService.getObjects('expiring floating licenses with date ' + dateString, resource, '',  successCallback, errorCallback)    		
    		
    	},
    	
    	/**
	     * Retrieve all expiring licenses
	     */
    	getExpiringFloatingLicenseConfigsPaginated: function(	page, size, isExpirationDate, date, successCallback, errorCallback) {
    		var dateString = date.toString('MMMM d, yyyy')
			var loggedInUser = LoginService.getLoggedInUser();
        	var resource = undefined;
        	if (isExpirationDate){
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'flconfig/e/' + dateString + '/' + loggedInUser.id + '?page=' + page + '&size=' + size);
        	}else{
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'flconfig/m/' + dateString + '/' + loggedInUser.id + '?page=' + page + '&size=' + size);
        	}
    		
    		LimasVMService.getObjectsWithContent('expiring floating licenses with date ' + dateString, resource, '', function(result) {
					if (successCallback){
						successCallback(result);
					}
    			}, errorCallback)
    	},
    	
    	/**
	     * Retrieve all expiring licenses
	     */
    	getExpiringFloatingLicensePaginated: function(page, size, isExpirationDate, date, successCallback, errorCallback) {
    		var dateString = date.toString('MMMM d, yyyy')
			var loggedInUser = LoginService.getLoggedInUser();
        	var resource = undefined;
        	if (isExpirationDate){
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'flicense/ex/' + dateString + '/' + loggedInUser.id + '?page=' + page + '&size=' + size);
        	}
    		
    		LimasVMService.getObjectsWithContent('expiring floating licenses with date ' + dateString, resource, '', function(result) {
					if (successCallback){
						successCallback(result);
					}
    			}, errorCallback)
    	},
    	
	    /**
	     * Retrieve all floating licenses in the passed user group
	     */
	    getFloatingLicensesInUserGroup: function(userGroup, successCallback, errorCallback) {

	    	var licenses = userGroup.floatingLicenseConfigs
	    	if (successCallback)
	    		successCallback(licenses)
	    	
	    	return licenses;
	    },
    	
    	
    	
	    createNewFloatingLicense:
	    	function(profile, role, userGroup, numberOfLicenses, expirationDate, maintenanceDate, maxCheckoutTimeInHours, availableForCheckout, checkoutTimes,
	    			 createdDate,modifiedDate,systemUser,successCallback, errorCallback) {
    			
    			var newFloatingLicenseConfiguration = new FloatingLicenseConfiguration(null, 
    																	userGroup,
    																	true, 
    																	new Date(expirationDate).getTime(), 
    																	new Date(maintenanceDate).getTime(), 
    																	profile, 
    																	role, 
    																	numberOfLicenses, 
    																	0, 
    																	maxCheckoutTimeInHours,
    																	availableForCheckout,
    																	getFloatingLicenseCheckoutConfigs(checkoutTimes),
    																	createdDate, 
    																	modifiedDate,
    																	systemUser);

    			var licenses = [];
    			userGroup.floatingLicenseConfigs.forEach(function(license){
    				licenses.push(license);
    			})
    			licenses.push(newFloatingLicenseConfiguration);
    			
    			UserGroupService.updateUserGroupFloatingLicenses(userGroup, licenses, successCallback, errorCallback);

	    	},

    	
    	
		/** 
		 * Delete selected floating license
		 */
	    deleteSelectedLicenses:	function(licenses) {   			
	    	selections.forEach(function(floatinglicense) {
	    		
	    		deleteFloatingLicense(floatinglicense);
	    		selections.delete(floatinglicense.id);
	    	})
	    },
	    	
	    setNumberOfFloatingLicensesForSelectedLicenses: function(numberOfLicenses, successCallback, errorCallback) {

			updateSelectedLicenses(function(floatinglicense, successCallback, errorCallback) {
				floatinglicense.numberOfLicenses = numberOfLicenses;
			}, successCallback, errorCallback)
    	},

	    setMaxCheckoutTimeForSelectedLicenses: function(maxCheckoutTime, successCallback, errorCallback) {
			updateSelectedLicenses(function(floatinglicense, successCallback, errorCallback) {
				floatinglicense.maxCheckoutTimeInHours = maxCheckoutTime;
			}, successCallback, errorCallback)

	    },
	    	
	    	
	    prolongSelectedLicenses : function (expirationDate, maintenanceDate, successCallback, errorCallback) {
	    	
			updateSelectedLicenses(function(floatinglicense) {
				if (expirationDate != null) 
					floatinglicense.expirationDate =  expirationDate.getTime();
				if (maintenanceDate != null) 
					floatinglicense.maintenanceDate = maintenanceDate.getTime();

			}, successCallback, errorCallback)

		},
		
		prolongPeriodForSelectedLicenses : function (expirationDays, maintenanceDays, successCallback, errorCallback) {
			
			updateSelectedLicenses(function(floatinglicense) {
				if (expirationDays  != null) 
					floatinglicense.expirationDate = new Date(floatinglicense.expirationDate).addDays(expirationDays).getTime();
				if (maintenanceDays != null) 
					floatinglicense.maintenanceDate = new Date(floatinglicense.maintenanceDate).addDays(maintenanceDays).getTime();
			}, successCallback, errorCallback)
			
		},
		
	    selectedFloatingLicenses : selections
	    
    };
  }]);
