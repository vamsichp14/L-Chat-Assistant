/**
 * report controller
 */
angular.module('reports').

config(['$routeProvider', function($routeProvider) {
	$routeProvider.when('/reportsFloatingLicense', {
		templateUrl: 'modules/reports/reportsFloatingLicense.html',
		controller: 'reportsFloatingLicenseCtrl'
	});
}]).


controller('reportsFloatingLicenseCtrl', ['$scope', '$rootScope', '$http','$location', 'LimasVMService','ProfileService', 'UserService', 'UserGroupService', 'LoginService', 'SystemUserService','ReportsService',
	function ($scope, $rootScope, $http, $location, LimasVMService, ProfileService, UserService, UserGroupService, LoginService, SystemUserService, ReportsService) {

	$scope.resetFilters = function(){
		initFloatingSelections();
		$scope.selectedFloatingProfileIds = [];
		fillFloatingProfileRoles();
		fillFloatingFeature();
		fillFloatingVersions();	
		fillFloatingHardwareIds();
		$scope.floatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];
		$scope.getFloatingDefault(); 
		$scope.selectFloatingFilter = 1;
	}
	
	//maintenance and expiration date are set as default
	function initFloatingSelections(){
		//empty all selected dropdown selections
		$scope.selectedFloatingVersionIds = [];
		$scope.selectedFloatingFeatureIds = [];
		$scope.selectedFloatingProfileRoleIds = [];
		$scope.selectedFloatingProfileIds = [];
		$scope.selectedFloatingHardwareIds = [];
		$scope.sendFloatingProfileIds=[];
		$scope.sendFloatingProfileRoleIds=[];
		$scope.sendFloatingFeatureIds=[];
		$scope.sendFloatingVersionIds=[];
		$scope.sendFloatingHardwareIds=[];
		$scope.flHardwareIds = [];
		$scope.flCreatedDate = null; 
		$scope.flExpirationDate= Date.today().add(90).days();
		$scope.flhardwareId = null;
		$scope.flemail = null;
		$scope.searchflHardwareIdFilter = "";
	}
	
	$scope.resetDeletedFloatingFilters = function(){
		initFloatingSelections();
		$scope.selectedFloatingProfileIds = [];
		fillFloatingProfileRoles();
		fillFloatingFeature();
		fillFloatingVersions();	
		$scope.floatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];
		$scope.getFloatingDeleted(); 
		$scope.selectFloatingFilter = 2;
	}

	$scope.messageFLDisplay = false;

	initFloatingSelections();

	//hardware dropdown set up
	$scope.flhardwareIdText = {buttonDefaultText: "Hardware ID's"};
	$scope.selectedFloatingHardwareIds = [];
	$scope.sendFloatingHardwareIds = [];
	$scope.flHardwareIds = [];
	$scope.flHardwareIdSettings = {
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

		
	$scope.$watch('searchflHardwareIdFilter', function(event) {			
		fillFloatingHardwareIds();			
	 });			
	
	function fillFloatingHardwareIds(){		
		var flhardwareIdarray = [];	
		$scope.flHardwareIds = [];
		
		var	searchflHardwareIdString = $scope.searchflHardwareIdFilter;			
		
		if(searchflHardwareIdString.length >= 3){

			UserService.getSearchHardwareIdsList(searchflHardwareIdString,function(retrievedflhardwareIds){
				retrievedflhardwareIds.forEach(function(flchild){ 
					flhardwareIdarray.push({"id":flchild.id,"name":flchild.hardwareIdString})
				});				
	
				$scope.flHardwareIds = flhardwareIdarray;
				
			});
		}
	}	
	
			
	//product profile dropdown set up
	$scope.selectedFloatingProfileIds = [];
	$scope.sendFloatingProfileIds = [];
	$scope.flProfileIds = [];
	$scope.flProfileIdSettings = {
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
	fillFloatingProfiles();

	function fillFloatingProfiles(){
		$scope.flProfileIds = ProfileService.getProfiles();
	}

	//to fill profile roles, feature and feature version runtime
	$scope.myEventListeners = {
			onItemSelect: onItemSelect,
			onItemDeselect: onItemDeselect,
			onDeselectAll: onDeselectAll
	};

	// MultiSelect Drop down select - Event after Profile is selected
	function onItemSelect() {
		fillFloatingProfileRoles();
		fillFloatingFeature();
		fillFloatingVersions();
		fillFloatingHardwareIds();
	}

	function onItemDeselect() {
		fillFloatingProfileRoles();
		fillFloatingFeature();
		fillFloatingVersions();
		fillFloatingHardwareIds();
	}

	/*	//drop down has check all option 
	function onSelectAll() {
	  fillFloatingProfileRoles();
	  fillFloatingFeature();
	  fillFloatingVersions();
	}*/

	function onDeselectAll() {	  
		if($scope.selectedFloatingProfileIds.length > 0){
			$scope.selectedFloatingProfileIds = [];
			fillFloatingProfileRoles();
			fillFloatingFeature();
			fillFloatingVersions();
			fillFloatingHardwareIds();
			$scope.selectedFloatingFeatureIds = [];
			$scope.sendFloatingFeatureIds = [];
			$scope.selectedFloatingProfileRoleIds = [];
			$scope.sendFloatingProfileRoleIds = [];
			$scope.selectedFloatingVersionIds = [];
			$scope.sendFloatingVersionIds = [];	
			$scope.selectedFloatingHardwareIds = [];
			$scope.sendFloatingHardwareIds = [];
		}
	}


	//drop down has uncheck all option for feature
	function onDeselectAllFloatingFeature() {	  
		if( $scope.selectedFloatingFeatureIds.length > 0){
			$scope.selectedFloatingFeatureIds = [];
			fillFloatingProfileRoles();
			fillFloatingFeature();
			fillFloatingVersions();
			$scope.selectedFloatingVersionIds = [];
			$scope.sendFloatingVersionIds = [];	
		}
	}	

	//eventlistener for feature dropdown
	$scope.myFeatureListeners={
			onItemSelect: fillFloatingFeatureFeatureVersion,
			onItemDeselect: fillFloatingFeatureFeatureVersion,
			onDeselectAll: onDeselectAllFloatingFeature
	}

	function fillFloatingFeatureFeatureVersion(){
		var fvArray = [];
		$scope.flVersionIds = [];
		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedFloatingProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {
						$scope.selectedFloatingFeatureIds.forEach(function (feature){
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

		$scope.flVersionIds = removeDuplicates(fvArray,'id');	
	}



	//product profilerole dropdown set up
	$scope.selectedFloatingProfileRoleIds = [];
	$scope.sendFloatingProfileRoleIds = [];
	$scope.flProfileRoleIds = [];
	$scope.flProfileRoleIdSettings = {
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
	function fillFloatingProfileRoles() {	
		var prArray = [];

		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedFloatingProfileIds.forEach(function(profile){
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

		$scope.flProfileRoleIds = removeDuplicates(prArray,'id');

	}

	//feature dropdown set up
	$scope.selectedFloatingFeatureIds = [];
	$scope.sendFloatingFeatureIds = [];
	$scope.flFeatureIds = [];
	$scope.flFeatureIdSettings = {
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
	function fillFloatingFeature(){			
		var fArray = [];

		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedFloatingProfileIds.forEach(function(profile){
				if(parentprofile.id == profile.id){
					parentprofile.features.forEach(function (child) {						   
						fArray.push(child);						 
					});						 
				}
			});
		});
	   	 
		$scope.flFeatureIds = removeDuplicates(fArray,'id');        	
	}  

	//feature version dropdown set up
	$scope.selectedFloatingVersionIds = [];
	$scope.sendFloatingVersionIds = [];
	$scope.flVersionIds = [];
	$scope.flVersionIdSettings = {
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

	function fillFloatingVersions(){
		var fvArray = [];
		$scope.flVersionIds = [];

		ProfileService.getProfiles().forEach(function (parentprofile) {
			$scope.selectedFloatingProfileIds.forEach(function(profile){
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

		$scope.flVersionIds = removeDuplicates(fvArray,'id');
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


	$scope.applyFloatingLicenseFilters = function(){
		$scope.pagination.currentFilteredFloatingLicenses = 0;
		$scope.getFloatingSelected();
	}
	

	//respective report parameter search - filtered search
	$scope.getFloatingSelected = function(){
		$scope.sendFloatingProfileIds=[];
		$scope.sendFloatingProfileRoleIds=[];
		$scope.sendFloatingFeatureIds=[];
		$scope.sendFloatingVersionIds=[];
		$scope.sendFloatingHardwareIds=[];

		$scope.selectedFloatingProfileIds.forEach(function(profile){ 
			$scope.flProfileIds.forEach(function(pObject){
				if(pObject.id == profile.id){
					$scope.sendFloatingProfileIds.push({
						"id": pObject.id,
						"name": pObject.name   			    
					});
				}
			});

		}); 

		$scope.selectedFloatingProfileRoleIds.forEach(function(profilerole){ 
			$scope.flProfileRoleIds.forEach(function(prObject){
				if(prObject.id == profilerole.id){
					var n = prObject.name.indexOf("-");
					var result = prObject.name.substring(0,n);
					$scope.sendFloatingProfileRoleIds.push({
						"id": prObject.id,
						"name": result,
						"productProfileId": prObject.productProfileId  	   			    
					});
				}
			});

		}); 

		$scope.selectedFloatingFeatureIds.forEach(function(feature){ 
			$scope.flFeatureIds.forEach(function(fObject){
				if(fObject.id == feature.id){
					$scope.sendFloatingFeatureIds.push({
						"id": fObject.id,
						"name": fObject.name,
						"versionTime": fObject.versionTime,
						"stringId": fObject.stringId,
						"parent": fObject.parent			    
					});

				}
			});
		});

		$scope.selectedFloatingVersionIds.forEach(function(featureversion){ 
			$scope.flVersionIds.forEach(function(fvObject){   	
				if(fvObject.id == featureversion.id){
					var n = fvObject.name.indexOf("-");
					var result = fvObject.name.substring(0,n);
					$scope.sendFloatingVersionIds.push({
						"id": fvObject.id,   
						"featureVersion": result   			    
					});   					
				}
			});
		});

		$scope.selectedFloatingHardwareIds.forEach(function(flhardwareId){ 
			$scope.flHardwareIds.forEach(function(hdflObject){   	
				if(hdflObject.id == flhardwareId.id){
					$scope.sendFloatingHardwareIds.push({
						"id": hdflObject.id,   
						"hardwareIdString": hdflObject.name   			    
					});   					
				}
			});
		});
		
		// handle date values - empty allowed
		var flExpirationDate;
		if($scope.flExpirationDate === undefined ||  $scope.flExpirationDate === null){
			flExpirationDate = null;
		}else{
			flExpirationDate = $scope.flExpirationDate;
		}

		var flCreatedDate;
		if($scope.flCreatedDate === undefined || $scope.flCreatedDate === null ){
			flCreatedDate = null;
		}else{
			flCreatedDate = $scope.flCreatedDate;	   			
		}   		


		$scope.floatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];
		
		//send the parameters through DTO - filtered FLC
		$scope.filteredFloatingLicenses =  
			ReportsService.getFloatingLicensesPaginated( 
					$scope.pagination.currentFilteredFloatingLicenses,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportFloatingLicenseDTO(	
							$scope.flemail,
							$scope.sendFloatingHardwareIds,
							$scope.sendFloatingProfileIds,
							$scope.sendFloatingProfileRoleIds,
							$scope.sendFloatingFeatureIds,
							$scope.sendFloatingVersionIds,
							flExpirationDate,
							flCreatedDate),
							function(configs){
						displayFLMessage(configs);
						$scope.filteredFloatingLicenses = [];
						$scope.totalFilteredFloatingLicenses = configs.totalElements;
						floatingLicenses = configs.content;
						floatingLicenses.forEach(function(config){			 
							this.add(createUiReportFloatingLicense(config));
						}, $scope.filteredFloatingLicenses)

					});     


	}

	//called form reportsFloatingLicense.html
	$scope.filterFloatingLicensePageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredFloatingLicenses = newPage;    		
		$scope.getFloatingSelected();
	};

	//Paging parameters
	$scope.searchFloatingLicense = '';
	$scope.totalFloatingLicense = 0;
	$scope.totalFilteredFloatingLicenses = 0;
	$scope.totalDeletedFloatingLicense = 0;
	$scope.totalDeletedFilteredFloatingLicense = 0;
	
	
	$scope.pagination = {
			currentFloatingLicenses:0,
			currentFilteredFloatingLicenses:0,
			currentDeletedFloatingLicenses:0,
			currentFilteredDeletedFloatingLicenses:0
	};


	//to get all floating license configs
	$scope.getFloatingDefault = function(){	
		initFloatingSelections();  
		$scope.FloatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];

		$scope.standardLicenses =  
			ReportsService.getAllFloatingLicensesPaginated(
					$scope.pagination.currentFloatingLicenses,
					$scope.itemsPerRequestsPage = 10,
					function(configs){
						displayFLMessage(configs);						  
						$scope.floatingLicenses = [];
						$scope.totalFloatingLicense = configs.totalElements;
						floatingLicenses = configs.content;
						floatingLicenses.forEach(function(config){			 
							this.add(createUiReportFloatingLicense(config));
						}, $scope.floatingLicenses)

					});

	}

	//called form reports.html
	$scope.floatingLicensePageChanged = function(newPage) {
		$scope.pagination.currentFloatingLicenses = newPage;
		$scope.getFloatingDefault();     
	};

		
	//get deleted configs
	$scope.getFloatingDeleted = function(){    	 
		initFloatingSelections();			 

		$scope.floatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];

		$scope.deletedFloatingLicenses =  
			ReportsService.getAllFloatingLicensesDeletedPaginated(
					$scope.pagination.currentDeletedFloatingLicenses,
					$scope.itemsPerRequestsPageDeleted = 10,
					function(configs){ 
						displayFLMessage(configs);
						$scope.deletedFloatingLicenses = [];
						$scope.totalDeletedFloatingLicense = configs.totalElements;
						floatingLicenses = configs.content;
						floatingLicenses.forEach(function(config){			 
							this.add(createUiDeletedReportFloatingLicense(config));
						}, $scope.deletedFloatingLicenses)		
					});         
	}

	$scope.deleteFloatingLicensePageChanged = function(newPage) {
		$scope.pagination.currentDeletedFloatingLicenses = newPage;    		
		$scope.getFloatingDeleted();
	};


	$scope.applyDeletedFloatingLicenseFilters = function(){
		$scope.pagination.currentFilteredDeletedFloatingLicenses = 0;
		$scope.getFloatingDeletedSelected();		
	};
	
	

	//respective report parameter search - filtered search
	$scope.getFloatingDeletedSelected = function(){
		
		// handle date values - empty allowed
		var flExpirationDate;
		if($scope.flExpirationDate === undefined ||  $scope.flExpirationDate === null){
			flExpirationDate = null;
		}else{
			flExpirationDate = $scope.flExpirationDate;
		}

		var flDeletionDate;
		if($scope.flDeletionDate === undefined || $scope.flDeletionDate === null ){
			flDeletionDate = null;
		}else{
			flDeletionDate = $scope.flDeletionDate;	   			
		}   		


		$scope.floatingLicenses =  [];
		$scope.deletedFloatingLicenses = [];
		$scope.filteredFloatingLicenses = [];
		$scope.filteredDeletedFloatingLicenses = [];
		//send the parameters through DTO - filtered FLC
		$scope.filteredDeletedFloatingLicenses =  
			ReportsService.getDeletedFilteredFloatingLicensesPaginated( 
					$scope.pagination.currentFilteredDeletedFloatingLicenses,
					$scope.itemsPerRequestsPageFilter = 10,
					new ReportDeletedFloatingLicenseDTO(	
							$scope.flemail,
							$scope.flhardwareId,
							flExpirationDate,
							flDeletionDate),
							function(configs){
						displayFLMessage(configs);
						$scope.filteredDeletedFloatingLicenses = [];
						$scope.totalDeletedFilteredFloatingLicense = configs.totalElements;
						floatingLicenses = configs.content;
						floatingLicenses.forEach(function(config){			 
							this.add(createUiDeletedReportFloatingLicense(config));
						}, $scope.filteredDeletedFloatingLicenses)

					});     


	}

	//called form reportsFloatingLicense.html
	$scope.deleteFilteredFloatingLicensePageChanged = function(newPage) {	 
		$scope.pagination.currentFilteredDeletedFloatingLicenses = newPage;    		
		$scope.getFloatingDeletedSelected();
	};
	
	
	//radio button selection
	//$scope.render = "";		    
	var _value = null;

	Object.defineProperty($scope, 'selectFloatingFilter', {
		get: function () {
			return _value;
		},

		set: function (selectFloatingFilter) {
			_value = selectFloatingFilter;
			changeRenderFloatingText();
		}
	});

	function changeRenderFloatingText() {
		// $scope.render = "You selected: " + $scope.floating;
		if($scope.selectFloatingFilter == 1){
			showFloatingFilter();
			$scope.getFloatingDefault();   
		}else{
			showDeletedFloatingFilter();
			$scope.getFloatingDeleted(); 
		}
	}

	
	  function showFloatingFilter() {
	    	$scope.IsFloatingVisible  = true;
	    	$scope.IsDeletedFloatingVisible = false;
	    }
	    
	    function showDeletedFloatingFilter() {
	    	$scope.IsFloatingVisible  = false;
	    	$scope.IsDeletedFloatingVisible = true;
	    }

	//error message or information when no records are found
	function displayFLMessage(flicenses){
		if(flicenses.content.length == 0){
			$scope.messageFLDisplay = true;		 
		}else{
			$scope.messageFLDisplay = false;					 
		}
	}		     

	//export which gets the floating licenses and send to export method
	$scope.getFloatingExport = function(){   
   	 var reportsFloatingLicenseDTO =  new ReportFloatingLicenseDTO(	
				 $scope.flemail,
				 $scope.sendFloatingHardwareIds,
				 $scope.sendFloatingProfileIds,
				 $scope.sendFloatingProfileRoleIds,
				 $scope.sendFloatingFeatureIds,
				 $scope.sendFloatingVersionIds,
				 $scope.flExpirationDate,
				 $scope.flCreatedDate);
     	ReportsService.callExportFloatingLicense(reportsFloatingLicenseDTO);      	
    }
	
	$scope.getDeletedFloatingExport = function(){   
	   	 var reportDeletedFloatingDTO =  new ReportDeletedFloatingLicenseDTO(	
					 $scope.flemail,
					 $scope.flhardwareId,
					 $scope.flExpirationDate,
					 $scope.flDeletedDate);
	     	ReportsService.callExportDeletedFloatingLicense(reportDeletedFloatingDTO);      	
	    }
	
	function createUiReportFloatingLicense(floatingLicense) {	   
		return {			
			expirationDate:ReportsService.getTimeStamp(floatingLicense.expirationDate),
			createdDate:ReportsService.getTimeStamp(floatingLicense.createdDate),
			profile:floatingLicense.productProfile,
			profileRole:floatingLicense.profileRole,
			feature:floatingLicense.feature,
			featureVersion:floatingLicense.featureVersion,
			contact:floatingLicense.contact,
			email:floatingLicense.email,
			hardwareId:floatingLicense.hardwareId
		}
	}

	function createUiDeletedReportFloatingLicense(deletedFloatingLicense) {    	 
		return {		
			expirationDate:ReportsService.getTimeStamp(deletedFloatingLicense.expiringOn),
			createdDate:ReportsService.getTimeStamp(deletedFloatingLicense.createdOn),
			deletedOn:ReportsService.getTimeStamp(deletedFloatingLicense.deletedOn),
			profile:deletedFloatingLicense.productProfileName,
			profileRole:deletedFloatingLicense.profileRoleName,
			feature:deletedFloatingLicense.featureName,
			featureVersion:deletedFloatingLicense.featureVersion,
			contact:deletedFloatingLicense.contact,
			email:deletedFloatingLicense.email,
			hardwareId:deletedFloatingLicense.hardwareId
		}
	}
	
}]);