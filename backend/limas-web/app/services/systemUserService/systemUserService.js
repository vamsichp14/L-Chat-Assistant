angular.module('limasApp').
  
	factory('SystemUserService', ['$log', '$resource', 'LimasVMService', '$rootScope',
    function($log, $resource, LimasVMService, $rootScope) {
  		
		
		var SystemusersResource = $resource($rootScope.CONFIG.BACKEND_URL + 'sysusers/', {}, {update: {method: 'PUT'}});
		
		return {
	    	getSystemUsers:function(successCallback, failureCallback) {
		    	
	    		LimasVMService.getFilteredObjects('system users', SystemusersResource, 'systemUsers', function(sysUser){return sysUser.enabled == true && sysUser.isCustomerConfig != true && sysUser.isPrivate == false}, successCallback, failureCallback)
		    	return LimasVMService.limasVirtualModel().systemUsers;
		    },
	    	
	    	
		    getSystemUser: 	function(userName, successCallback, failureCallback) {

		    	LimasVMService.getObject('system user ' + userName,
		    						$rootScope.CONFIG.BACKEND_URL + 'sysusers/' + userName, 
		    						successCallback, failureCallback)

				
		    },	    
		    
		    getSuperUsers: function(successCallback, failureCallback) {
		    	var resource = $resource($rootScope.CONFIG.BACKEND_URL + 'sysusers/all');
		    	LimasVMService.getObjects('system users', resource, '', successCallback, failureCallback)
		    	return LimasVMService.limasVirtualModel().systemUsers;
		    },
		    
			updateSystemUser:
		    	function(superUserOld, superUser, pwdEdited, successCallback, errorCallback) {

		    	  if (pwdEdited)
		    		  superUser.password = sha256(superUser.password);
		    	  else
		    		  superUser.password = superUserOld.password;

				LimasVMService.limasVirtualModel().systemUsers = undefined;
				LimasVMService.updateObject(superUserOld, superUser, 'system user ' + superUser.userName, SystemusersResource, successCallback, errorCallback)
		    },
		    
			addSystemUser: 	function(systemUser, successCallback, errorCallback) {
	
				systemUser.password = sha256(systemUser.password);
				
				LimasVMService.addObject(systemUser, 'system user ' + systemUser.userName, 
						SystemusersResource, systemUser.isCustomerConfig ? null : 'systemUsers', successCallback, errorCallback);
				
		    },	 
		    
		    deleteSystemUser:  	function(systemUser, successCallback, errorCallback) {
		    	LimasVMService.deleteObject(systemUser, 'system user ' + systemUser.userName, 
		    			$rootScope.CONFIG.BACKEND_URL + 'sysusers/', 'systemUsers', successCallback, errorCallback)
		    			
		    },	

		    
		    getSystemUserByID: 	function(adminID, successCallback, failureCallback) {		    	
		    	return LimasVMService.getObject('system user with id ' + adminID, $rootScope.CONFIG.BACKEND_URL + 'sysusers/i/' + adminID, successCallback, failureCallback);
		    	
		    },
		    
		    
		    createEmptyAdmin: 	function() {
		    		return new SystemUser(undefined, {id:1, name: 'ADMIN_USER'}, '', '', '', '', '', '', [], [], true);
		    },
		    
		    isAdministrator: function(systemUser) {return systemUser.systemUserRole.name == 'ADMIN_USER';},
		    isSuperuser: function(systemUser) {return systemUser.systemUserRole.name == 'SUPER_USER';},
			setSuperuserRole: function(systemUser) {systemUser.systemUserRole = {id:2, name: 'SUPER_USER'};},
		    setAdministratorRole: function(systemUser) {systemUser.systemUserRole = {id:1, name: 'ADMIN_USER'};},
		    getDefaultPassword: function() {return 'default';},
			
	    
		};
  }]);
