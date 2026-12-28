angular.module('limasApp').
  
	factory('LicenseRequestService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'LoginService', 'UserService',
    function($log, $rootScope, $resource, LimasVMService, LoginService, UserService) {
   
		var LicenseRequestResource = $resource($rootScope.CONFIG.BACKEND_URL + 'request/', {}, {update: {method: 'PUT'}});
   
		
		function markRequestAsProcessed(request, successCallback, errorCallback) {
			$log.info('LicenseRequestService: mark license request as processed on backend!');

	    	request.systemUser = LoginService.getLoggedInUser();
			request.processedOn = Date.today().getTime();
			
//			LimasVMService.limasVirtualModel().licenseRequests = undefined;
			if (request.id) {
				LimasVMService.updateObject(request, request, 'license request', LicenseRequestResource, function(result){
					LimasVMService.limasVirtualModel().licenseRequests = undefined;
					
					if (successCallback)
						successCallback(result)
					
				}, errorCallback)
			}
			else {

			LimasVMService.addObject(request, 'license request', LicenseRequestResource, 'licenseRequests', function(result){
				LimasVMService.limasVirtualModel().licenseRequests = undefined;
				
				if (successCallback)
					successCallback(result)
				
			}, errorCallback)
				
			}
	    }
		
    return {

    	getLicenseRequests: function(successCallback, errorCallback) {
	    	
    		LimasVMService.getObjects('license requests', LicenseRequestResource, 'licenseRequests', successCallback, errorCallback)
	    	return LimasVMService.limasVirtualModel().licenseRequests;
    		
    	},
    	
    	getPendingLicenseRequestsPaginated: function(page, size, successCallback, errorCallback) {
    		var pendingLicenseRequestResource = $resource( $rootScope.CONFIG.BACKEND_URL  + 'request/pending?page=' + page + '&size=' + size);
    		
    		LimasVMService.getObjectsWithContent('paginated pending license requests for page number' + page, pendingLicenseRequestResource, 'licenseRequests', function(result) {
					if (successCallback){
						successCallback(result);
					}
    			}, errorCallback)
    	},

    	getProcessedLicenseRequestsPaginated: function(page, size, successCallback, errorCallback) {
    		var processedLicenseRequestResource = $resource( $rootScope.CONFIG.BACKEND_URL  + 'request/processed?page=' + page + '&size=' + size);
    		
    		LimasVMService.getObjectsWithContent('paginated processed license requests for page number' + page, processedLicenseRequestResource, 'licenseRequests', function(result) {
					if (successCallback){
						successCallback(result);	
					}
    			}, errorCallback)
    	},
    	
	    getLicenseRequestById: function(requestID, successCallback, errorCallback) {

	    	LimasVMService.getObject('license request with id ' + requestID,
					$rootScope.CONFIG.BACKEND_URL + 'request/' + requestID, 
					successCallback, errorCallback)
	    	
	    },	
    	
	    deleteRequest: function(request, successCallback, errorCallback) {
	    	request.systemUser = LoginService.getLoggedInUser();
			request.processedOn = Date.today().getTime();
			request.enabled = false;
			
			// reset cache
			LimasVMService.limasVirtualModel().licenseRequests = undefined; 
			
			// delete request on server:
			LimasVMService.updateObject(request, request, 'license request', LicenseRequestResource, successCallback, errorCallback)
	    	
	    },	
	    
	    markRequestAsProcessed: function(request, successCallback, errorCallback) {
	    	markRequestAsProcessed(request, successCallback, errorCallback)
	    },	
	    
	    createNewLicenses:
	    	function (user, request, userGroup, profileSettings, successCallback, errorCallback) {

	    	
				  // if not, create one
				  if (!user) {
					  
					  var hwID = new HardwareID(null, request.hardwareId)
					  var gdprConsent = new GdprConsent(null, request.gdprConsentStatus)

					  user = UserService.createUser(userGroup,
							  						request.userName,
							  						request.firstName,
							  						request.lastName,
							  						request.password,
							  						request.email,
							  						request.company,
							  						request.contact,
							  						request.local,
							  						[hwID],
							  						[],
							  						gdprConsent,
							  						request.orderNumber							  						
							  						);

					    // first create user w/o licenses
					  	UserService.addUser(userGroup, user, function(result) {
						  
							profileSettings.forEach(function(profileSetting) {

								  var newLicense = new License(null,
										  result.hardwareIds[0], 
										  result,
										  new Date(profileSetting.expirationDate).getTime(),
										  new Date(profileSetting.maintenanceDate).getTime(),
										  profileSetting.productProfile, 
										  profileSetting.profileRole);

								  result.licenses.push(newLicense);

							});
							
							UserService.updateUser(null, result, result, function(result2) {
								
								markRequestAsProcessed(request, function(){
									if (successCallback)
										successCallback(result2) 
									
								}, errorCallback);
								
							}, errorCallback, true); // supressNotification
					  		
					  		
					  	}, errorCallback, true); // supressNotification
					  
					  
					  
				  }
				  else {
					  
					  profileSettings.forEach(function(profileSetting) {
					  
						  // create license for existing user:
						  var hwID = user.hardwareIds.find(function(hwID){return hwID.hardwareId == request.hardwareId})
						  if (!hwID) {
							  hwID = new HardwareID(null, request.hardwareId)
							  user.hardwareIds.push(hwID);
						  }
						  
						  var newLicense = new License(null,
								  hwID, 
								  user,
								  new Date(profileSetting.expirationDate).getTime(),
								  new Date(profileSetting.maintenanceDate).getTime(),
								  profileSetting.productProfile, 
								  profileSetting.profileRole);
						  
						  user.licenses.push(newLicense);
					  });
					  
					  UserService.updateUser(null, user, user, function(result) {
							
							markRequestAsProcessed(request);
							if (successCallback)
								successCallback(result) 
							
						}, errorCallback, true)
					  
				  }
	    }
	    

	    
	    
    };
  }]);
