/**
 * View Model for LIMAS
 */

angular.module('limasApp').
  
factory('LimasVMService', ['$log', '$rootScope', '$http', '$resource', 'notifications','sharedIDService',
    function($log, $rootScope, $http, $resource, notifications,sharedIDService) {
	
	var limasVM = new LimasVM;
	
	function LimasVM(){
			this.isDatabaseInitialzed = true;
			this.systemUsers = undefined;
			this.userGroups = undefined; 
			this.features= undefined;
			this.profiles = undefined;
			this.customers = undefined;
			this.applicationSettings = undefined;
			this.licenseRequests = undefined;
			this.users = new Map();
	};
	
	function ping() {
    	
//    		$log.debug('LimasVMService: request health status!');
    		
			$resource($rootScope.CONFIG.BACKEND_HEALTH_URL).get(function() {
	    		this.isDatabaseInitialzed = true;
		        $timeout(function() {

		        	if (limasVM.isDatabaseInitialzed == false) {
	        			limasVM.isDatabaseInitialzed = true;
		        	}
		        	
		        	
		        }, 3000);
	    	},
    		function(errorMessage) {
    			$log.error('LimasVMService: failed to request  health status');

	        	if (limasVM.isDatabaseInitialzed == true) {
        			limasVM.isDatabaseInitialzed = false;
	        	}
    		});
    	

    }
	
	// regularly ping the server
//	ping();
//	$interval(function() {ping();}, 5000);
    
	
	
	function deserialize(data, entities) {
		
		if (!entities)
			entities = new Map();
		
		if(data == null) {
			//null or undefined
			return data;
		}
		else if(typeof data == "object") {
			//It's "complex"
			
			// check if it is an array
			if( Object.prototype.toString.call( data ) === '[object Array]' ) {
				return deserializeArray(data, entities)
			}
			else {
				return deserializeObject(data, entities)
			}
			
		}
		else {
			//Primitive or "simple"
			
			// check if the value is an already catched object:
			var entity = entities.get( data );
			if (entity == null)
				return data;
			else {
				return entity;
			}
				
		}
	
	}
	
	
	
	function deserializeObject(object, entities) {
		
		// put object into cache:
		if (typeof object['@id'] !== 'undefined') {
			entities.set( object['@id'], object );
		}			
		
		// iterate over attributes:
		for (var property in object) {
		    if (object.hasOwnProperty(property) && property !== '@id') {	
		    	object[property] = deserialize(object[property], entities);		
		    }
		}
		return object;
	  }
	
	function deserializeArray(data, entities) {
		  
		var newEntries = [];
		
		data.forEach(function(entity) {
			newEntries.push( deserialize(entity, entities) );
		});
		
		return newEntries;
		
	  }
	
	
	function serialize(data, entities) {
		
		if (!entities)
			entities = new Map();
		
		if(data == null) {
			//null or undefined
			return data;
		}
		else if(typeof data == "object") {
			//It's "complex"
			
			// check if it is an array
			if( Object.prototype.toString.call( data ) === '[object Array]' ) {
				return serializeArray(data, entities)
			}
			else {
				return serializeObject(data, entities)
			}
			
		}
		else {
			//Primitive or "simple"			
			return data;
				
		}
	
	}
	
	
	
	
	function serializeObject(object, entities) {
		console.log(object,object['@id'])

		// ensure that the object has an @id attribute:
		if (typeof object['@id'] === 'undefined') {
			console.log(object['@id'])
			object['@id'] = generateUUID();
		}
		else {
			// check if the object was already serialized:
			var entity = entities.get( object['@id'] );
			if (entity)
				return object['@id'];
		}
		
		// copy object (only shallow):
	    object = jQuery.extend(false, {}, object)

	    // put object in cache:
	    entities.set(object['@id'], object)
		
	    // iterate over attributes:
		for (var property in object) {
		    if (object.hasOwnProperty(property) && property !== '@id') {	
				if (property.startsWith('$'))
					object[property] = undefined
				else
		    		object[property] = serialize(object[property], entities);		
		    }
		}	    
	    
		return object;
		
	}
	
	function serializeArray(data, entities) {
		
		var newEntries = [];
		
		data.forEach(function(entity) {
			newEntries.push( serialize(entity, entities) );
		});
		
		return newEntries;
	}
	
	
	return {

		limasVirtualModel : function() {return limasVM},
	    	
		deserialize: function(data) {return deserialize(data)},
		serialize: function(data) {return serialize(data)},
				
		/**
		 * request objects from server
		 */
		getObjects : function(what, resource, cache, successCallback, failureCallback) {
			if (typeof limasVM[cache] == 'undefined') {
    			$log.info('LimasVMService: request ' + what + ' from backend!');
	    		
    			resource.query(function(data) {
    					$log.debug(JSON.stringify(data))
    					
    					var deserializedData = deserialize(data);
    				
    					if (cache)
    						limasVM[cache] = deserializedData
		    			
    					if (successCallback)
		    				successCallback(deserializedData);

		    		},
		    		function(errorMessage) {
		    			$log.error('LimasVMService: failed to request ' + what + ' from backend!' + JSON.stringify(errorMessage));
		    			
		    			if (failureCallback)
		    				failureCallback(failureCallback);

						
		    		});
	    	}
	    	else {
	    		if (successCallback)
	    			successCallback(limasVM[cache]);
	    	}
			
		},
		
		/**
		 * request objects from server
		 */
		getFilteredObjects : function(what, resource, cache, filter, successCallback, failureCallback) {
			if (typeof limasVM[cache] == 'undefined') {
    			$log.info('LimasVMService: request ' + what + ' from backend!');
	    		
    			resource.query(function(data) {
    					$log.debug(JSON.stringify(data))
    				
    					var deserializedData = deserialize(data).filter(filter);
    				
    					if (cache)
    						limasVM[cache] = deserializedData
		    			
    					if (successCallback)
		    				successCallback(deserializedData);
		    		},
		    		function(errorMessage) {
		    			$log.error('LimasVMService: failed to request ' + what + ' from backend!' + JSON.stringify(errorMessage));
		    			
		    			if (failureCallback)
		    				failureCallback(failureCallback);
		    		});
	    	}
	    	else {
	    		if (successCallback)
	    			successCallback(limasVM[cache]);
	    	}
			
		},		
		
		getObject : function(what, url, successCallback, failureCallback) {
			$log.info('LimasVMService: request ' + what + ' from backend!');
	    	
    		//return SystemusersResource.get({ userName }, function(data) {
    		$resource(url).get( function(data) {
    		
    		//	$log.debug(JSON.stringify(data))
    			
    			if (!successCallback)
    				return;
    			
    			data = deserialize(data);    		
    			successCallback(data)
    		},
    		function(errorMessage) {
    			$log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));
    			
    			if (failureCallback)
    				failureCallback(errorMessage);
    		});
			
		},
		
		getObjectForDownload : function(what, url, successCallback, failureCallback) {
			$log.info('LimasVMService: request ' + what + ' from backend!');
	    	
    		//return SystemusersResource.get({ userName }, function(data) {
    		$resource(url).get( function(data) {    			
    			if (!successCallback)
    				return;
    			
    			//data = deserialize(data);    			
    			successCallback(data)
    		},
    		function(errorMessage) {
    			$log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));
    			
    			if (failureCallback)
    				failureCallback(errorMessage);
    		});
			
		},
		

		getObjectsWithContent : function(what, resource, content, successCallback, failureCallback) {
			$log.info('LimasVMService: request ' + what + ' from backend!');
	    	
    		//return SystemusersResource.get({ userName }, function(data) {
    		resource.get( content, function(data) {
    		
    			$log.debug(JSON.stringify(data))
    			
    			if (!successCallback)
    				return;
    			
    			data = deserialize(data);    			
    			successCallback(data)
    		},
    		function(errorMessage) {
    			$log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));
    			
    			if (failureCallback)
    				failureCallback(errorMessage);
    		});
			
		},
		
		getObjectByParameter : function(what, resource, parameter, successCallback, failureCallback) {
			$log.info('LimasVMService: request ' + what + ' from backend!');
	    	
    		//return SystemusersResource.get({ userName }, function(data) {
			resource.get( parameter, function(data) {
    		
				$log.debug(JSON.stringify(data))
				
    			if (!successCallback)
    				return;
    			
    			data = deserialize(data);    			
    			successCallback(data)
    		},
    		function(errorMessage) {
    			$log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));
    			
    			if (failureCallback)
    				failureCallback(errorMessage);
    		});
			
		},
		
	    deleteObject: function(object, what, url, cache, successCallback, errorCallback, supressNotification) {
				$log.info('LimasVMService: delete ' + what + ' from backend!');

				var serializedObject = serialize(object)
				
				$log.debug(JSON.stringify(serializedObject))
				if (url.endsWith("/limas/api/profiles/")) {
					var uuid = sharedIDService.getUUIDOfProfile(object.id);

				} else if (url.endsWith("/limas/api/features/")) {
					var uuid = sharedIDService.getUUIDOfFeature(object.id);
					
				} else if (url.endsWith("/limas/api/cust/")) {
					var uuid = sharedIDService.getCustUUID(object.id);
					
				} else if(url.endsWith("/limas/api/sysusers/")){
                    var uuid = sharedIDService.getUUIDOfSysUser(object.id);

				} else if(url.endsWith("/limas/api/users/")){
                    var uuid = sharedIDService.getUUIDOfGroup(object.id);
					
				}else if(url.endsWith("/limas/api/usergroups/")){
					var uuid = sharedIDService.getUUIDOfGroup(object.id);

				}else{
                    var uuid = object.id;
				}
				
				return $resource(url + uuid).delete(function(data) {
					
					if (cache && limasVM[cache])
						limasVM[cache].remove(function(o){return o.id == object.id});
	    			
					if (successCallback)
	    				successCallback(data);

					if (supressNotification != true)	  
							notifications.showSuccess({message: 'Operation successful'});
	
					
	    		},
	    		function(errorMessage) {
	    			$log.error('LimasVMService: failed to delete ' + what + ' from backend!' + JSON.stringify(errorMessage));
	    			
	    			if (errorCallback)
	    				errorCallback(errorMessage);

					else if (supressNotification != true)
						notifications.showError({message: 'Operation failed'});						
	    		});
	    },	
	    
		addObject: 	function(object, what, resource, cache, successCallback, errorCallback, supressNotification) {

    			$log.info('LimasVMService: add ' +  what + ' to backend!');

    			var serializedObject = serialize(object)
    			$log.debug(JSON.stringify(serializedObject))

				return resource.save(serializedObject, function(result) {
					object.id = result.id;
					var deserializedObject = deserialize(result)
					
					if (cache && limasVM[cache])
						limasVM[cache].push(deserializedObject);
	    			
					if (successCallback)
	    				successCallback(deserializedObject);

					if (supressNotification != true)	  
							notifications.showSuccess({message: 'Operation successful'});

	     		},
	    		function(errorMessage) {
	     			$log.error('LimasVMService: failed to add ' +  what + ' to backend!' + JSON.stringify(errorMessage));
	     			
	     			if (errorCallback)
	     				errorCallback(errorMessage);
					else if (supressNotification != true)
						notifications.showError({message: 'Operation failed'});
	    		});
				
	    },	 
	    
		updateObject:  	function(objectOld, objectNew, what, resource, successCallback, errorCallback, supressNotification) {
				$log.info('LimasVMService: update ' + what + ' on backend!');
			
				var serializedObject = serialize(objectNew)
				$log.debug(JSON.stringify(serializedObject))
				
				return resource.update(serializedObject, function(result) {
					
					result = deserialize(result);    
					
					// iterate over attributes:
					for (var property in result) {
					    if (result.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children' ) {	
					    	objectOld[property] = result[property];		
					    }
					}	

			    	  if (successCallback)
			    		  successCallback(objectOld);

						if (supressNotification != true)	  
							notifications.showSuccess({message: 'Operation successful'});
	     		},
	    		function(errorMessage) {
	     			$log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));
	     			
	     			if (errorCallback)
	     				errorCallback(errorMessage);
					else if (supressNotification != true)
						notifications.showError({message: 'Operation failed'});
						 
	    		});
				
			
	    },
		
		updateGroup:  	function(objectNew, what, resource, successCallback, errorCallback, supressNotification) {
			$log.info('LimasVMService: update ' + what + ' on backend!');
		
			var serializedObject = serialize(objectNew)
			$log.debug(JSON.stringify(serializedObject))
			
			return resource.update(serializedObject, function(result) {
				
				result = deserialize(result);    
				
				// iterate over attributes:
				// for (var property in result) {
				// 	if (result.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children' ) {	
				// 		objectOld[property] = result[property];		
				// 	}
				// }	

				  if (successCallback)
					  successCallback(result);

					if (supressNotification != true)	  
						notifications.showSuccess({message: 'Operation successful'});
			 		},
			function(errorMessage) {
				 $log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));
				 
				 if (errorCallback)
					 errorCallback(errorMessage);
				else if (supressNotification != true)
					notifications.showError({message: 'Operation failed'});
					 
			});
			
		
		},
		
		updateArray:  	function(array, what, resource, successCallback, errorCallback, supressNotification) {
				$log.info('LimasVMService: update ' + what + ' on backend!');
			
				var serializedObject = serialize(array)
				$log.debug(JSON.stringify(serializedObject))
				
				return resource.update(serializedObject, function(result) {
					
			    	  if (successCallback)
			    		  successCallback(result);

						if (supressNotification != true)	  
							notifications.showSuccess({message: 'Operation successful'});
	     		},
	    		function(errorMessage) {
	     			$log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));
	     			
	     			if (errorCallback)
	     				errorCallback(errorMessage);
					else if (supressNotification != true)
						notifications.showError({message: 'Operation failed'});
						 
	    		});
				
			
	    },
		
		

	    /**
	     * Server Licensing
	     */	
	    isDatabaseInitialzed : function(callback) {
	    	
	    	return limasVM.isDatabaseInitialzed
	    },

	    
	    /**
	     * Upload file to server
	     */
	    uploadFile : function(url, file, successCallback, errorCallback) {
	    	
	    	 var formData=new FormData();
	        formData.append("file",file);

	        $log.info('LimasVMService: upload file ' + file.name);
	        
	        $http.post(url, formData, {
	            transformRequest: angular.identity,
	            headers: {'Content-Type': undefined}
	        }).success(function(data, status) {       
	        	
	        	$log.info('LimasVMService: successfully uploaded file ' + file.name);
	        	if (successCallback)
	        		successCallback();
            }).error(function(data, status) {
            	$log.info('LimasVMService: failed to upload file ' + file.name);
            	if (errorCallback)
            		errorCallback('Server responded with status ' + status);
            });
	    	
	    },
	    
	    postObject:function(url,data, successCallback, errorCallback){
			$log.info('LimasVMService: Post Object/Report JSON  ' + JSON.stringify(data));
	        
	        $http.post(url, data, {
	        	dataType: 'json',
	        	headers: { "Content-Type": "application/json", 
	        		'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	        	},
	        	responseType: 'arraybuffer'
	        }).success(function(data) {
	        	//we convert the response into blob and download as excel file. 
	        	
			    // IE10+
			    if (navigator.msSaveBlob) {
			        return navigator.msSaveBlob(new Blob([data], {
			        	type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
			        }), "limas-reports.xlsx");
			    }
			    
	        	var blob = new Blob([data], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
	            var objectUrl = URL.createObjectURL(blob);
	            var anchor = document.createElement("a");
	            anchor.href = objectUrl;
	            anchor.target = '_blank';
	            anchor.download = "limas-reports.xlsx";
        	    document.body.appendChild(anchor);
        	    anchor.click();
            }).error(function(data, status) {
            	$log.error('LimasVMService: failed to retrieve reports!');
            	if (errorCallback)
            		errorCallback('Server responded with status ' + status);
            });	    	
	    	
	    },
	    
	    postObjectDTO:function(url,data, successCallback, errorCallback){
			$log.info('LimasVMService: Post Object/DTO  ' + JSON.stringify(data));
	        
	        $http.post(url, data, {
	        	dataType: 'json',
	        	headers: { "Content-Type": "application/json" }
	        }).success(function(data, status) {	        	
	        	 $log.info('LimasVMService: successfully retrieved !' + JSON.stringify(data));
	        	  if (successCallback)
	                	data = deserialize(data);   
	    				successCallback(data);
            }).error(function(data, status) {
            	$log.error('LimasVMService: failed to retrieve !');
            	if (errorCallback)
            		errorCallback('Server responded with status ' + status);
            });	    	
	    	
	    },

		downloadFile: function(fileName, data, strMimeType) {
		    var D = document;
		    var a = D.createElement('a');
		    strMimeType = strMimeType || 'application/octet-stream;charset=utf-8';
		    var rawFile;

		    // IE10+
		    if (navigator.msSaveBlob) {
		        return navigator.msSaveBlob(new Blob([data], {
		            type: strMimeType
		        }), fileName);
		    }

		    //html5 A[download]
		    if ('download' in a) {
		        var blob = new Blob([data], {
		            type: strMimeType
		        });
		        rawFile = URL.createObjectURL(blob);
		        a.setAttribute('download', fileName);
		    } else {
		        rawFile = 'data:' + strMimeType + ',' + encodeURIComponent(data);
		        a.setAttribute('target', '_blank');
		    }

		    a.href = rawFile;
		    a.setAttribute('style', 'display:none;');
		    D.body.appendChild(a);
		    setTimeout(function() {
		        if (a.click) {
		            a.click();
		            // Workaround for Safari 5
		        } else if (document.createEvent) {
		            var eventObj = document.createEvent('MouseEvents');
		            eventObj.initEvent('click', true, true);
		            a.dispatchEvent(eventObj);
		        }
		        D.body.removeChild(a);

		    }, 100);
		},
		
		downloadExportFile: function (fileName){
			var a = document.createElement('a');
			a.href = fileName;
			//a.target = '_self';	
			a.setAttribute('download', 'report.xlsx');
			document.body.appendChild(a);
			a.click();
			// Added code
			document.body.removeChild(a);		  
			    
		},
			

		flushCache: function() {
			limasVM = new LimasVM;
		}
        }




        function serializeObject(object, entities) {
            console.log(object, object['@id'])

            // ensure that the object has an @id attribute:
            if (typeof object['@id'] === 'undefined') {
                console.log(object['@id'])
                object['@id'] = generateUUID();
            } else {
                // check if the object was already serialized:
                var entity = entities.get(object['@id']);
                if (entity)
                    return object['@id'];
            }

            // copy object (only shallow):
            object = jQuery.extend(false, {}, object)

            // put object in cache:
            entities.set(object['@id'], object)

            // iterate over attributes:
            for (var property in object) {
                if (object.hasOwnProperty(property) && property !== '@id') {
                    if (property.startsWith('$'))
                        object[property] = undefined
                    else
                        object[property] = serialize(object[property], entities);
                }
            }

            return object;

        }

        function serializeArray(data, entities) {

            var newEntries = [];

            data.forEach(function(entity) {
                newEntries.push(serialize(entity, entities));
            });

            return newEntries;
        }


        return {

            limasVirtualModel: function() { return limasVM },

            deserialize: function(data) { return deserialize(data) },
            serialize: function(data) { return serialize(data) },

            /**
             * request objects from server
             */
            getObjects: function(what, resource, cache, successCallback, failureCallback) {
                if (typeof limasVM[cache] == 'undefined') {
                    $log.info('LimasVMService: request ' + what + ' from backend!');

                    resource.query(function(data) {
                            $log.debug(JSON.stringify(data))

                            var deserializedData = deserialize(data);

                            if (cache)
                                limasVM[cache] = deserializedData

                            if (successCallback)
                                successCallback(deserializedData);

                        },
                        function(errorMessage) {
                            $log.error('LimasVMService: failed to request ' + what + ' from backend!' + JSON.stringify(errorMessage));

                            if (failureCallback)
                                failureCallback(failureCallback);


                        });
                } else {
                    if (successCallback)
                        successCallback(limasVM[cache]);
                }

            },

            /**
             * request objects from server
             */
            getFilteredObjects: function(what, resource, cache, filter, successCallback, failureCallback) {
                if (typeof limasVM[cache] == 'undefined') {
                    $log.info('LimasVMService: request ' + what + ' from backend!');

                    resource.query(function(data) {
                            $log.debug(JSON.stringify(data))

                            var deserializedData = deserialize(data).filter(filter);

                            if (cache)
                                limasVM[cache] = deserializedData

                            if (successCallback)
                                successCallback(deserializedData);
                        },
                        function(errorMessage) {
                            $log.error('LimasVMService: failed to request ' + what + ' from backend!' + JSON.stringify(errorMessage));

                            if (failureCallback)
                                failureCallback(failureCallback);
                        });
                } else {
                    if (successCallback)
                        successCallback(limasVM[cache]);
                }

            },

            getObject: function(what, url, successCallback, failureCallback) {
                $log.info('LimasVMService: request Hello ' + what + url);

                //return SystemusersResource.get({ userName }, function(data) {
                $resource(url).get(function(data) {

                        //	$log.debug(JSON.stringify(data))

                        if (!successCallback)
                            return;

                        data = deserialize(data);
                        successCallback(data)
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));

                        if (failureCallback)
                            failureCallback(errorMessage);
                    });

            },

            getObjectForSymmetricKey: function(what, url, successCallback, failureCallback) {
                $log.info('LimasVMService: request Hello ' + what + url);
                 $resource(url).get(function(data) {
                    if (successCallback)
                        successCallback(data);
                         notifications.showSuccess({ message: 'Operation successful' });
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));
                        if (failureCallback)
                            failureCallback(errorMessage);
                    });
                    
            },

            getObjectForDownload: function(what, url, successCallback, failureCallback) {
                $log.info('LimasVMService: request ' + what + ' from backend!');
                $log.info('LimasVMService: request ' + url + ' from backend!');

                //return SystemusersResource.get({ userName }, function(data) {
                $resource(url).get(function(data) {
                        if (!successCallback)
                            return;

                        //data = deserialize(data);    			
                        successCallback(data)
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));

                        if (failureCallback)
                            failureCallback(errorMessage);
                    });

            },


            getObjectsWithContent: function(what, resource, content, successCallback, failureCallback) {
                $log.info('LimasVMService: request ' + what + ' from backend!');

                //return SystemusersResource.get({ userName }, function(data) {
                resource.get(content, function(data) {

                        $log.debug(JSON.stringify(data))

                        if (!successCallback)
                            return;

                        data = deserialize(data);
                        successCallback(data)
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));

                        if (failureCallback)
                            failureCallback(errorMessage);
                    });

            },

            getObjectByParameter: function(what, resource, parameter, successCallback, failureCallback) {
                $log.info('LimasVMService: request ' + what + ' from backend!');

                //return SystemusersResource.get({ userName }, function(data) {
                resource.get(parameter, function(data) {

                        $log.debug(JSON.stringify(data))

                        if (!successCallback)
                            return;

                        data = deserialize(data);
                        successCallback(data)
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to request  ' + what + ' from backend!' + JSON.stringify(errorMessage));

                        if (failureCallback)
                            failureCallback(errorMessage);
                    });

            },

            deleteObject: function(object, what, url, cache, successCallback, errorCallback, supressNotification) {
                $log.info('LimasVMService: delete ' + what + ' from backend!');

                var serializedObject = serialize(object)
                $log.debug(JSON.stringify(serializedObject))

                return $resource(url + object.id).delete(function(data) {

                        if (cache && limasVM[cache])
                            limasVM[cache].remove(function(o) { return o.id == object.id });

                        if (successCallback)
                            successCallback(data);

                        if (supressNotification != true)
                            notifications.showSuccess({ message: 'Operation successful' });


                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to delete ' + what + ' from backend!' + JSON.stringify(errorMessage));

                        if (errorCallback)
                            errorCallback(errorMessage);

                        else if (supressNotification != true)
                            notifications.showError({ message: 'Operation failed' });
                    });
            },

            addObject: function(object, what, resource, cache, successCallback, errorCallback, supressNotification) {

                $log.info('LimasVMService: add ' + what + ' to backend!');

                var serializedObject = serialize(object)
                $log.debug(JSON.stringify(serializedObject))

                return resource.save(serializedObject, function(result) {
                        object.id = result.id;
                        var deserializedObject = deserialize(result)

                        if (cache && limasVM[cache])
                            limasVM[cache].push(deserializedObject);

                        if (successCallback)
                            successCallback(deserializedObject);

                        if (supressNotification != true)
                            notifications.showSuccess({ message: 'Operation successful' });

                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to add ' + what + ' to backend!' + JSON.stringify(errorMessage));

                        if (errorCallback)
                            errorCallback(errorMessage);
                        else if (supressNotification != true)
                            notifications.showError({ message: 'Operation failed' });
                    });

            },

            updateObject: function(objectOld, objectNew, what, resource, successCallback, errorCallback, supressNotification) {
                $log.info('LimasVMService: update ' + what + ' on backend!');

                var serializedObject = serialize(objectNew)
                $log.debug(JSON.stringify(serializedObject))

                return resource.update(serializedObject, function(result) {

                        result = deserialize(result);

                        // iterate over attributes:
                        for (var property in result) {
                            if (result.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children') {
                                objectOld[property] = result[property];
                            }
                        }

                        if (successCallback)
                            successCallback(objectOld);

                        if (supressNotification != true)
                            notifications.showSuccess({ message: 'Operation successful' });
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));

                        if (errorCallback)
                            errorCallback(errorMessage);
                        else if (supressNotification != true)
                            notifications.showError({ message: 'Operation failed' });

                    });


            },

            updateGroup: function(objectNew, what, resource, successCallback, errorCallback, supressNotification) {
                $log.info('LimasVMService: update ' + what + ' on backend!');

                var serializedObject = serialize(objectNew)
                $log.debug(JSON.stringify(serializedObject))

                return resource.update(serializedObject, function(result) {

                        result = deserialize(result);

                        // iterate over attributes:
                        // for (var property in result) {
                        // 	if (result.hasOwnProperty(property) && property !== '@id' && property !== 'parent' && property !== 'children' ) {	
                        // 		objectOld[property] = result[property];		
                        // 	}
                        // }	

                        if (successCallback)
                            successCallback(result);

                        if (supressNotification != true)
                            notifications.showSuccess({ message: 'Operation successful' });
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));

                        if (errorCallback)
                            errorCallback(errorMessage);
                        else if (supressNotification != true)
                            notifications.showError({ message: 'Operation failed' });

                    });


            },

            updateArray: function(array, what, resource, successCallback, errorCallback, supressNotification) {
                $log.info('LimasVMService: update ' + what + ' on backend!');

                var serializedObject = serialize(array)
                $log.debug(JSON.stringify(serializedObject))

                return resource.update(serializedObject, function(result) {

                        if (successCallback)
                            successCallback(result);

                        if (supressNotification != true)
                            notifications.showSuccess({ message: 'Operation successful' });
                    },
                    function(errorMessage) {
                        $log.error('LimasVMService: failed to update ' + what + ' on backend!' + JSON.stringify(errorMessage));

                        if (errorCallback)
                            errorCallback(errorMessage);
                        else if (supressNotification != true)
                            notifications.showError({ message: 'Operation failed' });

                    });


            },



            /**
             * Server Licensing
             */
            isDatabaseInitialzed: function(callback) {

                return limasVM.isDatabaseInitialzed
            },


            /**
             * Upload file to server
             */
            uploadFile: function(url, file, successCallback, errorCallback) {

                var formData = new FormData();
                formData.append("file", file);

                $log.info('LimasVMService: upload file ' + file.name);

                $http.post(url, formData, {
                    transformRequest: angular.identity,
                    headers: { 'Content-Type': undefined }
                }).success(function(data, status) {

                    $log.info('LimasVMService: successfully uploaded file ' + file.name);
                    if (successCallback)
                        successCallback();
                }).error(function(data, status) {
                    $log.info('LimasVMService: failed to upload file ' + file.name);
                    if (errorCallback)
                        errorCallback('Server responded with status ' + status);
                });

            },

            postObject: function(url, data, successCallback, errorCallback) {
                $log.info('LimasVMService: Post Object/Report JSON  ' + JSON.stringify(data));

                $http.post(url, data, {
                    dataType: 'json',
                    headers: {
                        "Content-Type": "application/json",
                        'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                    },
                    responseType: 'arraybuffer'
                }).success(function(data) {
                    //we convert the response into blob and download as excel file. 

                    // IE10+
                    if (navigator.msSaveBlob) {
                        return navigator.msSaveBlob(new Blob([data], {
                            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                        }), "limas-reports.xlsx");
                    }

                    var blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                    var objectUrl = URL.createObjectURL(blob);
                    var anchor = document.createElement("a");
                    anchor.href = objectUrl;
                    anchor.target = '_blank';
                    anchor.download = "limas-reports.xlsx";
                    document.body.appendChild(anchor);
                    anchor.click();
                }).error(function(data, status) {
                    $log.error('LimasVMService: failed to retrieve reports!');
                    if (errorCallback)
                        errorCallback('Server responded with status ' + status);
                });

            },

            postObjectDTO: function(url, data, successCallback, errorCallback) {
                $log.info('LimasVMService: Post Object/DTO  ' + JSON.stringify(data));

                $http.post(url, data, {
                    dataType: 'json',
                    headers: { "Content-Type": "application/json" }
                }).success(function(data, status) {
                    $log.info('LimasVMService: successfully retrieved !' + JSON.stringify(data));
                    if (successCallback)
                        data = deserialize(data);
                    successCallback(data);
                }).error(function(data, status) {
                    $log.error('LimasVMService: failed to retrieve !');
                    if (errorCallback)
                        errorCallback('Server responded with status ' + status);
                });

            },

            downloadFile: function(fileName, data, strMimeType) {
                var D = document;
                var a = D.createElement('a');
                strMimeType = strMimeType || 'application/octet-stream;charset=utf-8';
                var rawFile;

                // IE10+
                if (navigator.msSaveBlob) {
                    return navigator.msSaveBlob(new Blob([data], {
                        type: strMimeType
                    }), fileName);
                }

                //html5 A[download]
                if ('download' in a) {
                    var blob = new Blob([data], {
                        type: strMimeType
                    });
                    rawFile = URL.createObjectURL(blob);
                    a.setAttribute('download', fileName);
                } else {
                    rawFile = 'data:' + strMimeType + ',' + encodeURIComponent(data);
                    a.setAttribute('target', '_blank');
                }

                a.href = rawFile;
                a.setAttribute('style', 'display:none;');
                D.body.appendChild(a);
                setTimeout(function() {
                    if (a.click) {
                        a.click();
                        // Workaround for Safari 5
                    } else if (document.createEvent) {
                        var eventObj = document.createEvent('MouseEvents');
                        eventObj.initEvent('click', true, true);
                        a.dispatchEvent(eventObj);
                    }
                    D.body.removeChild(a);

                }, 100);
            },

            downloadExportFile: function(fileName) {
                var a = document.createElement('a');
                a.href = fileName;
                //a.target = '_self';	
                a.setAttribute('download', 'report.xlsx');
                document.body.appendChild(a);
                a.click();
                // Added code
                document.body.removeChild(a);

            },


            flushCache: function() {
                limasVM = new LimasVM;
            }


        }

    }
]);