angular.module('limasApp').

factory('ProfileService', ['$rootScope', '$resource', '$log', 'LimasVMService', 'FeatureService',
    function($rootScope, $resource, $log, LimasVMService, FeatureService) {
	    
		var ProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profiles/', {}, {update: {method: 'PUT'}});
	
		// keeps information which profile details shall be shown
		var showProfileDetails = new Set();

		function getListOfFeatures(features) {
			var result = [];
			
			features.forEach(function(feature) {
				
				result.push(feature);
				if (feature.children.length > 0)
					result = result.concat(  getListOfFeatures(feature.children)  )
			}) 

			return result;
		}
	
		function checkProfileAuthorizations(profile) {
			
			if (typeof profile.profileAuthorizations === 'undefined' ||  profile.profileAuthorizations == null)
				profile.profileAuthorizations = [];
			
			var features = getListOfFeatures(profile.features);

			
			// check if we have authorizations for features or roles which do no longer exist:
			var paToDelete = [];
			profile.profileAuthorizations.forEach(function(pa){
				
				if (!features.some(function(feature){return feature.id == pa.featureId})) {
					paToDelete.push(pa);
				}else if (!profile.profileRoles.some(function(role){return role.id == pa.profileRoleId})) {
					paToDelete.push(pa);
					return
				}
					
			})
			
			profile.profileAuthorizations  = profile.profileAuthorizations.filter(function(pa){return paToDelete.indexOf(pa) < 0 })
			
			

			// ensure that we have authorizations for each combination of role & feature
			var newPAs = [];
			
			// iterate over roles
			profile.profileRoles.forEach(function(role){
				
				// iterate over features and ensure that a profileAuthorization exists:
				features.forEach(function(feature) {
					if (!profile.profileAuthorizations.some(function(pa){ return pa.featureId == feature.id && pa.profileRoleId  == role.id})) {
						var pa = undefined;
						
						// by default: assign no version
			    		pa = new ProfileAuthorization(feature.id, -1, role.id, profile.id, 0); // NOTE: default id for version is -1 and for accessLeve 0
						
						newPAs.push(pa)
					}
						
				})
			})
			profile.profileAuthorizations = profile.profileAuthorizations.concat(newPAs)
			
			
			// esure that the productProfileId is set:
			profile.profileAuthorizations.forEach(function(pa){
				pa.productProfileId = profile.id
			})
				
			
			return profile;
		}
	
		
		function getProfileAuthorization (profile, feature, role) {
	    		for (var i = 0; i < profile.profileAuthorizations.length; i++) {
    				var fa = profile.profileAuthorizations[i];
    				if (fa.featureId == feature.id && fa.profileRoleId == role.id)
    					return fa;
    			}
    	}
		
		
    	function updateProfile(oldProfile, updatedProfile, successCallback, errorCallback, supressNotification) {
    		LimasVMService.updateObject(oldProfile, updatedProfile, 'profile ' + oldProfile.name, ProfilesResource, successCallback, errorCallback, supressNotification)
    		LimasVMService.limasVirtualModel().features = undefined;

    	}
		
    	function extractProfileFromContextObject(profileContext) {
    		var profile =  profileContext.productProfile;
			profile.assignedUserCount = profileContext.assignedUserCount;
			profile.assignedLicenseCount = profileContext.assignedLicenseCount;
			profile.assignedFloatingLicenseCount = profileContext.assignedFloatingLicenseCount;
			profile.assignedSystemUsers = profileContext.assignedSystemUsers;
			
			return profile;
    	}
    	
	    return {

			getShowProfileDetails: function() {return showProfileDetails},

		    // made public for automated tests:
		    checkProfileAuthorizations: function(profile) {return checkProfileAuthorizations(profile)},

		    createProfile: function(id, name) {	return new Profile(id, name, [], [], [], 0, 0, 0);},
	    	getRole: function(profile, roleID) { return profile.profileRoles.filter(function(role) {return role.id == roleID})[0];},
	    	getProfileAuthorization:function (profile, feature, role) {return getProfileAuthorization(profile, feature, role);},
	    	createRole :function(profileID) {return new Role(undefined, '', 0, profileID);},
	    	createNewLicensePingbackTime :function(profile) {return new LicensePingBackTime(undefined, 0, profile);},
	    	
	    	getProfiles: function(successCallback, errorCallback) {
	
	    		if (typeof LimasVMService.limasVirtualModel().profiles !== 'undefined') {
	    			if (successCallback)
	    				successCallback( LimasVMService.limasVirtualModel().profiles)
	    			return  LimasVMService.limasVirtualModel().profiles;
	    		}
		    	
		    	LimasVMService.getFilteredObjects('profiles', ProfilesResource, '', 
		    			function(profile){return profile.isCustomerConfig != true},
		    		function(profiles) {
		    			
		    			// we receive ProductProfileContext entities from server so we have to unwrap them:
		    			var result = []
		    			profiles.forEach(function(profileContext) { 
		    				result.push(extractProfileFromContextObject(profileContext))
		    			})
		    		
		    			LimasVMService.limasVirtualModel().profiles = result;
		    			
		    			result.forEach(function(profile) { checkProfileAuthorizations(profile) })
			    		if (successCallback)
			    			successCallback(result)
			    		
			    	}, errorCallback)
		    	return LimasVMService.limasVirtualModel().profiles;

		    },

	    	getProfileForID : function(id, successCallback, errorCallback) {
	    		
	    		if (LimasVMService.limasVirtualModel().profiles) {
	    			var result = LimasVMService.limasVirtualModel().profiles.find(function(profile){return profile.id == id})
	    			if (result) {
	    				successCallback(result)
	    				return result;
	    			}
	    		}
	    		
	    		LimasVMService.getObject('profile with id ' + id,
	    				$rootScope.CONFIG.BACKEND_URL + 'profiles/' + id, 
						function(profileContext) {
			    			if (successCallback)
					    		successCallback(extractProfileFromContextObject(profileContext))
	    		}, errorCallback)
	    		
	    	},	    

/*			getProfileForIDFromServer : function(id, successCallback, errorCallback) {
	    			    		
	    		LimasVMService.getObject('profile with id ' + id,
	    				$rootScope.CONFIG.BACKEND_URL + 'profiles/' + id, 
						function(profileContext) {

							var profile = extractProfileFromContextObject(profileContext);
							checkProfileAuthorizations(profile)

			    			if (successCallback)
					    		successCallback(profile)
	    		}, errorCallback)
	    		
	    	},	    
*/
	    	/**
	    	 * Add a new profile
	    	 * NOTE: is is important, that no features and no roles are defined (requirement from backend)!!!
	    	 */
	    	addProfile: function(profile, successCallback, errorCallback) {
	    		
	    		LimasVMService.addObject(profile, 'profile ' + profile.name, 
	    				ProfilesResource, null, 
	    			
	    				function(profileContext) {
	    					var profile = extractProfileFromContextObject(profileContext);
	    					LimasVMService.limasVirtualModel().profiles.push(profile)
	    			
			    			if (successCallback)
					    		successCallback(profile)
	    		}, errorCallback);
				
	    	},	 

	    	
	    	deleteProfile: function(profile, successCallback, errorCallback) {
	    		LimasVMService.deleteObject(profile, 'profile ' + profile.name, 
	    				$rootScope.CONFIG.BACKEND_URL + 'profiles/', 'profiles', successCallback, errorCallback)
	    				
	    		LimasVMService.limasVirtualModel().features = undefined;
	    	},
	    	
			updateProfileName: function(oldProfile, newProfileName, successCallback, errorCallback, supressNotification) {
				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profiles/l', {}, {update: {method: 'PUT'}});
				var oldName = oldProfile.name;
				oldProfile.name = newProfileName;
				
				LimasVMService.updateObject(oldProfile, oldProfile, 'profile ' + oldProfile.name, myLocalProfilesResource, successCallback, 
				function(errorCode) {
					// restore name in case of error:
					oldProfile.name = oldName;

					if (errorCallback)
						errorCallback(errorCode)
				}, supressNotification)	
			},


			addFeatureToProfile: function(oldProfile, newFeature, successCallback, errorCallback, supressNotification) {
				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profiles/f/a', {}, {update: {method: 'PUT'}});
				var profileFeatureContext = {profileId: oldProfile.id, featureId: newFeature.id}

				LimasVMService.updateObject(profileFeatureContext, profileFeatureContext, 'profile ' + oldProfile.name, myLocalProfilesResource, function(profileContext) {
					oldProfile.features.push(newFeature)
					LimasVMService.limasVirtualModel().features = undefined;

					checkProfileAuthorizations(oldProfile)
			
					if (successCallback)
						successCallback(oldProfile)
	    		}, errorCallback);
			},

			removeFeatureFromProfile: function(oldProfile, feature, successCallback, errorCallback, supressNotification) {	
				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profiles/f/r', {}, {update: {method: 'PUT'}});
				var profileFeatureContext = {profileId: oldProfile.id, featureId: feature.id}

				LimasVMService.updateObject(profileFeatureContext, profileFeatureContext, 'profile ' + oldProfile.name, myLocalProfilesResource, function(profileContext) {
					oldProfile.features.remove(function(f){return f.id == feature.id})
					LimasVMService.limasVirtualModel().features = undefined;

					checkProfileAuthorizations(oldProfile)
			
					if (successCallback)
						successCallback(oldProfile)
	    		}, errorCallback);
			},

			addRoleToProfile: function(oldProfile, newRole, successCallback, errorCallback, supressNotification) {
				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profilerole');
				
				newRole.productProfileId = oldProfile.id;

				LimasVMService.addObject(newRole, 'role ' + newRole.name, myLocalProfilesResource, null, function(profileContext) {
					oldProfile.profileRoles.push(newRole)
					LimasVMService.limasVirtualModel().features = undefined;

					checkProfileAuthorizations(oldProfile)
			
					if (successCallback)
						successCallback(oldProfile)
	    		}, errorCallback);
			},

			updateRoleInProfile: function(oldProfile, role, successCallback, errorCallback, supressNotification) {
				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'profilerole', {}, {update: {method: 'PUT'}});
				role.productProfileId = oldProfile.id;

				LimasVMService.updateObject(role, role, 'role ' + role.name, myLocalProfilesResource, successCallback, errorCallback);
			},			

			removeRoleFromProfile: function(oldProfile, role, successCallback, errorCallback, supressNotification) {	
				role.productProfileId = oldProfile.id;

				LimasVMService.deleteObject(role, 'role ' + role.name, $rootScope.CONFIG.BACKEND_URL + 'profilerole/', null, function(profileContext) {
					oldProfile.profileRoles.remove(function(r){return r.id == role.id})
					LimasVMService.limasVirtualModel().features = undefined;

					checkProfileAuthorizations(oldProfile)
			
					if (successCallback)
						successCallback(oldProfile)
	    		}, errorCallback);
			},			

			updateProfileAuthorizations: function(profile, updateProfileAuthorizations, successCallback, errorCallback) {	

				//checkProfileAuthorizations(updatedProfile)

				var myLocalProfilesResource = $resource($rootScope.CONFIG.BACKEND_URL + 'pauth/b', {}, {update: {method: 'PUT', isArray: true}});

				LimasVMService.updateArray(updateProfileAuthorizations, 'configuration for profile ' + profile.name, myLocalProfilesResource, function(result) {

					// overtake updated profile authorizations:
					updateProfileAuthorizations.forEach(function(pa) {

						// find matching PA in result set:
						var match = result.find(function(paFromServer){
							return paFromServer.productProfileId == pa.productProfileId &&
							paFromServer.profileRoleId == pa.profileRoleId &&
							paFromServer.featureId == pa.featureId
						})

						if (match) {
							pa.id = match.id
							pa.featureVersionId = match.featureVersionId
							pa.accessLevelId = match.accessLevelId
						}

					})

					if (successCallback)
						successCallback(result)
			
				}
				, errorCallback);

	    	},
			
			updateProfileWithPingBackTime: function(oldProfile, successCallback, errorCallback, supressNotification) {
				updateProfile(oldProfile, oldProfile, successCallback, errorCallback, supressNotification);
			},
			
/*	    	updateProfile: function(oldProfile, updatedProfile, successCallback, errorCallback, supressNotification) {

				checkProfileAuthorizations(updatedProfile)

	    		updateProfile(oldProfile, updatedProfile, function(profileContext) {
	    			
	    			var profile = extractProfileFromContextObject(profileContext);
	    			
	    			// iterate over attributes:
					for (var property in profile) {
					    if (profile.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children' ) {	
					    	oldProfile[property] = profile[property];		
					    }
					}	
	    			
	    			if (successCallback)
			    		successCallback(oldProfile)
	    	}, errorCallback, supressNotification)

	    	},
*/	    	
			/**
			 * Returns a list of profiles which can be assigned to a user group. The list of profiles which are already assigned to a group 
			 * are passed as argument 'listOfProfilesToBeExcluded'. those profiles are excluded from the result.
			 * 
			 * The result is an object with the following properties:
			 * - profiles: list of profiles which are available for group assignment
			 * - selectedProfile: set to the first profile if available
			 * - selectedRole: set to the first role of the selectedProfile if available  
			 */
	    	getListOfAvailableProfiles: function(listOfProfilesToBeExcluded, excludeIsCustomerConfig) {
	    		var selectedProfile;
	    		var selectedRole;
	    		var result = [];
	    		
				// collect all profiles into result array
	    		LimasVMService.limasVirtualModel().profiles.forEach(function(profile) {

					// check if profile shall be excluded
					var profileFound = listOfProfilesToBeExcluded.find(function(p){return p.id == profile.id});

	    			if (!profileFound && profile.profileRoles.length > 0 && (!excludeIsCustomerConfig || profile.isCustomerConfig != true))
						this.push(profile);
	    		}, result);	
				
				// set selectedProfile and selectedRole
				if (result.length > 0) {
					selectedProfile = result[0];
					
					if (selectedProfile.profileRoles.length > 0)
						selectedRole = selectedProfile.profileRoles[0];
					else
						selectedRole = null;
					
				}
				else {
					selectedProfile = null;
					selectedRole = null;
				}
				
				return {profiles: result, selectedProfile: selectedProfile, selectedRole: selectedRole};
	    		
	    	}
	    	
	    	
	    	

	    };
  }]);
