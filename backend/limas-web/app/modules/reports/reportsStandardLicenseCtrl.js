/**
 * report controller
 */
angular.module('reports').

config(['$routeProvider', function($routeProvider) {
	$routeProvider.when('/reportsStandardLicense', {
		templateUrl: 'modules/reports/reportsStandardLicense.html',
		controller: 'reportsStandardLicenseCtrl'
	});
}]).


controller('reportsStandardLicenseCtrl', ['$scope', '$rootScope', '$http','$location', 'LimasVMService','ProfileService', 'UserService', 'UserGroupService', 'LoginService', 'SystemUserService','ReportsService', 
	function ($scope, $rootScope, $http, $location, LimasVMService, ProfileService, UserService, UserGroupService, LoginService, SystemUserService, ReportsService) {

	$scope.dateToUtcDateTimeString = function(date) {
	   	 if (date)
	   		 return dateToUtcDateTimeString(date)
	   	 else
	   		 return ''
	    }
	
	//reset filters
	$scope.resetFilters = function(){
		initStandardSelections();	
		$scope.selectedProfileIds = [];
		fillStandardProfileRoles();
		fillStandardFeature();
		fillStandardVersions();
		fillStandardHardwareIds();
		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];
		$scope.getStandardDefault(); 
		$scope.selectFilter=1;
	}

	//maintenance and expiration date are set as default
	function initStandardSelections(){
		//empty all selected dropdown selections
		$scope.selectedStandardVersionIds = [];
		$scope.selectedStandardFeatureIds = [];
		$scope.selectedStandardProfileRoleIds = [];
		$scope.selectedStandardProfileIds = [];
		$scope.selectedStandardGroupIds = [];		
		$scope.selectedStandardHardwareIds = [];
		$scope.selectedstandard_systemUser = null;
		$scope.sendStandardFeatureIds = [];
		$scope.sendStandardProfileRoleIds = [];
		$scope.sendStandardVersionIds = [];	
		$scope.sendStandardGroupIds = [];
		$scope.sendStandardProfileIds=[];			 
		$scope.sendStandardHardwareIds=[];
		$scope.stdHardwareIds=[];
		$scope.stdowner = false;  
		$scope.stdCreatedDate = null; 
		$scope.stdModifiedDate = null;
		$scope.stdMaintenanceDate = Date.today().add(60).days();  
		$scope.stdExpirationDate= Date.today().add(90).days();
		$scope.stdDeletionDate = null; 
		$scope.email = null;
		$scope.hardwareId = null;
		$scope.IsVisible = false;
		$scope.searchHardwareIdFilter = "";
		
	}

	//resetdeletefilters
	$scope.resetDeleteFilters = function(){
		initStandardSelections();	
		$scope.selectedProfileIds = [];
		fillStandardProfileRoles();
		fillStandardFeature();
		fillStandardVersions(); 
		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];
		$scope.getStandardDeleted(); 
		$scope.selectFilter=2;
	}

	
	$scope.messageSLDisplay = false;
	$scope.IsVisible =  true;
	$scope.IsDVisible =  false;


	//initialize the standard page.
	initStandardSelections();
	
	//hardware dropdown set up
	$scope.hardwareIdText = {buttonDefaultText: "Hardware ID's"};
	$scope.selectedStandardHardwareIds = [];
	$scope.sendStandardHardwareIds = [];
	$scope.stdHardwareIds = [];
	$scope.stdHardwareIdSettings = {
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
	

	$scope.$watch('searchHardwareIdFilter', function(event) {		
		fillStandardHardwareIds();	
	 });
			
	function fillStandardHardwareIds(){
		var hardwareIdarray = [];
		$scope.stdHardwareIds = [];
		
		var searchHardwareIdString = $scope.searchHardwareIdFilter;		
	
		if(searchHardwareIdString.length >= 3){
		
			UserService.getSearchHardwareIdsList(searchHardwareIdString,function(retrievedhardwareIds){
				retrievedhardwareIds.forEach(function(child){ 
					hardwareIdarray.push({"id":child.id,"name":child.hardwareIdString})
				});				
	
				$scope.stdHardwareIds = hardwareIdarray;
			});
		
		}
	}
	

	//group dropdown set up
	$scope.selectedStandardGroupIds = [];
	$scope.sendStandardGroupIds = [];
	$scope.stdGroupIds = [];
	$scope.stdGroupIdSettings = {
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


	//function used to fill the group dropdown menu.
	fillStandardGroups();

	function fillStandardGroups(){
		UserGroupService.getUserGroups().forEach(function (parent) {
			$scope.stdGroupIds.push(parent); 	
			getNestedChildren(parent);   		 
		}); 
	}

	//nested group
	function getNestedChildren(parent) {
		parent.children.forEach(function (child) {
			$scope.stdGroupIds.push(child);		
			getNestedChildren(child);
		});
	}

	//product profile dropdown set up
	$scope.selectedStandardProfileIds = [];
	$scope.sendStandardProfileIds = [];
	$scope.stdProfileIds = [];
	$scope.stdProfileIdSettings = {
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
	fillStandardProfiles();

	function fillStandardProfiles(){
		$scope.stdProfileIds = ProfileService.getProfiles();
	}

	//to fill profile roles, feature and feature version runtime
	$scope.myEventListeners = {
			onItemSelect: onItemSelect,
			onItemDeselect: onItemDeselect,
			onDeselectAll: onDeselectAll
	};

	// MultiSelect Drop down select - Event after Profile is selected
	function onItemSelect() {
		fillStandardProfileRoles();
		fillStandardFeature();
		fillStandardVersions();
		fillStandardHardwareIds();
	}

	function onItemDeselect() {
		fillStandardProfileRoles();
		fillStandardFeature();
		fillStandardVersions();
		fillStandardHardwareIds();
	}

	function onDeselectAll() {	  
		if($scope.selectedStandardProfileIds.length > 0){
			$scope.selectedStandardProfileIds = [];
			fillStandardProfileRoles();
			fillStandardFeature();
			fillStandardVersions();			
			$scope.selectedStandardFeatureIds = [];
			$scope.sendStandardFeatureIds = [];
			$scope.selectedStandardProfileRoleIds = [];
			$scope.sendStandardProfileRoleIds = [];
			$scope.selectedStandardVersionIds = [];
			$scope.sendStandardVersionIds = [];
			$scope.selectedStandardHardwareIds = [];
			$scope.sendStandardHardwareIds = [];	
			$scope.searchHardwareIdFilter = "";
			fillStandardHardwareIds();
		}
	}

	//drop down has uncheck all option for feature
	function onDeselectAllStandardFeature() {	  
		if( $scope.selectedStandardFeatureIds.length > 0){
			$scope.selectedStandardFeatureIds = [];
			fillStandardProfileRoles();
			fillStandardFeature();
			fillStandardVersions();
			$scope.selectedStandardVersionIds = [];
			$scope.sendStandardVersionIds = [];
		}
	}	

	//eventlistener for feature dropdown
	$scope.myFeatureListeners={
			onItemSelect: fillStandardFeatureFeatureVersion,
			onItemDeselect: fillStandardFeatureFeatureVersion,
			onDeselectAll: onDeselectAllStandardFeature
	}

	function fillStandardFeatureFeatureVersion(){
		var fvArray = [];
		$scope.stdVersionIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedStandardProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {
						$scope.selectedStandardFeatureIds.forEach(function (feature){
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


		$scope.stdVersionIds  = removeDuplicates(fvArray,'id');
	}

	//product profilerole dropdown set up
	$scope.selectedStandardProfileRoleIds = [];
	$scope.sendStandardProfileRoleIds = [];
	$scope.stdProfileRoleIds = [];
	$scope.stdProfileRoleIdSettings = {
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
	function fillStandardProfileRoles() {	
		var prArray = [];

		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedStandardProfileIds.forEach(function(profile){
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

		$scope.stdProfileRoleIds =  removeDuplicates(prArray,'id');

	}

	//feature dropdown set up
	$scope.selectedStandardFeatureIds = [];
	$scope.sendStandardFeatureIds = [];
	$scope.stdFeatureIds = [];
	$scope.stdFeatureIdSettings = {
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
	function fillStandardFeature(){			
		var fArray = [];

		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedStandardProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {						   
						fArray.push(child);						 
					});						 
				}
			});
		});

		
		$scope.stdFeatureIds = removeDuplicates(fArray,'id');    	
	}  

	//feature version dropdown set up
	$scope.selectedStandardVersionIds = [];
	$scope.sendStandardVersionIds = [];
	$scope.stdVersionIds = [];
	$scope.stdVersionIdSettings = {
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

	function fillStandardVersions(){
		var fvArray = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedStandardProfileIds.forEach(function(profile){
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

		$scope.stdVersionIds  = removeDuplicates(fvArray,'id');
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
	
	//owner
	$scope.stdowner = false;  
	var su;
	$scope.IsStdOwner = function(){
		if($scope.stdowner){    		 
			su = new SystemUser(LoginService.getLoggedInUser().id);
			$scope.selectedstandard_systemUser = su;
		}else{
			su =  null;
			$scope.selectedstandard_systemUser = su;  	

		}
	}


	//pagination control
	$scope.applyStandardLicenseFilters = function(){	    	 
		$scope.pagination.currentFilteredStandardLicenses = 0;
		$scope.getStandardSelected();			
	}
	
	
	//respective report parameter search - filtered search
	$scope.getStandardSelected = function(){
		$scope.sendStandardGroupIds = [];
		$scope.sendStandardProfileIds=[];
		$scope.sendStandardProfileRoleIds=[];
		$scope.sendStandardFeatureIds=[];
		$scope.sendStandardVersionIds=[];
		$scope.sendStandardHardwareIds=[];

		$scope.selectedStandardGroupIds.forEach(function(group){ 
			$scope.stdGroupIds.forEach(function(gObject){
				if(gObject.id == group.id){
					$scope.sendStandardGroupIds.push({
						"id": gObject.id,
						"name": gObject.name,
						"comment": gObject.comment,
						"parentId": gObject.parentId			    
					});	   					
				}
			});
		});

		$scope.selectedStandardProfileIds.forEach(function(profile){ 
			$scope.stdProfileIds.forEach(function(pObject){
				if(pObject.id == profile.id){
					$scope.sendStandardProfileIds.push({
						"id": pObject.id,
						"name": pObject.name   			    
					});	   					
				}
			});
		}); 

		$scope.selectedStandardProfileRoleIds.forEach(function(profilerole){ 
			$scope.stdProfileRoleIds.forEach(function(prObject){
				if(prObject.id == profilerole.id){
					var n = prObject.name.indexOf("-");
					var result = prObject.name.substring(0,n);
					$scope.sendStandardProfileRoleIds.push({
						"id": prObject.id,
						"name": result,
						"productProfileId": prObject.productProfileId  			    
					});
				}
			});

		}); 

		$scope.selectedStandardFeatureIds.forEach(function(feature){ 
			$scope.stdFeatureIds.forEach(function(fObject){
				if(fObject.id == feature.id){
					$scope.sendStandardFeatureIds.push({
						"id": fObject.id,
						"name": fObject.name,
						"versionTime": fObject.versionTime,
						"stringId": fObject.stringId,
						"parent": fObject.parent			    
					});

				}
			});
		});

		$scope.selectedStandardVersionIds.forEach(function(featureversion){ 
			$scope.stdVersionIds.forEach(function(fvObject){   	
				if(fvObject.id == featureversion.id){
					var n = fvObject.name.indexOf("-");
					var result = fvObject.name.substring(0,n);
					$scope.sendStandardVersionIds.push({
						"id": fvObject.id,   
						"featureVersion": result   			    
					});   					
				}
			});
		});

		
		$scope.selectedStandardHardwareIds.forEach(function(hardwareId){ 
			$scope.stdHardwareIds.forEach(function(hdObject){   	
				if(hdObject.id == hardwareId.id){
					$scope.sendStandardHardwareIds.push({
						"id": hdObject.id,   
						"hardwareIdString": hdObject.name   			    
					});   					
				}
			});
		});
		
		
		
		// handle date values - empty allowed
		var stdExpirationDate;
		if($scope.stdExpirationDate === undefined ||  $scope.stdExpirationDate === null){
			stdExpirationDate = null;
		}else{
			stdExpirationDate = $scope.stdExpirationDate;	   			
		}

		var stdMaintenanceDate;
		if($scope.stdMaintenanceDate === undefined || $scope.stdMaintenanceDate === null){
			stdMaintenanceDate = null;
		}else{
			stdMaintenanceDate = $scope.stdMaintenanceDate;
		}

		var stdCreatedDate;
		if($scope.stdCreatedDate === undefined || $scope.stdCreatedDate === null ){
			stdCreatedDate = null;
		}else{	  
			stdCreatedDate = $scope.stdCreatedDate;	   			
		}	   		

		var stdModifiedDate;
		if($scope.stdModifiedDate === undefined || $scope.stdModifiedDate === null ){
			stdModifiedDate = null;
		}else{
			stdModifiedDate = $scope.stdModifiedDate;	   			
		}


		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];
		
/*
		//if backspace key is pressed , the contents are removed but values i assigned as ""
		if( $scope.email == "" ||  $scope.email == undefined){
			$scope.email = null;
		}

		if( $scope.hardwareId == "" ||  $scope.hardwareId == undefined){
			$scope.hardwareId = null;
		}*/

		//send the parameters through DTO - filtered FLC
		$scope.filteredStandardLicenses =  
			ReportsService.getStandardLicensesPaginated( 
					$scope.pagination.currentFilteredStandardLicenses,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportStandardLicenseDTO(
							$scope.email,
							$scope.sendStandardHardwareIds,
							$scope.sendStandardGroupIds,
							$scope.sendStandardProfileIds,
							$scope.sendStandardProfileRoleIds,
							$scope.sendStandardFeatureIds,
							$scope.sendStandardVersionIds,
							$scope.selectedstandard_systemUser,
							stdCreatedDate,
							stdModifiedDate,
							stdExpirationDate,
							stdMaintenanceDate	),
							function(configs){
						displaySLMessage(configs);
						$scope.filteredStandardLicenses = [];
						$scope.totalFilteredStandardLicenses = configs.totalElements;
						standardLicenses = configs.content;
						standardLicenses.forEach(function(config){			 
							this.add(createUiReportStandardLicense(config));
						}, $scope.filteredStandardLicenses)

					});     


	}

	//called form reportsStandardLicense.html
	$scope.filterStandardLicensePageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredStandardLicenses = newPage;    		
		$scope.getStandardSelected();
	};

	//Paging parameters
	$scope.searchStandardLicense = '';
	$scope.totalStandardLicense = 0;
	$scope.totalFilteredStandardLicenses = 0;
	$scope.totalDeletedStandardLicense = 0;
	$scope.totalFilterDeletedLicense = 0;

	$scope.pagination = {
			currentStandardLicenses:0,
			currentFilteredStandardLicenses:0,
			currentDeletedStandardLicenses:0,
			currentFilteredDeletedLicenses:0
	};		    		

	//to get all floating license configs
	$scope.getStandardDefault = function(){	
		initStandardSelections();  

		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];


		$scope.standardLicenses =  
			ReportsService.getAllStandardLicensesPaginated(
					$scope.pagination.currentStandardLicenses,
					$scope.itemsPerRequestsPage = 10,
					function(configs){    
						displaySLMessage(configs);
						$scope.standardLicenses = [];
						$scope.totalStandardLicense = configs.totalElements;
						standardLicenses = configs.content;
						standardLicenses.forEach(function(config){			 
							this.add(createUiReportStandardLicense(config));
						}, $scope.standardLicenses)

					});

	}

	//called form reports.html
	$scope.standardLicensePageChanged = function(newPage) {
		$scope.pagination.currentStandardLicenses = newPage;
		$scope.getStandardDefault();     
	};

 
	//get deleted configs
	$scope.getStandardDeleted = function(){    	 
		initStandardSelections();			 

		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];


		$scope.deletedStandardLicenses =  
			ReportsService.getAllStandardLicensesDeletedPaginated(
					$scope.pagination.currentDeletedStandardLicenses,
					$scope.itemsPerRequestsPageDeleted = 10,
					function(configs){ 
						displaySLMessage(configs);
						$scope.deletedStandardLicenses = [];
						$scope.totalDeletedStandardLicense = configs.totalElements;
						standardLicenses = configs.content;
						standardLicenses.forEach(function(config){			 
							this.add(createUiDeletedReportStandardLicense(config));
						}, $scope.deletedStandardLicenses)		
					});         
	}

	$scope.deleteStandardLicensePageChanged = function(newPage) {
		$scope.pagination.currentDeletedStandardLicenses = newPage;    		
		$scope.getStandardDeleted();
	};
	
	//filter deleted licenses search
	$scope.applyDeletedLicenseFilters = function(){	    	 
		$scope.pagination.currentFilteredDeletedLicenses = 0;
		$scope.getStandardDeletedSelected();			
	}

	//respective report parameter search - filtered search
	$scope.getStandardDeletedSelected = function(){

		// handle date values - empty allowed
		var stdExpirationDate;
		if($scope.stdExpirationDate === undefined ||  $scope.stdExpirationDate === null){
			stdExpirationDate = null;
		}else{
			stdExpirationDate = $scope.stdExpirationDate;	   			
		}

		var stdDeletionDate;
		if($scope.stdDeletionDate === undefined || $scope.stdDeletionDate === null){
			stdDeletionDate = null;
		}else{
			stdDeletionDate = $scope.stdDeletionDate;
		}
		

		$scope.standardLicenses =  [];
		$scope.deletedStandardLicenses = [];
		$scope.filteredStandardLicenses = [];
		$scope.filteredDeletedLicenses = [];

	

		//send the parameters through DTO - filtered FLC
		$scope.filteredDeletedLicenses =  
			ReportsService.getDeletedLicensesPaginated( 
					$scope.pagination.currentFilteredDeletedLicenses,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportDeletedLicenseDTO(
							$scope.email,
							$scope.hardwareId,
							stdExpirationDate,
							stdDeletionDate	),
							function(configs){
						displaySLMessage(configs);
						$scope.filteredDeletedLicenses = [];
						$scope.totalFilterDeletedLicense = configs.totalElements;
						standardLicenses = configs.content;
						standardLicenses.forEach(function(config){			 
							this.add(createUiDeletedReportStandardLicense(config));
						}, $scope.filteredDeletedLicenses)	

					});     


	}

	//called form reportsStandardLicense.html
	$scope.deleteFilterLicensePageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredDeletedLicenses = newPage;    		
		$scope.getStandardDeletedSelected();
	};

	//radio button selection
	//$scope.render = "";		    
	var _value = null;
	
	Object.defineProperty($scope, 'selectFilter', {
		get: function () {
			return _value;
		},

		set: function (selectFilter) {
			_value = selectFilter;
			changeRenderText();
		}
	});

	function changeRenderText() {
			
		if($scope.selectFilter == 1){
			showLicenseFilter();
			$scope.getStandardDefault();   
		}else{			
			showDeletedLicenseFilter();
			$scope.getStandardDeleted(); 
		}
	}
	
    function showLicenseFilter() {
    	$scope.IsStandardVisible  = true;
    	$scope.IsDeletedVisible = false;
    }
    
    function showDeletedLicenseFilter() {
    	$scope.IsStandardVisible  = false;
    	$scope.IsDeletedVisible = true;
    }
  
    
	//error message or information when no records are found
	function displaySLMessage(licenses){
		if(licenses.content.length == 0){
			$scope.messageSLDisplay = true;		 
		}else{
			$scope.messageSLDisplay = false;					 
		}
	}

	//export which gets the licenses and send to export method
	$scope.getStandardExport = function(){ 
   	 var reportStandardLicenseDTO = new ReportStandardLicenseDTO(
   	     $scope.email,
   	     $scope.sendStandardHardwareIds,
		 $scope.sendStandardGroupIds,
		 $scope.sendStandardProfileIds,
		 $scope.sendStandardProfileRoleIds,
		 $scope.sendStandardFeatureIds,
		 $scope.sendStandardVersionIds,
		 $scope.selectedstandard_systemUser,
		 $scope.stdCreatedDate,
		 $scope.stdModifiedDate,
		 $scope.stdExpirationDate,
		 $scope.stdMaintenanceDate);
     	ReportsService.callExportAllStandardLicense(reportStandardLicenseDTO);      	
    }
	
	//export which gets the licenses and send to export method
	$scope.getDeletedStandardExport = function(){ 
   	 var reportDeletedLicenseDTO = new ReportDeletedLicenseDTO(
   			$scope.email,
			$scope.hardwareId,
			$scope.stdExpirationDate,
			$scope.stdDeletionDate);
     	ReportsService.callExportAllDeletedLicense(reportDeletedLicenseDTO);      	
    }
	
	function createUiReportStandardLicense(standardLicense) {	   
		return {			
			expirationDate:ReportsService.getTimeStamp(standardLicense.expirationDate),
			maintenanceDate:ReportsService.getTimeStamp(standardLicense.maintenanceDate),
			group:standardLicense.group,
			profile:standardLicense.productProfile,
			profileRole:standardLicense.profileRole,
			feature:standardLicense.feature,
			featureVersion:standardLicense.featureVersion,
			email:standardLicense.email,
			contact:standardLicense.contact,
			hardwareId:standardLicense.hardwareId,
			createdDate:ReportsService.getTimeStamp(standardLicense.createdDate),
			modifiedDate:ReportsService.getTimeStamp(standardLicense.modifiedDate)						
		}
	}

	function createUiDeletedReportStandardLicense(deletedstandardLicense) {    	 
		return {			
			expirationDate:ReportsService.getTimeStamp(deletedstandardLicense.expirationDate),
			maintenanceDate:ReportsService.getTimeStamp(deletedstandardLicense.maintenanceDate),
			group: deletedstandardLicense.groupName,
			profile:deletedstandardLicense.productProfileName,
			profileRole:deletedstandardLicense.profileRoleName,
			feature:deletedstandardLicense.featureName,
			featureVersion:deletedstandardLicense.featureVersion,
			email:deletedstandardLicense.email,
			contact:deletedstandardLicense.contact,					
			hardwareId:deletedstandardLicense.hardwareId,
			createdDate:ReportsService.getTimeStamp(deletedstandardLicense.createdDate),
			modifiedDate:ReportsService.getTimeStamp(deletedstandardLicense.modifiedDate),
			deletedOn:ReportsService.getTimeStamp(deletedstandardLicense.deletedOn)
		}
	}         

	



}]);