angular.module('limasApp').
  
factory('UserService', ['$log', '$rootScope', '$resource', '$window', 'LimasVMService', 'GlobalSettingsService', 'UserGroupService', 'LicensingBackendService', 'LoginService','sharedIDService',
    function($log, $rootScope, $resource, $window, LimasVMService,GlobalSettingsService, UserGroupService,LicensingBackendService, LoginService,sharedIDService) {
    var userBeingEdited = null;
    
    var UsersResource = $resource($rootScope.CONFIG.BACKEND_URL + 'users/', {}, {update: {method: 'PUT'}});
    var UserLicensesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'users/licenses/', {}, {update: {method: 'PUT'}});
    var UsersGroupResource = $resource($rootScope.CONFIG.BACKEND_URL + 'users/updategroup/', {}, {update: {method: 'PUT'}});
    var globalSettings = GlobalSettingsService.getSettings();
    var selections = new Map();
    var showedLicenses = new Set();
    

	function updateSelectedLicenses(update, successCallback, errorCallback) {
	    	
		var licenses = [];

		// group licenses by users:
		selections.forEach(function (license, key) {
			licenses.push(license);
		});
			
		var userIds = licenses.groupBy(function(license) {
			return license.user.id; 
		});
		//
		var count = 0;

		for (var userId in userIds) {
			count++;

			// take the user from the first license
			var user = userIds[userId][0].user;

			// update license by calling the passed update function:
			userIds[userId].forEach(function(license) {
				update(license);
			})

			// push to backend:
			updateUser(user, user, function(updatedUser) {

				// update selections:
				userIds[updatedUser.id].forEach(function(license) {
						var updatedLicenseFromServer = updatedUser.licenses.find(function(l){return l.id == license.id})
						if (updatedLicenseFromServer) {

							if (selections.has(license.id)) {
								// replace current object in selections with new floating license config object received from server:
								selections.delete(license.id);
								selections.set(updatedLicenseFromServer.id, updatedLicenseFromServer);
							}

						}

				});

				if (successCallback)
					successCallback(result)
				
			}, errorCallback, count < Object.keys(userIds).length )
		}
	}
	
    function sortSelectedUserLicenses() {
    	// filter user/licenses
		var users = new Map();
		
		selections.forEach( function(license) {
			
			var userLicenses = users.get(license.user.id);
			
			if (!userLicenses)
				users.set(license.user.id, [license])
			else {
				userLicenses.push(license)
				users.set(license.user.id, userLicenses)
			}
			
		})
		
		return users;
    }
    
    function getUsersInUserGroups(userGroupIDs, page, size,  successCallback, errorCallback) {
    	
    	var groupsParam = '';
		for (var i = 0; i < userGroupIDs.length; i++) {
			groupsParam = groupsParam + '&groupids=' +  userGroupIDs[i];
		}

    	//var UsersResourceWithID = $resource($rootScope.CONFIG.BACKEND_URL + 'users?page=' + page + '&size=' + size + groupsParam, {});
    	LimasVMService.getObject('users for user group ids ' + userGroupIDs, $rootScope.CONFIG.BACKEND_URL + 'users/g?page=' + page + '&size=' + size + groupsParam, 
    			function(result) {
                var userGroupsForIDs = result.content;
                sharedIDService.setSharedGroupData(userGroupsForIDs);
    			//	LimasVMService.limasVirtualModel().users.set(userGroupID, result);
					if (successCallback)
						successCallback(result);
    	}, errorCallback)
    }


    function getFilteredUsersInUserGroups(userGroupIDs, filter, page, size,  successCallback, errorCallback) {
    	
    	var groupsParam = '';
		for (var i = 0; i < userGroupIDs.length; i++) {
			groupsParam = groupsParam + '&groupids=' +  userGroupIDs[i];
		}

    	var UsersResourceWithID = $resource($rootScope.CONFIG.BACKEND_URL  + 'users/f?page=' + page + '&size=' + size + groupsParam, {});
    	LimasVMService.getObjectsWithContent('filtered users for user group ids ' + userGroupIDs, UsersResourceWithID, filter,
    			function(result) {
						var userGroupsForIDsFilter = result.content;
						sharedIDService.setSharedGroupData(userGroupsForIDsFilter);
    			//	LimasVMService.limasVirtualModel().users.set(userGroupID, result);
					if (successCallback)
						successCallback(result);
    	}, errorCallback)
    }


    function updateUser(modifiedUser, oldUser, successCallback, errorCallback, suppressNotification) {
    
    	var oldUserGroupID = oldUser.group.id
    	LimasVMService.updateObject(oldUser, modifiedUser, 'user ' + oldUser.userName, UsersResource, function(user) {

			// iterate over licenses and assure that the license.user is set to the user object:
			user.licenses.forEach(function(license) { license.user = user })

    		// update cache:
			var oldUserGroupUsers = LimasVMService.limasVirtualModel().users.get(oldUserGroupID);
			if (oldUserGroupUsers) {
				oldUserGroupUsers.remove(function(user){return user.id == oldUser.id});
			}
			
			var newUserGroupUsers = LimasVMService.limasVirtualModel().users.get(user.group.id);
			if (newUserGroupUsers) {
				newUserGroupUsers.push(user);
			}
			
			if (successCallback)
				successCallback(user);
		}, errorCallback, suppressNotification)
    	
    }
	function updategroup(modifiedUser, oldUser, successCallback, errorCallback, suppressNotification) {
    
    	LimasVMService.updateGroup( modifiedUser, 'usergroup ', UsersGroupResource, function(user) {
			// iterate over licenses and assure that the license.user is set to the user object:
			// user.licenses.forEach(function(license) { license.user = user })

    		// // update cache:
			// var oldUserGroupUsers = LimasVMService.limasVirtualModel().users.get(oldUserGroupID);
			// if (oldUserGroupUsers) {
			// 	oldUserGroupUsers.remove(function(user){return user.id == oldUser.id});
			// }
			
			// var newUserGroupUsers = LimasVMService.limasVirtualModel().users.get(user.group.id);
			// if (newUserGroupUsers) {
			// 	newUserGroupUsers.push(user);
			// }
			
			if (successCallback)
			console.log(user);
			successCallback(user);
			location.reload();
		}, errorCallback, suppressNotification)
    	
    }
    
    
    return {

    	 getSearchHardwareIdsList: function(searchHardwareIdString, successCallback, errorCallback) {
		    	var resource = $resource($rootScope.CONFIG.BACKEND_URL + 'hardwareId/search' + '?searchHardwareIdString=' + searchHardwareIdString );
		    	LimasVMService.getObjects('Hardware Id List', resource, '', successCallback, errorCallback)
		    	return LimasVMService.limasVirtualModel().hardwareIds;
		    },	
    	
    	/**
	     * Retrieve all expiring licenses
	     */
    	getExpiringLicenses: function(	isExpirationDate, date, successCallback, errorCallback) {
    		var dateString = date.toString('MMMM d, yyyy')
			var loggedInUser = LoginService.getLoggedInUser();
    		
        	var resource = undefined;
        	if (isExpirationDate){
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'license/e/' + dateString +  '/' + loggedInUser.id);
        	}else {
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'license/m/' + dateString +  '/' + loggedInUser.id);
        	}

    		LimasVMService.getObjects('expiring user licenses with date ' + dateString, resource, '',  successCallback, errorCallback)   
    		
    	},
    	
    	/**
	     * Retrieve all paginated expiring licenses
	     */
    	getExpiringLicensesPaginated: function(	page, size, isExpirationDate, date, successCallback, errorCallback) {
    		var dateString = date.toString('MMMM d, yyyy')
			var loggedInUser = LoginService.getLoggedInUser();
    		
        	var resource = undefined;
        	if (isExpirationDate) {
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'license/e/' + dateString +  '/' + loggedInUser.id + '?page=' + page + '&size=' + size);
        	}else{
        		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'license/m/' + dateString +  '/' + loggedInUser.id + '?page=' + page + '&size=' + size);
        	}

    		LimasVMService.getObjectsWithContent('expiring user licenses with date ' + dateString, resource, 'Expiring Licenses', function(result) {
					if (successCallback){
						successCallback(result);
					}
    			}, errorCallback)
    	},
    	
	    /**
	     * Retrieve a specific user by user name
	     */
	    getUserByMail: function(mail, successCallback, errorCallback) {
	    	
	    	LimasVMService.getObject('user with mail ' + mail,
	    			$rootScope.CONFIG.BACKEND_URL + 'users/' + mail, 
					successCallback, errorCallback)
	    },	    
			


	    /**
	     * Retrieve a specific user by id
	     */
	    getUserByID: function(id, successCallback, errorCallback) {

	    	LimasVMService.getObject('user with id ' + id,
	    			$rootScope.CONFIG.BACKEND_URL + 'users/i/' + id, 
					successCallback, errorCallback)
	    },	
	    
	  	    
	    /**
	     * Retrieve all users in the passed user group including all subgroups
	     */
	    getUsersInUserGroupTree: function(userGroupID, filter, page, size, successCallback, errorCallback) {
	    	var userGroup = UserGroupService.getUserGroupForId(userGroupID)
	    	var userGroups = UserGroupService.getUserGroupsInUserGroupTree(userGroup).map(function(group){return group.id}); 
	    	
			if (filter)
				getFilteredUsersInUserGroups(userGroups, filter, page, size,successCallback, errorCallback);
			else
				getUsersInUserGroups(userGroups, page, size,successCallback, errorCallback);
	    },
	    
	    /**
	     * Retrieve all users in the passed user group
	     */
	    getUsersInUserGroup: function(userGroupID, filter, page, size, successCallback, errorCallback) {
	    	
			if (filter)
				getFilteredUsersInUserGroups([userGroupID], filter, page, size, successCallback, errorCallback);
			else
	    		getUsersInUserGroups([userGroupID], page, size, successCallback, errorCallback);
	    	
	    },
	    
	    
	    deleteUser:function(user, successCallback, errorCallback) {
	    	
	    	LimasVMService.deleteObject(user, 'user ' + user.userName,
	    			$rootScope.CONFIG.BACKEND_URL + 'users/', '', function(result) {
		    		var users = LimasVMService.limasVirtualModel().users.get(user.group.id);
					if (users) {
						users.remove(function(u){return u.id == user.id});
					}
					
					if (successCallback)
						successCallback()
	    	}, errorCallback)
	    	

	    },	

	    
	    updateUser:function(newUserGroup, oldUser, user, successCallback, errorCallback, supressNotification) {
	    	if (newUserGroup)
	    		user.group = newUserGroup;
	    	
			updateUser(user, oldUser, successCallback, errorCallback, supressNotification)
	    },
	    
		updategroup:function(UserGroup, successCallback, errorCallback, supressNotification) {
				updategroup(UserGroup, successCallback, errorCallback, supressNotification)
	    },
		updateActiveState:function(user, state, successCallback, errorCallback) {
			user.enabled = state;
			updateUser(user, user, successCallback, errorCallback)
			
	    },
	    
	    addUser: function(userGroup, user, successCallback, errorCallback, supressNotification) {
	    	
	    	user.group = userGroup;
	    	LimasVMService.addObject(user, 'user ' + user.userName, 
	    			UsersResource, '', function(newUser) {
		    		
	    			var users = LimasVMService.limasVirtualModel().users.get(userGroup.id);
					if (users)
						users.push(newUser);
					
	    			if (successCallback)
	    				successCallback(newUser);
	    		
	    	}, errorCallback, supressNotification);
	    	
	    },	 
  
	    createUser: function(group, userName,firstName,lastName,password,email,company,contact,local,hardwareIDs,licenses,gdprConsent,deliveryNote) {
	    		return new User(undefined,
	    				typeof group === 'undefined' ? null : group,	    				
	    				typeof userName === 'undefined' ? '' : userName,
	    				typeof firstName === 'undefined' ? '' : firstName,
	    				typeof lastName === 'undefined' ? '' : lastName,
	    				typeof password === 'undefined' ? '' : password,
	    				typeof email === 'undefined' ? '' : email,
	    				typeof company === 'undefined' ? '' : company,
	    				typeof contact === 'undefined' ? '' : contact,
	    				typeof local === 'undefined' ? '' : local,
	    				true,
	    				typeof hardwareIDs === 'undefined' ? [] : hardwareIDs,
	    				typeof licenses === 'undefined' ? [] : licenses,
	    	    		typeof gdprConsent === 'undefined' ? null : gdprConsent,
	    	    		typeof deliveryNote === 'undefined' ? '' : deliveryNote
	  				);
	    },
  

	    /**
	     * User Licenses
	     */    
	    findLicense : function(user, profileID, hardwareId) {    	  
    	  	return user.licenses.find( function(license){return license.hardwareId.hardwareId == hardwareId && license.productProfile.id == profileID} );    	 
	    },	    
	    
	    deleteSelectedLicenses:	function(successCallback, errorCallback) { 
	    	
			updateSelectedLicenses(function(license) {
			
				var tempLicense = [];
                tempLicense = license.user.licenses;                                                                        
                for (var i =0; i < tempLicense.length; i++){
                	if (tempLicense[i].id === license.id) {
                        tempLicense.splice(i,1);
        				selections.delete(license.id);
                	}     
                }
                                
			}, successCallback, errorCallback)

	    },
	    
	    prolongSelectedLicenses : 	function (expirationDate, maintenanceDate, successCallback, errorCallback) {
	    	
			updateSelectedLicenses(function(license) {
					if (expirationDate  != null) 
					license.expirationDate = new Date(expirationDate).getTime();
				if (maintenanceDate != null) 
					license.maintenanceDate = maintenanceDate.getTime();
			}, successCallback, errorCallback)

		},

		prolongPeriodForSelectedLicenses : function (expirationDays, maintenanceDays, successCallback, errorCallback) {
	    	

			updateSelectedLicenses(function(license) {
					if (expirationDays  != null) 
						license.expirationDate = new Date(license.expirationDate).addDays(expirationDays).getTime();
					if (maintenanceDays != null) 
						license.maintenanceDate = new Date(license.maintenanceDate).addDays(maintenanceDays).getTime();
			}, successCallback, errorCallback)


		},
		changeProfileRoleForSelectedLicenses:function(selectedRole,successCallback, errorCallback){
			updateSelectedLicenses(function(license) {
				if(selectedRole!=null)
					license.profileRole=selectedRole;
			},successCallback, errorCallback)
			
		},
		
		downloadNewLicense : function(user, errorCallback) {
			LicensingBackendService.downloadNewLicense(user, function(license) {
				LimasVMService.downloadFile('license_' + user.email + '.xml.bin', license,'data:text/plain;charset=utf-8');
			},	errorCallback);


		},

		downloadLicense: function(user, errorCallback) {
			$log.info("inside user service function  " + user);
			LicensingBackendService.downloadLicense(user, function(license) {
				$log.info("value of user and license  " + user + " license  " + license);
				LimasVMService.downloadFile('license_' + user.email + '.xml.bin', license, 'data:text/plain;charset=utf-8');
			}, errorCallback);


		},

		emailLicense : function(user, successCallback, errorCallback) {
			LicensingBackendService.emailLicense(user, successCallback,	errorCallback);
		},

	    
	    createUserLicense:	function(user, profile, role, expirationDate, maintenanceDate, hardwareIds, successCallback, errorCallback) {
	    		
	    		// for each hw id of the user, create licenses for each profile with default expiration & maintenance
	    		hardwareIds.forEach(function(hardwareID) {
	    			
	    			var license = new License(null, hardwareID, user,  expirationDate.getTime(), maintenanceDate.getTime(), profile, role);	    			
	    			user.licenses.push(license);
					
	    		});
	    		
	    		// push to backend:
	    		updateUser(user, user, successCallback, errorCallback)
	    		
	    },
	    
	    isLicenseExpired: function(license) {
				var expirationDate = new Date(license.expirationDate);
				if (expirationDate < Date.today())
					return true;
				
				var maintenanceDate = new Date(license.maintenanceDate);
				if (maintenanceDate < Date.today())
					return true;
					
	    },
	    
	    getAssignedProfiles: function(user) {
	    	return user.licenses.filter(function(license){return license.isFiltered != true }).map(function(license){return license.productProfile}).unique('id');
	    },

		getAssignedProfilesForHwIds: function(user, hardwareIds) {
	    	return user.licenses.
				filter(function(license){return hardwareIds.some(function(hwid){return hwid == license.hardwareId.hardwareId})}).
				map(function(license){return license.productProfile}).
				unique('id');
	    },
	    

	    selectedLicenses : selections,
	    showedLicenses : showedLicenses
	    
    };
  }]);


function UserFilter(userState, firstName, lastName, eMail, company, contact, locale, deliveryNote, expirationDate, maintenanceDate, productProfileIds, hardwareIds) {
	this.userState = userState;
	this.firstName = firstName;
	this.lastName = lastName;
	this.eMail = eMail;
	this.company = company;
	this.contact = contact;
	this.locale = locale;
	this.deliveryNote = deliveryNote;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;
	this.productProfileIds = productProfileIds;
	this.hardwareIds = hardwareIds;
}	