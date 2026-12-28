angular.module('limasApp').
  
	factory('FeatureService', ['$log', '$rootScope', '$resource', 'LimasVMService', 'LicensingBackendService',
    function($log, $rootScope, $resource, LimasVMService, LicensingBackendService) {
    
		// keeps information which feature details shall be shown
		var showFeatureDetails = new Set();

		var FeatureResource = $resource($rootScope.CONFIG.BACKEND_URL + 'features/', {}, {update: {method: 'PUT'}});
		
	    function getFeatureByIDFromCache(featureID, features) {
	    	
	    	for (var i = 0; i < features.length; i++) {
	    		var feature = features[i];
	    		if (feature.id == featureID)
	    			return feature;

	    		var result = getFeatureByIDFromCache(featureID, feature.children);
	    		if (result != null)
	    			return result;
	    		
	    	}
	    	
	    	return null;
	    }
		   
	    function updateFeature(featureOld, feature, successCallback, errorCallback) {

	    	LimasVMService.updateObject(featureOld, feature, 'feature ' + featureOld.name, FeatureResource, function(featureContext) {
    			
    			var feature = extractFeatureFromContextObject(featureContext);
    			var oldVersionTime = featureOld.versionTime;
    			
    			// iterate over attributes:
				for (var property in feature) {
				    if (feature.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children' ) {	
				    	featureOld[property] = feature[property];		
				    }
				}	
				$log.info('FeatureService: versionTime updated from ' + oldVersionTime + ' to ' + featureOld.versionTime);
				
    			if (successCallback)
		    		successCallback(featureOld)
    		}, errorCallback)
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
	    }
	    
	    function getFeatureByName(feature, featureName) {
	    	if (feature.name.toLowerCase().indexOf(featureName.toLowerCase()) >= 0)
	    		return true;
	    	
	    	for(var i = 0; i < feature.children.length; i++) {
	    		if ( getFeatureByName(feature.children[i], featureName) )
	    			return true;
	    	}
	    	
	    	return false;
	    }
	    
	    function extractFeatureFromContextObject(featureContext) {
	    	var feature =  featureContext.feature;

			feature.assignedProfiles = featureContext.assignedProfiles;
			
			return feature;
    	}
	    
	    function sortFeatures(array) {

			array.forEach(function(entry) {
				if (entry.children)
					entry.children = sortFeatures(entry.children);
			})

			return array.sortBy('name')
		}
	    
    return {

		getShowFeatureDetails: function() {return showFeatureDetails},

    	getRootFeature : function(feature) {
    		return getRootFeature(feature);
    	},
    	
	    createFeature: function(featureName) {
	    	return new Feature(undefined, featureName, featureName, [], [], []);
	    },

	    
	  	/**
	     * Features REST calls
	     */
	    getFeatures:function(successCallback, errorCallback) {

			if (LimasVMService.limasVirtualModel().features) {
				if (successCallback)
	    			successCallback(LimasVMService.limasVirtualModel().features)
	    		
	    		return LimasVMService.limasVirtualModel().features;
			}

	    	
	    	LimasVMService.getFilteredObjects('features', FeatureResource, 'features', function(featureContext){return featureContext.feature.parent == null},function(features) {
	    		
	    		// we receive FeatureContext entities from server so we have to unwrap them:
    			var result = []
    			features.forEach(function(featureContext) {
    				result.push(extractFeatureFromContextObject(featureContext))
    			})
	    		
    			LimasVMService.limasVirtualModel().features = sortFeatures(result);
    			
    			if (successCallback)
	    			successCallback(result)
    			
	    		
	    	}, errorCallback)
	    	return LimasVMService.limasVirtualModel().features;

	    },
	    
	    getFeatureByName: function(feature, featureName){return getFeatureByName(feature, featureName)},
	    
	    getFeatureByID: function(featureID, successCallback, errorCallback) {

	    	if (typeof LimasVMService.limasVirtualModel().features != 'undefined') {
	    		
	    		var feature = getFeatureByIDFromCache(featureID, LimasVMService.limasVirtualModel().features)
	    		if (feature) {
	    			if (successCallback)
	    				successCallback(feature)
	    			return feature;
	    		}
	    	}

	    	LimasVMService.getObject('feature with id ' + featureID,
	    			$rootScope.CONFIG.BACKEND_URL + 'features/' + featureID, 
	    			function(featureContext) {
		    			if (successCallback)
				    		successCallback(extractFeatureFromContextObject(featureContext))
    		}, failureCallback)

	    },	    
	    
    	addFeature: function(destFeature, newFeature, successCallback, errorCallback) {
	    	
    		newFeature.parent = destFeature;
    		
    		LimasVMService.addObject(newFeature, 'feature ' + newFeature.name, 
    				FeatureResource, '', function(featureContext) {
    					var feature = extractFeatureFromContextObject(featureContext);
    			
    			
		    			if (!destFeature)
							LimasVMService.limasVirtualModel().features.push(feature)
						else {
							
							feature.parent = destFeature
							destFeature.children.push(feature);
						}	
							
						
		    			if (successCallback)
		    				successCallback(feature);
    			
    		}, errorCallback);
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
  
    	},
    	
    	deleteFeature: function(parentFeature, feature, successCallback, errorCallback) {
    		
    		LimasVMService.deleteObject(feature, 'feature ' + feature.name, 
    				$rootScope.CONFIG.BACKEND_URL + 'features/', '', function(result) {
		    			if (!parentFeature)
							LimasVMService.limasVirtualModel().features.remove(feature);
						else	
							parentFeature.children.remove(feature);
						
						if (successCallback)
							successCallback()
    		}, errorCallback)
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
	    },

    	updateFeature: function(featureOld, feature, successCallback, errorCallback) {
    		updateFeature(featureOld, feature, successCallback, errorCallback)
    		
    		
    		
	    },
    		
	    
	    moveFeature: function(source, oldParent, newParent, index, successCallback, errorCallback) {
	    	source.parent = newParent;
	    	updateFeature(source, source, successCallback, function(errorCode) {
	    		
	    		oldParent.children.push(source)
	    		source.parent = oldParent
	    		
	    		if (errorCallback)
	    			errorCallback(errorCode)
	    	})
	    	
	    	// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
	    },	    
	    
    	/**
	     * Versions
	     */
	    createVersion:	function(parentFeatureId) {
	    	return new Version(undefined, parentFeatureId);
	    },
	    
    	addVersion: function(feature, featureVersion, successCallback, errorCallback) {
    		feature.featureVersion.push(featureVersion);
    		
    		updateFeature(feature, feature, successCallback, function(errorCode){
    			feature.featureVersion.remove(featureVersion);
    			if (errorCallback)
    				errorCallback(errorCode)
    		})
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
    	},
    	
		/**
		 * First try to delete update file on update server (in case one exists), then update version in DB 
		 */
    	deleteVersion: function(feature, featureVersion, successCallback, errorCallback) {
    		feature.featureVersion.remove(featureVersion);

			if (featureVersion.updateFileReference) {
					LicensingBackendService.deleteUpdateFile(feature, featureVersion, 
					function(result) {
						updateFeature(feature, feature, successCallback, function(errorCode){

							feature.featureVersion.push(featureVersion); // restore feature version

							errorCode.messageFromWebUI = "Failed to update version";
							if (errorCallback)
								errorCallback(errorCode)
						})
					}, 
					function(errorCode) {
						errorCode.messageFromWebUI = "Failed to delete update file on server";
						if (errorCallback)
							errorCallback(errorCode)
					});
			}
			// no update file available: just update feature
			else {
				updateFeature(feature, feature, successCallback, function(errorCode){
					feature.featureVersion.push(featureVersion); // restore feature version
					if (errorCallback)
						errorCallback(errorCode)
    			})
			}

  			// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;

    	},
    	
    	updateVersion: function(feature, versionOld, versionNew, successCallback, errorCallback) {
    		
			// overtake settings in versionNew to versionOld which is a child of object 'feature'
    		versionOldCopy = jQuery.extend(false, {}, versionOld)
  			versionOld.featureVersion = versionNew.featureVersion;
    		versionOld.updateFileReference = versionNew.updateFileReference;
    		versionOld.dataUpdate = versionNew.dataUpdate;
    		versionOld.systemUser = versionNew.systemUser;
    		if(versionNew.updateComment == null){
    		versionOld.updateComment = '';
    		} else {
    			versionOld.updateComment = versionNew.updateComment;
    		}

    		updateFeature(feature, feature,successCallback, function(errorCode){
				// in case of error, restore old settings:
    			versionOld.featureVersion      = versionOldCopy.featureVersion;
        		versionOld.updateFileReference = versionOldCopy.updateFileReference;
        		versionOld.dataUpdate          = versionOldCopy.dataUpdate;
				versionOld.systemUser          = versionOldCopy.systemUser;
				if(versionOldCopy.updateComment == null){
		    		versionOld.updateComment = '';
		    		} else {
		    			versionOld.updateComment = versionOldCopy.updateComment;
		    		}
        		
    			if (errorCallback)
    				errorCallback(errorCode)
    		})
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
    		
    	},
    	
    	downloadUpdate: function(feature, featureVersion, successCallback, errorCallback) {

			if (featureVersion.updateFileReference) {
				LicensingBackendService.downloadUpdateFile(feature, featureVersion, 
				function(result) {
						
				}, 
				function(errorCode) {
					errorCode.messageFromWebUI = "Failed to download update file from server";
					if (errorCallback)
						errorCallback(errorCode)
				});
			}

  			// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
    	},


		/**
	     * Access Levels
	     */
	    createAccessLevel:	function(parentFeatureId) {
	    	return new AccessLevel(undefined, parentFeatureId);
	    },
	    
    	addAccessLevel: function(feature, accessLevel, successCallback, errorCallback) {
    		feature.accessLevel.push(accessLevel);
    		
    		updateFeature(feature, feature, successCallback, function(errorCode){
    			feature.accessLevel.remove(accessLevel);
    			if (errorCallback)
    				errorCallback(errorCode)
    		})
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
    	},
    	
    	deleteAccessLevel: function(feature, accessLevel, successCallback, errorCallback) {
    		
    		feature.accessLevel.remove(accessLevel);
    		
    		updateFeature(feature, feature, successCallback, 
			function(errorCode){
    			feature.accessLevel.push(accessLevel);
    			if (errorCallback)
    				errorCallback(errorCode)
    		})
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;

    	},
    	
    	updateAccessLevel: function(feature, accessLevelOld, accessLevelNew, successCallback, errorCallback) {
    		
			// overtake settings in accessLevelNew to accessLevelOld which is a child of object 'feature'
    		accessLevelOldCopy   = jQuery.extend(false, {}, accessLevelOld)
  			accessLevelOld.accessLevelId = accessLevelNew.accessLevelId;
    		accessLevelOld.accessLevelName  = accessLevelNew.accessLevelName;

    		updateFeature(feature, feature,successCallback, function(errorCode){
				// in case of error, restore old settings:
    			accessLevelOld.accessLevelId      	= accessLevelOldCopy.accessLevelId;
        		accessLevelOld.accessLevelName      = accessLevelOldCopy.accessLevelName;
        		
    			if (errorCallback)
    				errorCallback(errorCode)
    		})
    		
    		// clear profiles cache:
    		LimasVMService.limasVirtualModel().profiles = undefined;
    		
    	},
        
 
    };
  }]);
