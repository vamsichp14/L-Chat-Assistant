angular.module('limasApp').  
factory('UserGroupService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'GlobalSettingsService',
    function($log, $rootScope, $resource, LimasVMService, GlobalSettingsService) {
	
	  var UserGroupsResource = $resource($rootScope.CONFIG.BACKEND_URL + 'usergroups/', {}, {
		  update: {method: 'PUT',  headers: {  'Content-Type': 'application/json' }},
		  create: {method: 'POST',  headers: {  'Content-Type': 'application/json' }}});
			
	  function findUserGroupForId(userGroups, id) {
	    	
		  for (var i = 0; i < userGroups.length; i++) {
	    		var userGroup = userGroups[i];
	    		if (userGroup.id == id)
	    			return userGroup;

	    		var result = findUserGroupForId(userGroup.children, id);
	    		if (result != null)
	    			return result;
	    		
		    }
	  }
		
		
	   function findUserGroupPath(userGroup, user) {

		   if (userGroup.parent == null || ( user &&  user.groups.some(userGroup)))
			   return [userGroup];
		   else {
			   var result = findUserGroupPath(userGroup.parent)
			   result.push(userGroup)
			   return result;
		   }
		   
	    }	    
	
	   
	    function getUserGroupsInUserGroupTree(userGroup) {
	    	
	    	var result = [userGroup];
	    	if (!userGroup.children || userGroup.children.length == 0)
	    		return result;
	    	
	    	
	    	for (var i = 0; i < userGroup.children.length; i++) {
	    		var resultChild = getUserGroupsInUserGroupTree(userGroup.children[i]);
	    		if (result.length == 0)
	    			result = resultChild;
	    		else
	    			result = result.concat(resultChild);
	    	}
	    	
	    	return result;
	    }
	   
	
    return {

      getPath:                      function(group)   { return findUserGroupPath(group, GlobalSettingsService.getLoggedInUser()); },
	  createUserGroup:              function(name)      {return new UserGroup(undefined, name, '', 0, null, [], true);},
      getUserGroupForId :           function(id)        {return findUserGroupForId( LimasVMService.limasVirtualModel().userGroups, id );},  	  
	  getUserGroupsInUserGroupTree: function(userGroup) { return getUserGroupsInUserGroupTree(userGroup); },

	  
	  
	    /**
	     * User Groups REST calls
	     */	    
	    getUserGroups:function(successCallback, errorCallback) {

    		LimasVMService.getFilteredObjects('usergroups', UserGroupsResource, 'userGroups', function(group){return group.parent == null},successCallback , errorCallback)
	    	return LimasVMService.limasVirtualModel().userGroups;
	    },
	    
	    
	    getUserGroupForIdFromServer : function(id, successCallback, failureCallback)        {
	    	LimasVMService.getObject('usergroup with id' + id, $rootScope.CONFIG.BACKEND_URL + 'usergroups/i/' + id, successCallback, failureCallback)
	    },  	
	    
	    addUserGroup: function(destGroup, newGroup, successCallback, errorCallback) {
	    	newGroup.parent = destGroup;
	    	
	    	LimasVMService.addObject(newGroup, 'usergroup ' + newGroup.name, 
	    			UserGroupsResource, '', function(result){
	    		
    					if (destGroup != null) {
	    					destGroup.children.push(result);
	    					newGroup.parent = destGroup;
	    				}
	    				else
	    					LimasVMService.limasVirtualModel().userGroups.push(result)
						
		    			if (successCallback)
		    				successCallback(result);
	    	}, errorCallback);
			
	    },
	    
	    deleteUserGroup: 
	    	function(parentGroup, userGroup, successCallback, errorCallback) {
			
	    	LimasVMService.deleteObject(userGroup, 'usergroup ' + userGroup.name, 
	    			$rootScope.CONFIG.BACKEND_URL + 'usergroups/', '', function(result) {
	    		
	    				if (parentGroup != null)
	    					parentGroup.children.remove(userGroup);
	    				else
	    					LimasVMService.limasVirtualModel().userGroups.remove(userGroup)
	    					
	    					
	    				// flush system user cache:
	    				LimasVMService.limasVirtualModel().systemUsers = undefined;
	    		
	    				// delete user cache for the modified group:
	    				LimasVMService.limasVirtualModel().users.delete(userGroup.id);
	    				
						if (successCallback)
							successCallback()
							
						$rootScope.$broadcast('usergroups:edit');
							
	    		}, errorCallback)
  	
	    },
	    
	    updateUserGroup: function(userGroup, newName, newComment, successCallback, errorCallback) {
	    	
	    	var updatedUserGroup = jQuery.extend(false, {}, userGroup);
			updatedUserGroup.name = newName;
			updatedUserGroup.comment = newComment;
	    	
	    	LimasVMService.updateObject(userGroup, updatedUserGroup, 'usergroup ' + userGroup.name, UserGroupsResource, function(result) {
	    		userGroup.name = newName;
				userGroup.comment = newComment;

				// flush system user cache:
				LimasVMService.limasVirtualModel().systemUsers = undefined;
				
				// delete user cache for the modified group:
				LimasVMService.limasVirtualModel().users.delete(userGroup.id);

				
		    	if (successCallback)
		    	  successCallback(result);
		    	
		    	$rootScope.$broadcast('usergroups:edit');
		    	
			}, errorCallback)
	    	
	    },	   
	    
	    updateUserGroupFloatingLicenses: function(userGroup, licenses, successCallback, errorCallback) {
	    	
	    	var updatedUserGroup = jQuery.extend(false, {}, userGroup);
	    	updatedUserGroup.floatingLicenseConfigs = licenses;
	    	
	    	LimasVMService.updateObject(userGroup, updatedUserGroup, 'usergroup ' + userGroup.name, UserGroupsResource, function(result) {
	    		// set the group object of the floating license to the correct group:
	    		result.floatingLicenseConfigs.forEach(function(license){
	    			license.group = result;
	    		})
	    		
	    		if (successCallback)
	    			successCallback(result);
	    		
	    	}, errorCallback)	    	
	    },	    
	    
	    moveUserGroup: 
	    	
	    	function(source, oldParent, newParent, index, successCallback, errorCallback) {
		    	source.parent = newParent;
		    	if(newParent==null || !newParent.isCustomerConfig) {
		    	LimasVMService.updateObject(source, source, 'usergroup ' + source.name, UserGroupsResource,successCallback, function(errorCode) {
		    		
		    		oldParent.children.push(source)
		    		source.parent = oldParent
		    		
		    		// flush system user cache:
					LimasVMService.limasVirtualModel().systemUsers = undefined;
					
    				// delete user cache for the modified group:
    				LimasVMService.limasVirtualModel().users.delete(userGroup.id);
		    		
		    		if (errorCallback)
		    			errorCallback(errorCode)
		    			
		    		$rootScope.$broadcast('usergroups:edit');
		    			
		    	})
		    }
	    }
	  
	  
    };
  }]);
