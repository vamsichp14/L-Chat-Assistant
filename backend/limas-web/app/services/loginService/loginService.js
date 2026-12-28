angular.module('limasApp').
  
factory('LoginService', ['$rootScope', '$cookies', '$http', '$resource', '$log', '$timeout', '$interval', '$location', 'dialogs', 'Idle', 'SystemUserService', 'LimasVMService', 'UserGroupService', 'GlobalSettingsService',
                         'ProfileService', 'CustomerService','sharedIDService',
    function($rootScope, $cookies, $http, $resource, $log, $timeout, $interval, $location, dialogs, Idle, SystemUserService, LimasVMService, UserGroupService, GlobalSettingsService,
    					ProfileService, CustomerService,sharedIDService) {

	  // init flags:
	  $rootScope.limasState = LIMASStates.UNKNOWN;
	  $rootScope.isLicensingServer = false;
	  $rootScope.fullLicenseServer = false;
	  $rootScope.isRestrictedServer = false;
	  $rootScope.isManipulated = false;
	  $rootScope.isResetPasswordEnable = false;
	  var pollingTask = undefined;
	  var serverDownReported = false;
	  $rootScope.isactionFlag = false;   // add profile & add features button disabled
	  $rootScope.downloadViaConnector = false; 
		
	  // initialize ngIdle:
	  Idle.setIdle($rootScope.CONFIG.USER_TIMEOUT);
	  Idle.setTimeout(0);

		
		// watch for user inactivity:
		$rootScope.$on('IdleStart', function() {
			logout();
			dialogs.error("Your session has expired", "Your LIMAS session has expired and you have been logged out. " +
					"For security reasons, LIMAS sessions automatically end after " + $rootScope.CONFIG.USER_TIMEOUT/60 + " minutes of inactivity.");
			
	      });
		
	
		 
		 getLimasState();

			/**
			 * Automatic re-login after browser-refresh:
			*/
		 function reLogin(successCallback, failureCallback) {
			// try to read out the last user:
			var HashedUsername = $cookies.get('hashUsername')
			var authdata = $cookies.get('authdata');

			// automatically try to log in the last user:
			if (HashedUsername && authdata) {
				$http.defaults.headers.common['Authorization'] = 'Basic ' + authdata;
				
				initSystemForSystemUser(HashedUsername, function() {
					ensureCorrectView();
					if (successCallback)
						successCallback();
					
				}, failureCallback);
				return;
			}

			

			if (failureCallback)
				failureCallback()
		 }
	    	
		 function setCredentials(username, password,hashedUsername, storeInCookie) {
             var hashUsername = hashedUsername;
			 var encoded =  btoa(username + ':' + password);
			 $http.defaults.headers.common.Authorization = 'Basic ' + encoded;
			 
			 if (storeInCookie && storeInCookie == true) {
				 var today = new Date();
				 var expiryDate = new Date(today);
				 //set auto expiry to 3 hours
				 expiryDate.setMinutes(today.getMinutes() + 180);
				 
				 $cookies.put('authdata', encoded, {expires: expiryDate});
				 $cookies.put('hashUsername', hashUsername, {expires: expiryDate});
			 }
		 }
		 
		function clearCredentials() {
			 document.execCommand("ClearAuthenticationCache");
			 $cookies.remove('authdata');
			 $cookies.remove('username');
			 $http.defaults.headers.common.Authorization = 'Basic ';
		}
		
		function hashPassword(password) {
			return sha256(password);
		}

		function hashUsername(username) {
			return sha256(username);
		}
        
		function downloadWebConfigFile(callback) {
			var isLimasIssuingServer = false;

			$http({
			    url: $rootScope.CONFIG.WEB_URL + $rootScope.CONFIG.WEB_CONFIG_FILE_URL,
			    method: "GET",
			    headers: {
			       'Content-type': 'application/json'
			    },
			    responseType: 'arraybuffer'
			}).success(function (data, status, headers, config) {
			    var blob = new Blob([data], {type: "application/json"});

			    // read file content
			     var r = new FileReader();
			      r.onload = function(e) { 
				      var contents = e.target.result;
				      var arrayOfLines = contents.match(/[^\r\n]+/g);
				      
				      arrayOfLines.forEach(function(entry) {
				    	  
				    	  if (entry.indexOf('IS_LICENSING_SERVER=') >= 0)
				    		  isLimasIssuingServer = entry.substring( entry.indexOf('=') + 1 );
				    	  
				      })
				      
				      if (callback)
				    	  callback(isLimasIssuingServer);
				      
			      }
			      r.readAsText(blob);
			    
			}).error(function (data, status, headers, config) {
				if (callback)
			    	  callback(isLimasIssuingServer);
			});
		}
		

		/**
		 * Ensure that a child-group is not listed as root group
		 * This can happend a child group and its parent group are both assigned to 
		 * a super user 
		 */
		function filterUserGroups(userGroups) {

			var result = [];

			var groupIds = userGroups.map(function(g){return g.id});

			// iterate over all groups and check if they have a parent which is in the list of ids:
			userGroups.forEach(function(group){

				var parents = UserGroupService.getPath(group).exclude(function(g){return g.id == group.id});
				if (! parents.some(function(parent){return groupIds.some(function(id){return id == parent.id}) }) )
					result.push(group);

			})

			return result;
		}

		/**
		 * Tries to retrieve a system user with the given username.
		 * If successfull, LIMAS state is set to USER_LOGGED_IN
		 * 
		 * As default, user groups and profiles are read from 
		 * the server as this data is always needed for a user
		 * session
		 */
		function initSystemForSystemUser(hashedUsername, successCallback, failureCallback) {

      	    // manual check:
    		SystemUserService.getSystemUser(hashedUsername, 
    			function(systemUser){
	  				// get initial data from server:
	  				// if a superuser is logged in, we set the list of available user groups and profiles to
	  				// the ones which are assigned to the super user
	  				if (SystemUserService.isSuperuser(systemUser)) {
						var systemUserGroups = filterUserGroups(systemUser.groups);
						
	  					LimasVMService.limasVirtualModel().userGroups = systemUserGroups;
	  					LimasVMService.limasVirtualModel().profiles = systemUser.profiles;
	  					
	  					GlobalSettingsService.setLoggedInUser(systemUser);
	  					$rootScope.limasState = LIMASStates.USER_LOGGED_IN;
	  					
	  					if (systemUserGroups && systemUserGroups.length > 0) {
	  						
	  						// check if the stored active user group is assigned to the system user.
	  						// if not, set the active group to the first one assigned to the system user
	  						var activeGroupId = GlobalSettingsService.getSettings().activeUserGroup;
	  						
	  						var allGroups = systemUserGroups.map(function(group){ return UserGroupService.getUserGroupsInUserGroupTree(group)}).flatten();
	  						
	  						if ( allGroups.some(function(group){return activeGroupId == group.id}) == false) {
	  							GlobalSettingsService.getSettings().activeUserGroup = systemUserGroups[0].id;
	  						}
	  							
	  					}
	  					else
	  						GlobalSettingsService.getSettings().activeUserGroup = null;
	  					
	  					if (successCallback)
	  						successCallback(systemUser);	
	  					
	  				}
	  				else {
	  					
	  					// if an administrator is logged in, we set the list of available user groups and profiles to
		  				// the all defined in the system:
		  				UserGroupService.getUserGroups(function(userGroups) {
		  					ProfileService.getProfiles(function(profiles) {
		  						
		  						GlobalSettingsService.setLoggedInUser(systemUser);
		  						$rootScope.limasState = LIMASStates.USER_LOGGED_IN;
		  						
		  						if (userGroups && userGroups.length > 0)
    		  						GlobalSettingsService.getSettings().activeUserGroup = userGroups[0].id;
    		  					else
    		  						GlobalSettingsService.getSettings().activeUserGroup = null;
		  						
		  						if (successCallback)
		  							successCallback(systemUser);	
		  					})
		  				})
	  				}
	  				
	  				Idle.watch();
//	  				startPing();
	  				
	  			}, 
	  			function(errorCode) {
	  			
	  				if (failureCallback) {
	  					failureCallback('Please check user name and password.');
	  				}
	  				
	  				GlobalSettingsService.setLoggedInUser(undefined);

	  			});
    	  			
      	  
      	 return GlobalSettingsService.getLoggedInUser();			
		} 
		
	    /**
	     * LIMAS can be in one of the following states:
	     * 1) DB_UNCONFIGURED: DB settings not available
	     * 2) SERVER_NOT_LICENSED: Server not licensed (in case of a licensed server)
	     * 3) SERVER_LICENSED: Server is licensed 
	     * 
	     * Additional note:  if we are no issuing server and if a user group is set for 
	     * 					the customer, we are a restricted server
	     * 
	     */
		function getLimasState() {
	    	
	    	if (typeof GlobalSettingsService.getLoggedInUser() == 'undefined') {
	    		
//		    	// first check if a db config file is present on server:
//				$http({
//				    url: $rootScope.CONFIG.DB_SETTINGS_URL + $rootScope.CONFIG.DB_SETTINGS_FILE,
//				    method: "GET",
//				    headers: {
//				       'Content-type': 'application/json'
//				    },
//				    responseType: 'arraybuffer'
//				}).success(function (data, status, headers, config) {

					// db settings found!
					
					// check if we are a "licensing server"
					downloadWebConfigFile(function(status){
						
							// in case of a licensing server, we are done
							if (status == 'true') {
								
								$rootScope.$apply(function() {
									
									$rootScope.isLicensingServer = true;

									// if login fails, set the state to SERVER_LICENSED; else: keep state as set by login
									reLogin(null, function() {$rootScope.limasState = LIMASStates.SERVER_LICENSED;});
								})
							}
							// no licensing server: check if a customer is available in DB:
							else {
								
								$rootScope.isLicensingServer = false;
								
								// set credentials for 'hidden default admin'
								$http.defaults.headers.common.Authorization = 'Basic c2VkZmd3ZWZwb2kzbGRvd2U6ZTZiODM5ZGMxMTZmYTQzYjk0OWQwODMwNWYxMjMyOGIzYjg3MWQzZmY5YzIzYjIyZmRmYzFjYTkyNTNjNDczNQ==';
								CustomerService.getCustomers(function(result) {
									if(!result.isEmpty()){
									if(result[0].isFullLicense){
										$rootScope.fullLicenseServer = true;
									}
									}
									// no customer -> no license available
									if (result.length == 0) {
										$rootScope.limasState = LIMASStates.SERVER_NOT_LICENSED;
									}
									else {
										if(result[0].isManipulated){
											$rootScope.isManipulated = true;
											$rootScope.limasState = LIMASStates.SERVER_NOT_LICENSED;
										}else{
										// if we are no issuing server and if a user group is set for the customer, we are
										// a restricted server
										$rootScope.isRestrictedServer = result[0].isFullLicense === true; 

										// if login fails, set the state to SERVER_LICENSED; else: keep state as set by login
										reLogin(null, function() {$rootScope.limasState = LIMASStates.SERVER_LICENSED;});
										}
									}

								},
								function(errorCode) {
									$rootScope.limasState = LIMASStates.SERVER_NOT_LICENSED;
								})
							}	
					
					})
					
//				})
//				// no db settings found:
//				.error(function (data, status, headers, config) {
//					$rootScope.limasState = LIMASStates.DB_UNCONFIGURED;
//					
//				});		    		
	    		
	    	}
	    	else {
	    		$rootScope.limasState = LIMASStates.USER_LOGGED_IN;
	    	} 
	    		
	    }
		
		
		function logout() {
        	GlobalSettingsService.setLoggedInUser(undefined);
        	clearCredentials();
        	Idle.unwatch();
			//LimasVMService.flushCache();
        	// update limas state
        	getLimasState();
        }
		
		
		function startPing() {
	    	
	    	pollingTask = $interval(function() {
				ping();	    		
	    	}, 5000);
	    	
	    }

		function ping() {
	    		$resource($rootScope.CONFIG.BACKEND_HEALTH_URL, {}).get({}, 
	    		function(result) {
	     		},
	     		// we are only interested in errors:
	    		function(errorMessage) {
	     			$log.error("Server is down");
	     			if (serverDownReported == false) {
	     				serverDownReported = true;
	     				dialogs.error("Server does no respond", 'The server does not respond to a connection request. Please contact your administrator!');
	     			}
		        		
	    		});

		}

	    
	    function stopPing() {
	    	if (angular.isDefined(pollingTask)) {
	            $interval.cancel(pollingTask);
	            pollingTask = undefined;
	        }
	    }

		function isAdminLoggedIn() {
		    	 return typeof GlobalSettingsService.getLoggedInUser() != 'undefined' && SystemUserService.isAdministrator(GlobalSettingsService.getLoggedInUser());
		    }
		    
		function isSuperuserLoggedIn() {
		    	 return typeof GlobalSettingsService.getLoggedInUser() != 'undefined' && SystemUserService.isSuperuser(GlobalSettingsService.getLoggedInUser());
		    }
        
		function ensureCorrectView () {
				var url = $location.url();
				
				$rootScope.isResetPasswordEnable = ( $location.search()!=undefined && $location.search().isResetPasswordEnable =="true") ? true : false ;
				if(!$rootScope.isResetPasswordEnable){
					if (isAdminLoggedIn() && !$rootScope.isRestrictedServer) {
						if (url != '/profiles' && url != '/features' && url != '/systemUsers' && url != '/userGroups' && url != '/serverLicensing' && url != '/migration'  && url != '/updateServer'
							||  (url == '/serverLicensing' && !$rootScope.isLicensingServer))
							$location.path('/profiles');

					}
					else if (isSuperuserLoggedIn()) {
						if (url != '/dashboard' && url != '/reports' && !url.startsWith('/userLicenses') && !url.startsWith('/floatingLicenses') && !url.startsWith('/standardLicenses'))
							$location.path('/dashboard');
					}
				}
				
			}

	    return {
	    	
			ensureCorrectView : function () { return ensureCorrectView() },
		

	    	hashPassword : function(password) {
	    		return hashPassword(password);
	    	},

			hashUsername : function(username) {
	    		return hashUsername(username);
	    	},
	    	

	        login: function(credentials, successCallback, failureCallback) {
	        	
				LimasVMService.flushCache();
	        	var hashedPassword = '';
				var userNameSalt = '';
				var salt = sharedIDService.generateCharString(5,16);
				var userNameSalt = credentials.userName + salt;
                
	        	if (credentials.password && credentials.password.length > 0)
	        		var hashedPassword = hashPassword(credentials.password);
	        	
				if (credentials.userName && credentials.userName.length > 0)
					var userNameSalt = credentials.userName + salt;
					var hashedUsername = hashUsername(userNameSalt);
				  
	        	
	    		setCredentials(credentials.userName, hashedPassword,hashedUsername, true);
	        	
	        	return initSystemForSystemUser(hashedUsername, successCallback, failureCallback);	
	        },
	        
	        
	        logout: function() {
	        	logout();
	        	stopPing();
	        },
	        
	        /**
		     * Pings the server. When the request is not authorized,
		     * log out the current user.
		     */
		    ping: function() {
		    	startPing();
		    	
		    },
		    
		    stopPing: function() {
		    	stopPing();
		    },
		    
		    isAdminLoggedIn: function() {
		    	 return isAdminLoggedIn();
		    },
		    
		    isSuperuserLoggedIn: function() {
		    	 return isSuperuserLoggedIn();
		    },
		    
		    // check status of the db server
		    getLimasState: function() {
		    	getLimasState();
		    },
		    
		    getLoggedInUserName: function() {

		    	if (!GlobalSettingsService.getLoggedInUser())
		    		return '';
		    	else
		    		return GlobalSettingsService.getLoggedInUser().userName;
		    },
		    
		    getLoggedInUser: function() { return GlobalSettingsService.getLoggedInUser(); }
		    
	        
	    };
  }]);
