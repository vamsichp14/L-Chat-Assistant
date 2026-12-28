angular.module('limasApp').
  
factory('ReportsService', ['$http','$log', '$rootScope', '$resource', 'LimasVMService', 'UserGroupService', 'LoginService', 'SystemUserService',
    function($http, $log, $rootScope, $resource, LimasVMService, UserGroupService, LoginService,SystemUserService) {
	
	return {

		getTimeStamp: function(sqltimestamp){
			 var date = new Date(sqltimestamp);
		      var year = date.getFullYear();
		      var month = ("0"+(date.getMonth()+1)).substr(-2);
		      var day = ("0"+date.getDate()).substr(-2);
		      var hour = ("0"+date.getHours()).substr(-2);
		      var minutes = ("0"+date.getMinutes()).substr(-2);
		      var seconds = ("0"+date.getSeconds()).substr(-2);

		      return year+"-"+month+"-"+day+" "+hour+":"+minutes+":"+seconds;	
		},
		
        /**
         * Retrieve filtered Floating License Configs - 	     
         */
        getFloatingLicenseConfigsPaginated: function(page, size,reportFloatingLicenseConfigDTO,successCallback,errorCallback){			
    		//JSON Object
   		 var data = 
                  {
   				"group": reportFloatingLicenseConfigDTO.group,
   				"productProfile":reportFloatingLicenseConfigDTO.productProfile,
   			  	"profileRole":reportFloatingLicenseConfigDTO.profileRole,
   			  	"feature":reportFloatingLicenseConfigDTO.feature,
   			  	"featureVersion":reportFloatingLicenseConfigDTO.featureVersion,
   			  	"systemUser":reportFloatingLicenseConfigDTO.systemUser,				  	
   			  	"createdDate":reportFloatingLicenseConfigDTO.createdDate,
   			  	"modifiedDate": reportFloatingLicenseConfigDTO.modifiedDate,
   			 	"expirationDate": reportFloatingLicenseConfigDTO.expirationDate,
   			 	"maintenanceDate": reportFloatingLicenseConfigDTO.maintenanceDate,
   			    "availableForCheckout": reportFloatingLicenseConfigDTO.availableForCheckout			
   			  };
   		 
   		   var url = $rootScope.CONFIG.BACKEND_URL  + 'report/filteredconfigs'+ '?page=' + page + '&size=' + size;
   		   LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
   		   		//successCallback and errorCallback is implemented in postObjectDTO
               },	
               
           /**
            * Retrieve all Deleted Floating License Configs -	     
            */
           getAllFloatingLicenseConfigsDeletedPaginated: function(page, size, successCallback, errorCallback) {
        	   var resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/alldeleted' + '?page=' + page + '&size=' + size);
        	   LimasVMService.getObjectsWithContent('Deleted floating license configs ' , resource, '', function(result) {
        		   if (successCallback){
        			   successCallback(result);
        		   }
        	   }, errorCallback)
           },


    	/**
	     * Retrieve all Floating License Configs - 
	     */	
    	getAllFloatingLicenseConfigsPaginated: function(page, size, successCallback, errorCallback) {
        	var resource = undefined;
       		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/all' + '?page=' + page + '&size=' + size);
       		LimasVMService.getObjectsWithContent('floating license configs ' , resource, '', function(result) {
				if (successCallback){
					successCallback(result);
				}
			}, errorCallback)
    	},
  	 
    	/**
         * Retrieve filtered deleted configs- 	     
         */
    	getDeletedConfigsPaginated: function(page, size,reportDeletedConfigDTO,successCallback,errorCallback){			
    		//JSON Object
   		 var data = 
                  {
   			 	"createdBy": reportDeletedConfigDTO.createdBy,
   			 	"deletedBy": reportDeletedConfigDTO.deletedBy,
   				"expirationDate": reportDeletedConfigDTO.expirationDate,
   			 	"groupName": reportDeletedConfigDTO.groupName   			 	
   			  };
   		 
   		   var url = $rootScope.CONFIG.BACKEND_URL  + 'report/deletedconfigs'+ '?page=' + page + '&size=' + size;
   		   LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
   		   		//successCallback and errorCallback is implemented in postObjectDTO
               },	
    	

    	/**
    	 *  Export
    	 */
           callExportFloatingConfigs:function(reportFloatingLicenseConfigDTO,successCallback,errorCallback){	
			 var data = 
             {
				"group": reportFloatingLicenseConfigDTO.group,
				"productProfile":reportFloatingLicenseConfigDTO.productProfile,
			  	"profileRole":reportFloatingLicenseConfigDTO.profileRole,
			  	"feature":reportFloatingLicenseConfigDTO.feature,
			  	"featureVersion":reportFloatingLicenseConfigDTO.featureVersion,
			  	"systemUser":reportFloatingLicenseConfigDTO.systemUser,				  	
			  	"createdDate":reportFloatingLicenseConfigDTO.createdDate,
			  	"modifiedDate": reportFloatingLicenseConfigDTO.modifiedDate,
			 	"expirationDate": reportFloatingLicenseConfigDTO.expirationDate,
			 	"maintenanceDate": reportFloatingLicenseConfigDTO.maintenanceDate,
			    "availableForCheckout": reportFloatingLicenseConfigDTO.availableForCheckout			
			  };
			var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/floatingLicenseConfigs';
			LimasVMService.postObject(url,data, successCallback, errorCallback);	
		},
		
		callExportDeletedConfigs:function(reportDeletedConfigDTO,successCallback,errorCallback){	
			 var data = 
            {
				"createdBy" : reportDeletedConfigDTO.createdBy,
		   		"deletedBy" : reportDeletedConfigDTO.deletedBy,
		   		"expirationDate" : reportDeletedConfigDTO.expirationDate,
   			    "groupName" : reportDeletedConfigDTO.groupName	
			  };
			var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/deletedconfigs';
			LimasVMService.postObject(url,data, successCallback, errorCallback);	
		},
    	
        /**
         * Retrieve filtered Standard Licenses- 	     
         */
    	getStandardLicensesPaginated: function(page, size,reportStandardLicenseDTO,successCallback,errorCallback){			
    		//JSON Object
   		 var data = 
                  {
   				"group": reportStandardLicenseDTO.group,
   				"productProfile":reportStandardLicenseDTO.productProfile,
   			  	"profileRole":reportStandardLicenseDTO.profileRole,
   			  	"feature":reportStandardLicenseDTO.feature,
   			  	"featureVersion":reportStandardLicenseDTO.featureVersion,
   			  	"systemUser":reportStandardLicenseDTO.systemUser,				  	
   			  	"createdDate":reportStandardLicenseDTO.createdDate,
   			  	"modifiedDate": reportStandardLicenseDTO.modifiedDate,
   			 	"expirationDate": reportStandardLicenseDTO.expirationDate,
   			 	"maintenanceDate": reportStandardLicenseDTO.maintenanceDate,
   			 	"email": reportStandardLicenseDTO.email,
   			 	"hardwareId": reportStandardLicenseDTO.hardwareId
   			 	
   			  };
   		 
   		   var url = $rootScope.CONFIG.BACKEND_URL  + 'report/standardlicenses'+ '?page=' + page + '&size=' + size;
   		   LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
   		   		//successCallback and errorCallback is implemented in postObjectDTO
               },	
               
           /**
            * Retrieve all Deleted Standard Licenses	     
            */
           getAllStandardLicensesDeletedPaginated: function(page, size, successCallback, errorCallback) {
        	   var resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/allstandarddeleted' + '?page=' + page + '&size=' + size);
        	   LimasVMService.getObjectsWithContent('Deleted Standard Licenses ' , resource, '', function(result) {
        		   if (successCallback){
        			   successCallback(result);
        		   }
        	   }, errorCallback)
           },


    	/**
	     * Retrieve all Standard Licenses - 
	     */	
           getAllStandardLicensesPaginated: function(page, size, successCallback, errorCallback) {
        	var resource = undefined;
       		resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/allstandardlicenses' + '?page=' + page + '&size=' + size);
       		LimasVMService.getObjectsWithContent('Standard Licenses ' , resource, '', function(result) {
				if (successCallback){
					successCallback(result);
				}
			}, errorCallback)
    	},
    	
    	/**
         * Retrieve filtered deleted Standard Licenses- 	     
         */
    	getDeletedLicensesPaginated: function(page, size,reportDeletedLicenseDTO,successCallback,errorCallback){			
    		//JSON Object
   		 var data = 
                  {
   				"expirationDate": reportDeletedLicenseDTO.expirationDate,
   			 	"deletionDate": reportDeletedLicenseDTO.deletionDate,
   			 	"email": reportDeletedLicenseDTO.email,
   			 	"hardwareId": reportDeletedLicenseDTO.hardwareId
   			 	
   			  };
   		 
   		   var url = $rootScope.CONFIG.BACKEND_URL  + 'report/deletedlicenses'+ '?page=' + page + '&size=' + size;
   		   LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
   		   		//successCallback and errorCallback is implemented in postObjectDTO
               },	
    	
    	/**
    	 *  Export
    	 */
           callExportAllStandardLicense:function(reportStandardLicenseDTO,successCallback,errorCallback){	
    		var data = 
            {
				"group": reportStandardLicenseDTO.group,
				"productProfile":reportStandardLicenseDTO.productProfile,
			  	"profileRole":reportStandardLicenseDTO.profileRole,
			  	"feature":reportStandardLicenseDTO.feature,
			  	"featureVersion":reportStandardLicenseDTO.featureVersion,
			  	"systemUser":reportStandardLicenseDTO.systemUser,				  	
			  	"createdDate":reportStandardLicenseDTO.createdDate,
			  	"modifiedDate": reportStandardLicenseDTO.modifiedDate,
			 	"expirationDate": reportStandardLicenseDTO.expirationDate,
			 	"maintenanceDate": reportStandardLicenseDTO.maintenanceDate,
			 	"email": reportStandardLicenseDTO.email,
			 	"hardwareId": reportStandardLicenseDTO.hardwareId
			 	
			  };
			var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/standardlicenses';
			LimasVMService.postObject(url,data, successCallback, errorCallback);	
		},
		
		callExportAllDeletedLicense:function(reportDeletedLicenseDTO,successCallback,errorCallback){	
	    		var data = 
	            {
					"expirationDate": reportDeletedLicenseDTO.expirationDate,
				 	"deletionDate": reportDeletedLicenseDTO.deletionDate,
				 	"email": reportDeletedLicenseDTO.email,
				 	"hardwareId": reportDeletedLicenseDTO.hardwareId
				 	
				  };
				var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/deletedlicenses';
				LimasVMService.postObject(url,data, successCallback, errorCallback);	
			},
		
		
	

		/**
		 * Retrieve filtered Floating Licenses	     
		 */
		getFloatingLicensesPaginated: function(page, size,reportFloatingLicenseDTO,successCallback,errorCallback) {			
			//JSON Object
			var data = 
			{
					"productProfile":reportFloatingLicenseDTO.productProfile,
					"profileRole":reportFloatingLicenseDTO.profileRole,
					"feature":reportFloatingLicenseDTO.feature,
					"featureVersion":reportFloatingLicenseDTO.featureVersion, 	
					"expirationDate": reportFloatingLicenseDTO.expirationDate,
					"createdDate":reportFloatingLicenseDTO.createdDate,
					"email": reportFloatingLicenseDTO.email,
					"hardwareId": reportFloatingLicenseDTO.hardwareId			 	
			};
	
			var url = $rootScope.CONFIG.BACKEND_URL  + 'report/floatinglicenses'+ '?page=' + page + '&size=' + size;
			LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
			//successCallback and errorCallback is implemented in postObjectDTO
		},
	
		/**
		 * Retrieve all Deleted Floating Licenses	     
		 */
		getAllFloatingLicensesDeletedPaginated: function(page, size, successCallback, errorCallback) {
			var resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/allfloatingdeleted' + '?page=' + page + '&size=' + size);
			LimasVMService.getObjectsWithContent('Deleted Floating Licenses ' , resource, '', function(result) {
				if (successCallback){
					successCallback(result);
				}
			}, errorCallback)
		},
		
    	/**
         * Retrieve filtered deleted floating Licenses- 	     
         */
		getDeletedFilteredFloatingLicensesPaginated: function(page, size,reportDeletedFloatingLicenseDTO,successCallback,errorCallback){			
    		//JSON Object
   		 var data = 
                  {
   				"expirationDate": reportDeletedFloatingLicenseDTO.expirationDate,
   			 	"deletionDate": reportDeletedFloatingLicenseDTO.deletionDate,
   			 	"email": reportDeletedFloatingLicenseDTO.email,
   			 	"hardwareId": reportDeletedFloatingLicenseDTO.hardwareId
   			 	
   			  };
   		 
   		   var url = $rootScope.CONFIG.BACKEND_URL  + 'report/deletedfloating'+ '?page=' + page + '&size=' + size;
   		   LimasVMService.postObjectDTO(url,data, successCallback, errorCallback);
   		   		//successCallback and errorCallback is implemented in postObjectDTO
               },	
    	

	
		/**
		 * Retrieve all Floating Licenses - 
		 */	
		getAllFloatingLicensesPaginated: function(page, size, successCallback, errorCallback) {
			var resource = undefined;
			resource = $resource($rootScope.CONFIG.BACKEND_URL + 'report/allfloatinglicenses' + '?page=' + page + '&size=' + size);
			LimasVMService.getObjectsWithContent('Floating Licenses ' , resource, '', function(result) {
				if (successCallback){
					successCallback(result);
				}
			}, errorCallback)
		},
		/**
		 *  Export Floating licenses
		 */
		callExportFloatingLicense: function(reportsFloatingLicenseDTO,successCallback,errorCallback){
			var data = 
			{
					"productProfile":reportsFloatingLicenseDTO.productProfile,
					"profileRole":reportsFloatingLicenseDTO.profileRole,
					"feature":reportsFloatingLicenseDTO.feature,
					"featureVersion":reportsFloatingLicenseDTO.featureVersion, 	
					"expirationDate": reportsFloatingLicenseDTO.expirationDate,
					"createdDate":reportsFloatingLicenseDTO.createdDate,
					"email": reportsFloatingLicenseDTO.email,
					"hardwareId": reportsFloatingLicenseDTO.hardwareId			 	
			};
			var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/floatinglicenses';
			LimasVMService.postObject(url, data, successCallback, errorCallback);	
		},
		
		callExportDeletedFloatingLicense: function(reportDeletedFloatingDTO,successCallback,errorCallback){
			var data = 
			{
					"expirationDate": reportDeletedFloatingDTO.expirationDate,
					"deletionDate":reportDeletedFloatingDTO.deletionDate,
					"email": reportDeletedFloatingDTO.email,
					"hardwareId": reportDeletedFloatingDTO.hardwareId			 	
			};
			var url = $rootScope.CONFIG.BACKEND_URL + 'report/excel/export/deletedfloatinglicenses';
			LimasVMService.postObject(url, data, successCallback, errorCallback);	
		}
	};
		
}]);




