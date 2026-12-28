/**
 * report controller
 */
angular.module('reports').

config(['$routeProvider', function($routeProvider) {
	$routeProvider.when('/reportsFloatingLicenseConfigs', {
		templateUrl: 'modules/reports/reportsFloatingLicenseConfigs.html',
		controller: 'reportsFloatingLicenseConfigsCtrl'
	});
}]).	

controller('reportsFloatingLicenseConfigsCtrl', ['$scope', '$rootScope', '$http','$location', 'LimasVMService','ProfileService', 'UserService', 'UserGroupService', 'LoginService', 'SystemUserService','ReportsService','ProfileService','ApplicationSettingsService',
	function ($scope, $rootScope, $http, $location, LimasVMService, ProfileService, UserService,  UserGroupService, LoginService, SystemUserService, ReportsService, ProfileService, ApplicationSettingsService) {

	$scope.dateToUtcDateTimeString = function(date) {
	   	 if (date)
	   		 return dateToUtcDateTimeString(date)
	   	 else
	   		 return ''
	    }
	
	$scope.messageDisplay = false;

	$scope.resetConfigs = function(){
		initSelections();	
		$scope.selectedProfileIds = [];
		fillProfileRoles();
		fillFeature();
		fillVersions();
		fillSystemUsers();
		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];	
		$scope.filteredDeletedLicenseConfigurations = [];
		$scope.getDefault(); 
		$scope.selectconfigs=1;
	}
	
	//maintenance and expiration date are set as default
	function initSelections(){
		//empty all selected dropdown selections
		$scope.selectedVersionIds = [];
		$scope.selectedFeatureIds = [];
		$scope.selectedProfileRoleIds = [];
		$scope.selectedProfileIds = [];
		$scope.selectedGroupIds = [];
		$scope.selectedSystemUserIds = [];
		$scope.sendFeatureIds = [];
		$scope.sendProfileRoleIds = [];
		$scope.sendVersionIds = [];	
		$scope.sendGroupIds = [];
		$scope.sendProfileIds=[];
		$scope.sendSystemUserIds = [];
		$scope.createdDate = null; 
		$scope.modifiedDate = null;
		$scope.maintenanceDate = Date.today().add(60).days();  
		$scope.expirationDate= Date.today().add(90).days();
		$scope.availForCheckout = false;
		$scope.createdBy = null;
		$scope.deletedBy = null;
		$scope.groupName = null;

	}
	
	$scope.resetDeletedConfigs = function(){
		initSelections();	
		$scope.selectedProfileIds = [];
		fillProfileRoles();
		fillFeature();
		fillVersions();
		fillSystemUsers();
		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];	
		$scope.filteredDeletedLicenseConfigurations = [];
		$scope.getDeleted(); 
		$scope.selectconfigs=2;
	}

	//group dropdown set up
	$scope.selectedGroupIds = [];
	$scope.sendGroupIds = [];
	$scope.groupIds = [];
	$scope.groupIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'

	};	

	initSelections();

	//function used to fill the group dropdown menu.
	fillGroups();

	function fillGroups(){
		UserGroupService.getUserGroups().forEach(function (parent) {
			$scope.groupIds.push(parent); 	
			getNestedChildren(parent);   		 
		});   	

	}

	function getNestedChildren(parent) {
		parent.children.forEach(function (child) {
			$scope.groupIds.push(child);	
			getNestedChildren(child);
		});
	}

	//product profile dropdown set up
	$scope.selectedProfileIds = [];
	$scope.sendProfileIds = [];
	$scope.profileIds = [];
	$scope.profileIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'
	};	

	//function used to fill the profile dropdown menu.
	fillProfiles();

	function fillProfiles(){
		$scope.profileIds = ProfileService.getProfiles();
	}

	//to fill profile roles, feature and feature version runtime
	$scope.myEventListeners = {
			onItemSelect: onItemSelect,
			onItemDeselect: onItemDeselect,
			onDeselectAll: onDeselectAll
	};

	// MultiSelect Drop down select - Event after Profile is selected
	function onItemSelect() {
		fillProfileRoles();
		fillFeature();
		fillVersions();
	}

	function onItemDeselect() {
		fillProfileRoles();
		fillFeature();
		fillVersions();
	}

	//drop down has uncheck all option
	function onDeselectAll() {	  
		if($scope.selectedProfileIds.length > 0){
			$scope.selectedProfileIds = [];
			fillProfileRoles();
			fillFeature();
			fillVersions();
			$scope.selectedFeatureIds = [];
			$scope.sendFeatureIds = [];
			$scope.selectedProfileRoleIds = [];
			$scope.sendProfileRoleIds = [];
			$scope.selectedVersionIds = [];
			$scope.sendVersionIds = [];

		}
	}			

	//drop down has uncheck all option for feature
	function onDeselectAllFeature() {	  
		if($scope.selectedFeatureIds.length > 0){
			$scope.selectedFeatureIds = [];
			fillProfileRoles();
			fillFeature();
			fillVersions();
			$scope.selectedVersionIds = [];
			$scope.sendVersionIds = [];

		}
	}				

	//eventlistener for feature dropdown
	$scope.myFeatureListeners={
			onItemSelect: fillFeatureFeatureVersion,
			onItemDeselect: fillFeatureFeatureVersion,
			onDeselectAll: onDeselectAllFeature
	}

	// show featureversion when feature is selected 
	function fillFeatureFeatureVersion(){
		var fvArray = [];
		$scope.versionIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {
						$scope.selectedFeatureIds.forEach(function (feature){
							if(child.id == feature.id){
								child.featureVersion.forEach(function (nestedChild){
									fvArray.push({
										"id": nestedChild.id,"name": nestedChild.featureVersion + "-" + child.name 			    
									});
								});					 
							}
						});					 

					});						 
				}
			});
		});


		$scope.versionIds = removeDuplicates(fvArray,'id');
	}

	//product profilerole dropdown set up
	$scope.selectedProfileRoleIds = [];
	$scope.sendProfileRoleIds = [];
	$scope.profileRoleIds = [];
	$scope.profileRoleIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'
	};	

	//function used to fill the profilerole dropdown menu.		
	function fillProfileRoles() {	
		var prArray = [];
		$scope.profileRoleIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.profileRoles.forEach(function (child) {					   
						//prArray.push(child);
						prArray.push({
							"id": child.id,"name": child.name + "-" + parentprofile.name,"productProfileId": child.productProfileId 			    
						});
					});						 
				}
			});
		});		

		$scope.profileRoleIds = removeDuplicates(prArray,'id');

	}

	//feature dropdown set up
	$scope.selectedFeatureIds = [];
	$scope.sendFeatureIds = [];
	$scope.featureIds = [];
	$scope.featureIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'
	};

	//function used to fill the feature dropdown menu.

	//function used to fill the feature dropdown menu.
	function fillFeature(){			
		var fArray = [];
		$scope.featureIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {						   
						fArray.push(child);						 
					});						 
				}
			});
		});

	  	 
		$scope.featureIds = removeDuplicates(fArray,'id');     	
	} 



	//feature version dropdown set up
	$scope.selectedVersionIds = [];
	$scope.sendVersionIds = [];
	$scope.versionIds = [];
	$scope.versionIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'
	};

	function fillVersions(){
		var fvArray = [];
		$scope.versionIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {
						child.featureVersion.forEach(function (nestedChild){
							fvArray.push({
								"id": nestedChild.id,"name": nestedChild.featureVersion + "-" + child.name    			    
							});
						});
					});						 
				}
			});
		});

		$scope.versionIds = removeDuplicates(fvArray,'id');
	}

	//avoid duplicate ids	
	function removeDuplicates(originalArray, prop) {
	     var newArray = [];
	     var lookupObject  = {};

	     for(var i in originalArray) {
	        lookupObject[originalArray[i][prop]] = originalArray[i];
	     }

	     for(i in lookupObject) {
	         newArray.push(lookupObject[i]);
	     }
	      return newArray;
	 }
	

	//systemUser dropdown set up
	$scope.selectedSystemUserIds = [];
	$scope.sendSystemUserIds = [];  
	$scope.systemUserIds = [];
	$scope.systemUserIdSettings = {
			displayProp: 'name', 
			idProp: 'id',
			enableSearch: true,
			smartButtonMaxItems: 1,
			smartButtonTextConverter: function(itemText, originalItem) {			        
				return itemText;
			},  
			buttonClasses: 'btn btn-info',
			scrollable: true,
			scrollableHeight: '200px'
	};

	$scope.systemUserAuthorized = false;

	ApplicationSettingsService.getApplicationSettings(function(settings) {

		if(settings.reportsConfig.systemUserAuthorized) {
			$scope.systemUserAuthorized = true;
		}
		else {
			$scope.systemUserAuthorized = false;
		}  
	});

	fillSystemUsers();
	//function used to fill the systemUser dropdown menu.		
	function fillSystemUsers() {
		var su = [];
		SystemUserService.getSuperUsers(function(superusers){
			superusers.forEach(function(sUsers){ 
				su.push({"id":sUsers.id,"name":sUsers.firstName +" "+ sUsers.lastName})
			});
			$scope.systemUserIds = su;
		});
	}


	$scope.applyFloatingLicenseConfigFilters = function(){
		$scope.pagination.currentFilteredFloatingLicensesConfig = 0;	
		$scope.getSelected();
	}

	//respective report parameter search - filtered search
	//the dropdown menu selection send only id, the object is lost
	//to retrieve the object we need to go through the array which was filled to show data in respective dropdown menus.
	$scope.getSelected = function(){
		$scope.sendGroupIds = [];
		$scope.sendProfileIds=[];
		$scope.sendProfileRoleIds=[];
		$scope.sendFeatureIds=[];
		$scope.sendVersionIds=[];
		$scope.sendSystemUserIds = [];

		$scope.selectedGroupIds.forEach(function(group){ 
			$scope.groupIds.forEach(function(gObject){
				if(gObject.id == group.id){
					$scope.sendGroupIds.push({
						"id": gObject.id,
						"name": gObject.name,
						"comment": gObject.comment,
						"parentId": gObject.parentId
					});
				}
			});   			
		});

		$scope.selectedProfileIds.forEach(function(profile){
			$scope.profileIds.forEach(function(pObject){
				if(pObject.id == profile.id){
					$scope.sendProfileIds.push({
						"id": pObject.id,
						"name": pObject.name
					});   					
				}
			});
		}); 

		$scope.selectedProfileRoleIds.forEach(function(profilerole){
			$scope.profileRoleIds.forEach(function(prObject){
				if(prObject.id == profilerole.id){
					var n = prObject.name.indexOf("-");
					var result = prObject.name.substring(0,n);
					$scope.sendProfileRoleIds.push({
						"id": prObject.id,
						"name": result,
						"productProfileId": prObject.productProfileId
					});   					
				}
			});
		}); 

		$scope.selectedFeatureIds.forEach(function(feature){   	
			$scope.featureIds.forEach(function(fObject){
				if(fObject.id == feature.id){   					
					$scope.sendFeatureIds.push({
						"id": fObject.id,
						"name": fObject.name,
						"versionTime": fObject.versionTime,
						"stringId": fObject.stringId,
						"parent": fObject.parent
					});
				}
			});

		});

		$scope.selectedVersionIds.forEach(function(featureversion){ 
			$scope.versionIds.forEach(function(fvObject){   			
				if(fvObject.id == featureversion.id){
					var n = fvObject.name.indexOf("-");
					var result = fvObject.name.substring(0,n);
					$scope.sendVersionIds.push({
						"id": fvObject.id,   
						"featureVersion": result 						
					});   					
				}
			});
		});

		$scope.selectedSystemUserIds.forEach(function(systemUser){ 
			$scope.systemUserIds.forEach(function(suObject){   			
				if(suObject.id == systemUser.id){
					$scope.sendSystemUserIds.push({
						"id": suObject.id   						
					});   					
				}
			});
		});
		// handle date values - empty allowed
		var expirationDate;
		if($scope.expirationDate === undefined || $scope.expirationDate === null ){
			expirationDate = null;
		}else{
			expirationDate = $scope.expirationDate;
		}

		var maintenanceDate;
		if($scope.maintenanceDate === undefined || $scope.maintenanceDate === null){
			maintenanceDate = null;
		}else{
			maintenanceDate = $scope.maintenanceDate; 
		}

		var createdDate;
		if($scope.createdDate === undefined || $scope.createdDate === null){
			createdDate = null;
		}else{
			createdDate = $scope.createdDate;
		}

		var modifiedDate;
		if($scope.modifiedDate === undefined || $scope.modifiedDate === null){
			modifiedDate = null;
		}else{
			modifiedDate = $scope.modifiedDate; 
		}


		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];
		$scope.filteredDeletedLicenseConfigurations = [];
		
		//send the parameters through DTO - filtered FLC
		$scope.filteredfloatingLicenseConfigurations =  
			ReportsService.getFloatingLicenseConfigsPaginated( 
					$scope.pagination.currentFilteredFloatingLicensesConfig,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportFloatingLicenseConfigDTO(
							$scope.sendGroupIds,
							$scope.sendProfileIds,
							$scope.sendProfileRoleIds,
							$scope.sendFeatureIds,
							$scope.sendVersionIds,
							$scope.sendSystemUserIds,
							createdDate,
							modifiedDate,
							expirationDate,
							maintenanceDate,
							$scope.availForCheckout),
							function(configs){
						displayMessage(configs);
						$scope.filteredfloatingLicenseConfigurations = [];
						$scope.totalFilteredFloatingLicenseConfig = configs.totalElements;
						floatingLicenseConfigs = configs.content;
						floatingLicenseConfigs.forEach(function(config){			 
							this.add(createUiReportFloatingLicenseConfig(config));
						}, $scope.filteredfloatingLicenseConfigurations)

					});     


	} 

	//called form reports.html
	$scope.filterfloatingLicenseConfigsPageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredFloatingLicensesConfig = newPage;    		
		$scope.getSelected();
	};

	//Paging parameters
	$scope.searchFloatingLicenseConfig = '';
	$scope.totalFloatingLicenseConfig = 0;
	$scope.totalDeletedFloatingLicenseConfig = 0;
	$scope.totalFilteredFloatingLicenseConfig = 0;
	$scope.totalFilteredDeletedConfig = 0;

	$scope.pagination = {
			currentFloatingLicensesConfig:0,
			currentFilteredFloatingLicensesConfig:0,
			currentDeletedFloatingLicensesConfig:0,
			currentFilteredDeletedConfig:0
	};

	//to get all floating license configs
	$scope.getDefault = function(){	
		initSelections();    	
		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];
		$scope.filteredDeletedLicenseConfigurations = [];
		
		$scope.floatingLicenseConfigurations =  
			ReportsService.getAllFloatingLicenseConfigsPaginated(
					$scope.pagination.currentFloatingLicensesConfig,
					$scope.itemsPerRequestsPage = 10,
					function(configs){   
						displayMessage(configs);
						$scope.floatingLicenseConfigurations = [];
						$scope.totalFloatingLicenseConfig = configs.totalElements;
						floatingLicenseConfigs = configs.content;
						floatingLicenseConfigs.forEach(function(config){			 
							this.add(createUiReportFloatingLicenseConfig(config));
						}, $scope.floatingLicenseConfigurations)

					});

	}

	//called form reports.html
	$scope.floatingLicenseConfigsPageChanged = function(newPage) {
		$scope.pagination.currentFloatingLicensesConfig = newPage;
		$scope.getDefault();     
	};

	//get deleted configs
	$scope.getDeleted = function(){    	 
		initSelections();			 
		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];
		$scope.filteredDeletedLicenseConfigurations = [];
		
		$scope.deletedfloatingLicenseConfigurations =  
			ReportsService.getAllFloatingLicenseConfigsDeletedPaginated(
					$scope.pagination.currentDeletedFloatingLicensesConfig,
					$scope.itemsPerRequestsPageDeleted = 10,
					function(configs){  
						displayMessage(configs);
						$scope.deletedfloatingLicenseConfigurations = [];
						$scope.totalDeletedFloatingLicenseConfig = configs.totalElements;
						floatingLicenseConfigs = configs.content;
						floatingLicenseConfigs.forEach(function(config){			 
							this.add(createUiDeletedReportFloatingLicenseConfig(config));
						}, $scope.deletedfloatingLicenseConfigurations)		
					});         
	}

	$scope.deletefloatingLicenseConfigsPageChanged = function(newPage) {
		$scope.pagination.currentDeletedFloatingLicensesConfig = newPage;    		
		$scope.getDeleted();
	};

	$scope.applyDeletedConfigFilters = function(){
		$scope.pagination.currentFilteredDeletedConfig = 0;	
		$scope.getFilteredDeletedConfigs();
	}

	
	$scope.getFilteredDeletedConfigs = function(){
		
		// handle date values - empty allowed
		var expirationDate;
		if($scope.expirationDate === undefined || $scope.expirationDate === null ){
			expirationDate = null;
		}else{
			expirationDate = $scope.expirationDate;
		}

		var createdBy;
		if($scope.createdBy === undefined || $scope.createdBy === null){
			createdBy = null;
		}else{
			createdBy = $scope.createdBy; 
		}

		var deletedBy;
		if($scope.deletedBy === undefined || $scope.deletedBy === null){
			deletedBy = null;
		}else{
			deletedBy = $scope.deletedBy;
		}

		var groupName;
		if($scope.groupName === undefined || $scope.groupName === null){
			groupName = null;
		}else{
			groupName = $scope.groupName; 
		}


		$scope.floatingLicenseConfigurations =  [];
		$scope.deletedfloatingLicenseConfigurations = [];
		$scope.filteredfloatingLicenseConfigurations = [];
		$scope.filteredDeletedLicenseConfigurations = [];
		
		//send the parameters through DTO - filtered FLC
		$scope.filteredDeletedLicenseConfigurations =  
			ReportsService.getDeletedConfigsPaginated( 
					$scope.pagination.currentFilteredDeletedConfig,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportDeletedConfigDTO(
							createdBy,
							deletedBy,
							expirationDate,
							groupName ),
							function(configs){
						displayMessage(configs);
						$scope.filteredDeletedLicenseConfigurations = [];
						$scope.totalFilteredDeletedConfig = configs.totalElements;
						floatingLicenseConfigs = configs.content;
						floatingLicenseConfigs.forEach(function(config){			 
							this.add(createUiDeletedReportFloatingLicenseConfig(config));
						}, $scope.filteredDeletedLicenseConfigurations)

					});     


	} 

	//called form reports.html
	$scope.filteredDeletedConfigsPageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredDeletedConfig = newPage;    		
		$scope.getFilteredDeletedConfigs();
	};

	//radio button selection
	//$scope.render = "";		    
	var _value = null;

	Object.defineProperty($scope, 'selectconfigs', {
		get: function () {
			return _value;
		},

		set: function (selectconfigs) {
			_value = selectconfigs;
			changeRenderConfigText();
		}
	});

	function changeRenderConfigText() {
		// $scope.render = "You selected: " + $scope.selectconfigs;
		if($scope.selectconfigs == 1){
			showConfigFilter();
			$scope.getDefault();   
		}else{
			showDeletedConfigFilter();
			$scope.getDeleted(); 
		}
	}
	
	  function showConfigFilter() {
	    	$scope.IsConfigsVisible  = true;
	    	$scope.IsDeletedConfigsVisible = false;
	    }
	    
	    function showDeletedConfigFilter() {
	    	$scope.IsConfigsVisible  = false;
	    	$scope.IsDeletedConfigsVisible = true;
	    }

	//error message or information when no records are found
	function displayMessage(selectconfigs){
		if(selectconfigs.content.length == 0){
			$scope.messageDisplay = true;		 
		}else{
			$scope.messageDisplay = false;					 
		}
	}

	//export which gets the configs and send to export method
	$scope.getExport = function(){  
   	 var reportFloatingLicenseConfigDTO=new ReportFloatingLicenseConfigDTO(
   			 $scope.sendGroupIds,
   			 $scope.sendProfileIds,
   			 $scope.sendProfileRoleIds,
   			 $scope.sendFeatureIds,
   			 $scope.sendVersionIds,
   			 $scope.sendSystemUserIds,
   			 $scope.createdDate,
   			 $scope.modifiedDate,
   			 $scope.expirationDate,
   			 $scope.maintenanceDate,
             $scope.availForCheckout);
     	ReportsService.callExportFloatingConfigs(reportFloatingLicenseConfigDTO);      	
    }
	
	$scope.getDeletedConfigExport = function(){  
	   	 var reportDeletedConfigDTO = new ReportDeletedConfigDTO(
	   			 $scope.createdBy,
	   			 $scope.deletedBy,
	   			 $scope.expirationDate,
	   			 $scope.groupName);
	     	ReportsService.callExportDeletedConfigs(reportDeletedConfigDTO);      	
	    }
		


	function createUiReportFloatingLicenseConfig(floatingLicenseConfig) {	        
		return {			
			expirationDate:ReportsService.getTimeStamp(floatingLicenseConfig.expirationDate),
			maintenanceDate:ReportsService.getTimeStamp(floatingLicenseConfig.maintenanceDate),
			group: floatingLicenseConfig.group,
			profile:floatingLicenseConfig.productProfile,
			profileRole:floatingLicenseConfig.profileRole,
			feature:floatingLicenseConfig.feature,
			featureVersion:floatingLicenseConfig.featureVersion,
			systemUser:floatingLicenseConfig.systemUser,
			createdDate:ReportsService.getTimeStamp(floatingLicenseConfig.createdDate),
			modifiedDate:ReportsService.getTimeStamp(floatingLicenseConfig.modifiedDate),
			numberOfOccupiedLicenses:floatingLicenseConfig.numberOfOccupiedLicenses,
			availableForCheckout:floatingLicenseConfig.availableForCheckout
		}
	}

	function createUiDeletedReportFloatingLicenseConfig(deletedfloatingLicenseConfig) {    	 
		return {			
			expirationDate:ReportsService.getTimeStamp(deletedfloatingLicenseConfig.expirationDate),
			maintenanceDate:ReportsService.getTimeStamp(deletedfloatingLicenseConfig.maintenanceDate),
			group: deletedfloatingLicenseConfig.groupName,
			profile:deletedfloatingLicenseConfig.productProfileName,
			profileRole:deletedfloatingLicenseConfig.profileRoleName,
			feature:deletedfloatingLicenseConfig.featureName,
			featureVersion:deletedfloatingLicenseConfig.featureVersion,
			systemUser:deletedfloatingLicenseConfig.createdBy,
			deletedBy:deletedfloatingLicenseConfig.deletedBy,
			createdDate:ReportsService.getTimeStamp(deletedfloatingLicenseConfig.createdDate),
			modifiedDate:ReportsService.getTimeStamp(deletedfloatingLicenseConfig.modifiedDate),
			numberOfOccupiedLicenses:deletedfloatingLicenseConfig.numberOfOccupiedLicenses,
			availableForCheckout:deletedfloatingLicenseConfig.availableForCheckout

		}
	}    


	
}]);





