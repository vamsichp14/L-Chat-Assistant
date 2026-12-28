angular.module('limasApp').
  
	factory('ApplicationSettingsService', ['$log', '$rootScope', '$resource', '$http', 'LimasVMService',
    function($log, $rootScope, $resource, $http, LimasVMService) {
    
		var ApplicationSettingsResource = $resource($rootScope.CONFIG.BACKEND_URL + 'config/', {}, {update: {method: 'PUT'}});
		
		function downloadDbSettings(successCallback, errorCallback) {
			var result = {};

			$http({
			    url: $rootScope.CONFIG.DB_SETTINGS_URL + $rootScope.CONFIG.DB_SETTINGS_FILE,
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
				      
				      var dbSettings = new Database();
				      
				      /**
				       * spring.datasource.continue-on-error=true
				       * spring.datasource.url= jdbc:mysql://localhost:3306/limas_test?useUnicode=yes&characterEncoding=UTF-8
				       * spring.datasource.username=root
				       * spring.datasource.password=
				       * 
				       */
				      
				      
				      arrayOfLines.forEach(function(entry) {
				    	  
				    	
				    	  if (entry.indexOf('spring.datasource.url=') >= 0) {
				    		  
				    		  var substring = entry.substring( entry.indexOf('=') + 1);
				    		 
				    		  // MySql: jdbc:mysql://HOST/DATABASE
				    		  if (substring.startsWith('jdbc:mysql')) {
				    			  dbSettings.type = Databases[0].id;

					    		  var matches = substring.match('^jdbc:mysql://(.*):([0-9]*)/(.*)\\?useUnicode=yes\\&characterEncoding=UTF-8$');
					    		  dbSettings.hostname = matches[1];
					    		  dbSettings.port = parseInt(matches[2]);
					    		  dbSettings.dbName = matches[3];

				    		  }
				    		// Oracle: jdbc:oracle:thin:@myhost:1521:orcl
				    		  else if (substring.startsWith('jdbc:oracle:thin')) {
				    			  dbSettings.type = Databases[1].id;
				    			  
					    		  var matches = substring.match('^jdbc:oracle:thin:@(.*):([0-9]*):(.*)\\?useUnicode=yes\\&characterEncoding=UTF-8$');
					    		  dbSettings.hostname = matches[1];
					    		  dbSettings.port = parseInt(matches[2]);
					    		  dbSettings.dbName = matches[3];
				    			  
				    		  }
				    		  // SQL Server: jdbc:microsoft:sqlserver://HOST:1433;DatabaseName=DATABASE
				    		  else if (substring.startsWith('jdbc:microsoft:sqlserver')) {
				    			  dbSettings.type = Databases[2].id;
				    			  
				    			  var matches = substring.match('^jdbc:microsoft:sqlserver://(.*):([0-9]*);DatabaseName=(.*)\\?useUnicode=yes\\&characterEncoding=UTF-8$');
					    		  dbSettings.hostname = matches[1];
					    		  dbSettings.port = parseInt(matches[2]);
					    		  dbSettings.dbName = matches[3];
				    		  }

				    		  
				    		  
				    	  }
				    	  else if (entry.indexOf('spring.datasource.username=') >= 0)
				    		  dbSettings.loginName = entry.substring( entry.indexOf('=') + 1 );
				    	  else if (entry.indexOf('spring.datasource.password=') >= 0)
				    		  dbSettings.password = entry.substring( entry.indexOf('=') + 1 );
				    	  
				      })
				      
				      if (successCallback)
				    	  successCallback(dbSettings);
				      
			      }
			      r.readAsText(blob);
			    
			}).error(function (data, status, headers, config) {
				errorCallback(data)
			});
			
			
			return result;
		}
		
		function uploadDbSettings(dbSettings, successCallback, errorCallback) {
			// write db settings to server file:
			var content = '';
			content += 'spring.datasource.continue-on-error=true'  + '\n';
			
	  		// MySql: jdbc:mysql://HOST:port/DATABASE
	  		if (dbSettings.type === Databases[0].id) {

	  			content += 'spring.datasource.url=jdbc:mysql://' + dbSettings.hostname + ':'  + dbSettings.port  + '/' + dbSettings.dbName + '\n';
	  			content += 'spring.datasource.username=' + dbSettings.loginName + '\n';
	  			content += 'spring.datasource.password=' + dbSettings.password + '\n';

	  		}
	  		// Oracle: jdbc:oracle:thin:@myhost:1521:orcl
	  		else if (substring.startsWith('jdbc:oracle:thin')) {
	  			  
	  			content += 'spring.datasource.url=jdbc:oracle:thin:@' + dbSettings.hostname + ':'  + dbSettings.port  + ':' + dbSettings.dbName + '\n';
		  		content += 'spring.datasource.username=' + dbSettings.loginName + '\n';
		  		content += 'spring.datasource.password=' + dbSettings.password + '\n';
	  			  
	  		}
	  		// SQL Server: jdbc:microsoft:sqlserver://HOST:1433;DatabaseName=DATABASE
	  		else if (substring.startsWith('jdbc:microsoft:sqlserver')) {

	  			content += 'spring.datasource.url=jdbc:microsoft:sqlserver://' + dbSettings.hostname + ':'  + dbSettings.port  + ';DatabaseName=' + dbSettings.dbName + '\n';
		  		content += 'spring.datasource.username=' + dbSettings.loginName + '\n';
		  		content += 'spring.datasource.password=' + dbSettings.password + '\n';
	  		}
			
			
			
			// Construct a file
			var array = content.split('');
			
			var file = new File(array, $rootScope.CONFIG.DB_SETTINGS_FILE, {
			    lastModified: new Date(0), // optional - default = now
			    type: "overide/mimetype" // optional - default = ''
			});
			
			LimasVMService.uploadFile(CONFIG.DB_SETTINGS_URL, file, successCallback, errorCallback);
		}

		function getApplicationSettings(successCallback, errorCallback) {
		    	
	    		LimasVMService.getObject('Application settings', $rootScope.CONFIG.BACKEND_URL + 'config/', function(result){
	    			LimasVMService.limasVirtualModel().applicationSettings = result;
	    			
	    			if (successCallback)
    					successCallback(LimasVMService.limasVirtualModel().applicationSettings)
	    			
//	    			// dowload db settings as file:
//	    			var dbSettings = downloadDbSettings(function(result) {
//	    				
//	    				LimasVMService.limasVirtualModel().applicationSettings.database = result;
//	    				if (successCallback)
//	    					successCallback(LimasVMService.limasVirtualModel().applicationSettings)
//	    				
//	    			});
	    			
	    		}, errorCallback)
		    }
		
			function generateSymmetricKey(successCallback, errorCallback) {
				const url = $rootScope.CONFIG.BACKEND_URL + 'config/keys/symmetric';
				LimasVMService.getObjectForSymmetricKey('Generate Symmetric key', url, function(result) {
					if (successCallback) {
						successCallback(result);
					}
				}, errorCallback);
			}

			
		
	    return {
	    	createKeyPair:
		    	function() {
		    		return new KeyPair('', '', '', true);
		    },
		    
		    updateApplicationSettings: function(newApplicationSettings, successCallback, errorCallback) {
				LimasVMService.updateObject(newApplicationSettings, newApplicationSettings, 'application settings', ApplicationSettingsResource, function(result) {
					//uploadDbSettings(LimasVMService.limasVirtualModel().applicationSettings.database, successCallback, errorCallback);
				}, errorCallback);
		    },

			generateSymmtericKey: function(successCallback, errorCallback) {
				generateSymmetricKey(successCallback, errorCallback)
		    },
		    
	    	getApplicationSettings: function(successCallback, errorCallback) {
	    		getApplicationSettings(successCallback, errorCallback)
		    },
		    
		    downloadDbSettings: function(successCallback, errorCallback) {
//		    	downloadDbSettings(successCallback, errorCallback)
		    },
		    getConnectorSyncEnableStatus: function (successCallBack, errorCallback) {
				LimasVMService.getObject("Conector sync flag", $rootScope.CONFIG.BACKEND_URL + 'connector/status/', function(result){
					if(successCallBack)
						successCallBack(result);
				}, errorCallback)
			},
		    uploadDbSettings: function(dbSettings, callback) {
//		    	uploadDbSettings(dbSettings, successCallback, errorCallback)
		    },

			mailServerSettingsOK: function(callback) {
				getApplicationSettings(function(result) {
					if (!callback) return;

					var emailConfig = result.emailConfig;
					if (!emailConfig) {
						callback(false);
						return;
					}

					var status = emailConfig.smtpServer != null && emailConfig.smtpServer != "" && 
								 emailConfig.smtpServerPort > 0 
								 emailConfig.smtpAccountName  && emailConfig.smtpAccountName != "" && 
								 emailConfig.smtpAccountPassword != null  && emailConfig.smtpAccountPassword != "" && 
								 emailConfig.senderAdress != null && emailConfig.senderAdress != "";

					callback(status)

				}
				, 
				function() {
					if (callback)
						callback(false);
				})
			}
	    };
	  }]);
