/**
 * 
 */
angular.module('limasApp')

	.controller('licensesBaseCtrl', ['$log', '$window', '$rootScope', '$scope', '$routeParams', 'dialogs', 'GlobalSettingsService', 'ProfileService','UserGroupService',
	    function ($log, $window, $rootScope, $scope, $routeParams, dialogs, GlobalSettingsService, ProfileService, UserGroupService) {

		$scope.service = undefined;
		$scope.selectionService = undefined;
		
		
		
		
		$scope.globalSettings = GlobalSettingsService.getSettings();
		if ($routeParams.includeSubgroupUsers)
			$scope.globalSettings.includeSubgroupUsers = $routeParams.includeSubgroupUsers;

		$scope.minDate = GlobalSettingsService.minDate;
		
		$scope.hasSelections = function() {	if($scope.selectedLicenses != null) return $scope.selectedLicenses.size > 0}
		$scope.hasSelection1 = function() {	if($scope.selectedLicenses != null) return $scope.selectedLicenses.size ==1 }
		
		$scope.hasStdSelections = function() {	if($scope.selectedStdLicenses != null) return $scope.selectedStdLicenses.size > 0}
		$scope.hasStdSelection1 = function() {	if($scope.selectedStdLicenses != null) return $scope.selectedStdLicenses.size ==1 }

		// this has to be set by the child object
		 $scope.profileIdText = {buttonDefaultText: "Profile Roles"};
			$scope.profileRoleSelected = [];
			$scope.profileRoles = [];
			
			$scope.profileRoleSettings = {
				displayProp: 'name',
				enableSearch: false,
				enableCheckAll:false,
				selectionLimit: 1,				
				smartButtonMaxItems: 1,
				smartButtonTextConverter: function(itemText, originalItem) {			        
					return itemText;
				},  
				
				buttonClasses: 'btn btn-info',
				scrollable: true,
				scrollableHeight: '200px'
			};			
				
		/**
		 * FILTERS
		 */		
		$scope.expirationDateFilter = Date.parse($routeParams.expiringDateParam);	
		$scope.maintenanceDateFilter = Date.parse($routeParams.maintenanceDateParam);
		$scope.profilesFilter = []; 		

		// apply filter settings:
		$scope.applyFilter = function() {
			$scope.selectionService.deselectAll();
			$scope.filterApplied = true;
			$scope.updateEntities();
		}

		// reset filter settings:
		$scope.clearLicenseFilter = function () {
			
			if ($scope.filterApplied == false)
				return;

			$scope.filterApplied = false;

			$scope.profilesFilter = []; 
			$scope.expirationDateFilter = null;	
			$scope.maintenanceDateFilter = null;	

			$scope.selectionService.deselectAll();
			$scope.updateEntities();
		}


		/**
		 * Observations: update user page in case user group was edited
		 */
		$rootScope.$on('usergroups:edit', function(event, args) {
			$scope.updateEntities();
	    })
		
		
		/**
		 * Select all licenses which can be shown due to the current filter settings
		 * NOTE: child object has to implement getAllLicenses function
		 */
		$scope.selectAll = function() {
			$scope.getAllLicenses(function(result) {
				$scope.selectionService.selectAll(result)
				var roleArray=[];
				$scope.profileRoles=[];	
				$scope.profileRoleSelected=[];				
				
				result.forEach(function(licenses){
	            	 licenses.productProfile.profileRoles.forEach(function(role){
	            		 roleArray.push({
	            			 "id":role.id,"name":role.name +"-" + licenses.productProfile.name
	            		 });
	            	 });
				});
	            	 $scope.profileRoles =removeDuplicates(roleArray,'id');
			
			})
			

			
		}
		
		$scope.deselectAll = function() {
			$scope.selectionService.deselectAll();	
			$scope.profileRoles=[];
		}
		
		
		//duplicate remove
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

		/**
		 * Toggles the selection state of a license
		 */
		$scope.toggleSelectedState = function(license, $event) {
			
			// check if this event was triggered by the info button for the license details:
			if ($event && $event.target.tagName == 'I')
				return;
			
			// if the tooltip for the license is currently shown, this is a click on the tooltip itself!
			if (license == $scope.tooltipToShow){
				return;}
			var count = 0;
			if((!('availableForCheckout' in license)) && 'numberOfLicenses' in license){
				if($scope.selectedStdLicenses.has(license.id)){
					$scope.selectedStdLicenses.delete(license.id);
					// after deSelecting re-populating profile roles
					var roleArray=[];
					$scope.profileRoles=[];	
					$scope.profileRoleSelected=[];				
					$scope.selectedStdLicenses.forEach(function(licenses){
						licenses.productProfile.profileRoles.forEach(function(role){
							roleArray.push({
								"id":role.id,"name":role.name +"-" + licenses.productProfile.name
							});
						});
					});
					$scope.profileRoles =removeDuplicates(roleArray,'id');			
				}			
				else{
					$scope.selectedStdLicenses.set(license.id, license);	 
					// Selecting profile roles after license is selected
					var roleArrays=[];
					$scope.profileRoles=[];
					$scope.profileRoleSelected=[];
					$scope.selectedStdLicenses.forEach(function(licenses){
						licenses.productProfile.profileRoles.forEach(function(role){
							roleArrays.push({
								"id":role.id,"name":role.name +"-" + licenses.productProfile.name
							});
						});
					});
					$scope.profileRoles =removeDuplicates(roleArrays,'id');
				}	
				count++;
			}
			if(count == 0){
			if($scope.selectedLicenses.has(license.id)){
				$scope.selectedLicenses.delete(license.id);
				//after deSelecting re-populating profile roles
				var roleArray=[];
				$scope.profileRoles=[];	
				$scope.profileRoleSelected=[];				
				
				$scope.selectedLicenses.forEach(function(licenses){
	            	 licenses.productProfile.profileRoles.forEach(function(role){
	            		 roleArray.push({
	            			 "id":role.id,"name":role.name +"-" + licenses.productProfile.name
	            		 });
	            	 });
				});
	            	 $scope.profileRoles =removeDuplicates(roleArray,'id');
			
			}
			
			else{
				$scope.selectedLicenses.set(license.id, license);	 
				//Selecting profile roles after license is selected
	             var roleArrays=[];
	             $scope.profileRoles=[];
	             $scope.profileRoleSelected=[];
				
	             $scope.selectedLicenses.forEach(function(licenses){
	            	 licenses.productProfile.profileRoles.forEach(function(role){
	            		 roleArrays.push({
	            			 "id":role.id,"name":role.name +"-" + licenses.productProfile.name
	            		 });
	            	 });
			});
	             $scope.profileRoles =removeDuplicates(roleArrays,'id');
	             
			}
			 
			
		}		 
		}	
		
		/**
		 * Observe selected licenses: in case licenses are selected, ensure that the licenses panel is opened
		 */
        $scope.$watch('selectedLicenses.size', function(newVal, oldVal) {
        	if($scope.selectedStdLicenses == undefined && GlobalSettingsService.loggedInUser.userName != "admin"){
        	if($scope.selectedLicenses != null){
        	if ($scope.selectedLicenses.size == 0 || !(newVal > oldVal))
	    		return;
        	}
        	toggleLicensePanel(); 
        	}if(GlobalSettingsService.loggedInUser.userName == "admin"){
        		if($scope.selectedLicenses != null){
                	if ($scope.selectedLicenses.size == 0 || !(newVal > oldVal))
        	    		return;
                	}
                	toggleLicensePanel();
        	}
        	
        	
        }, true);

        function toggleLicensePanel(){
			var myPanel = angular.element( document.querySelector( '#collapseLicenses' ) );
			var classes = myPanel.attr("class").split(' ');
			var isOpen = false;
			classes.forEach(function(c) {
				if (c == 'in')
					isOpen = true;
			});

			if (!isOpen) {
				myPanel.collapse('show')
				//myPanel.addClass('in');
				 //myPanel.attr("aria-expanded", "true")
			}
        	}	 
        /**
		 * Observe selected licenses: in case licenses are selected, ensure that the licenses panel is opened
		 */
        $scope.$watch('selectedStdLicenses.size', function(newVal, oldVal) {
        	if($scope.selectedLicenses == undefined && GlobalSettingsService.loggedInUser.userName != "admin"){
        	if($scope.selectedStdLicenses != null){
        	if ($scope.selectedStdLicenses.size == 0 || !(newVal > oldVal))
        		return;	
        	}
        	toggleLicensePanel(); 
        	}if(GlobalSettingsService.loggedInUser.userName == "admin"){
        		if($scope.selectedStdLicenses != null){
                	if ($scope.selectedStdLicenses.size == 0 || !(newVal > oldVal))
                		return;	
                	}
                	toggleLicensePanel(); 
        	}
        }, true);	
		
		
		/**
		 * Observe user group selections to update the list of entities
		 * NOTE: function updateEntities has to be implemented by child object
		 */
		$scope.activeUserGroupName = ''
	    $scope.$watch('globalSettings.activeUserGroup', function(newValue, oldValue) {
	    	
	    	if (newValue == oldValue)
	    		return;
	    	
	    	if (typeof $scope.globalSettings === 'undefined')
	    		return;
	    	
			// get user group name for left side panel header
			var group = UserGroupService.getUserGroupForId( $scope.globalSettings.activeUserGroup )
			if (group)
				$scope.activeUserGroupName = UserGroupService.getUserGroupForId( $scope.globalSettings.activeUserGroup ).name;

			$scope.selectionService.deselectAll();
			
	    	$scope.updateEntities();
	    	 $scope.profileRoles=[];
	    });
	        
        $scope.$watch('globalSettings.includeSubgroupUsers', function(newValue, oldValue) {
	    	if (newValue == oldValue)
	    		return;

	    	if (typeof $scope.globalSettings === 'undefined')
	    		return;
        	
			$scope.selectionService.deselectAll();
			$scope.profileRoles=[];
			
			
        	$scope.updateEntities(); 
        });
        
        
		$scope.dateToString = function(date) {
			return dateToString(date)
		}
		
		$scope.dateToUtcString = function(date) {
			return dateToUtcString(date)
		}
		
		/**
		 * Prolong Licenses
		 * 
		 */
		
		
		
		
		$scope.synchronizeDates = true;
		$scope.expirationDate = null;
		$scope.maintenanceDate = null;
		$scope.maintenanceDays = null;
		$scope.expirationDays = null;
		$scope.stdSynchronizeDates = true;
		$scope.stdExpirationDate = null;
		$scope.stdMaintenanceDate = null;
		$scope.stdMaintenanceDays = null;
		$scope.stdExpirationDays = null;
		
		
			
		
		$scope.prolongExpirationForSelectedLicenses = function () {	
	
			$scope.expirationDate.setHours( 11, 59, 59, 0 );
			$scope.service.prolongSelectedLicenses( $scope.expirationDate, $scope.synchronizeDates ? $scope.expirationDate : null );
		}
		
		$scope.prolongMaintenanceForSelectedLicenses = function () {
			$scope.maintenanceDate.setHours( 11, 59, 59, 0 );
			$scope.service.prolongSelectedLicenses( null, $scope.maintenanceDate );
		}				
		

		$scope.prolongMaintenanceDays = function() {			
			$scope.service.prolongPeriodForSelectedLicenses( null, $scope.maintenanceDays);		}		

		$scope.prolongExpirationDays = function() {			
			$scope.service.prolongPeriodForSelectedLicenses( $scope.expirationDays, $scope.synchronizeDates ? $scope.expirationDays : null);	
		}
		$scope.changeProfileRoles = function(){			
			if($scope.selectedLicenses != null){
				$scope.selectedLicenses.forEach(function(licenses){
					licenses.productProfile.profileRoles.forEach(function(role){
						if(role.id==$scope.profileRoleSelected.id){
							$scope.profileRoleSelected=role;
						}
					});
				});
			}
			if($scope.selectedStdLicenses != null){
				$scope.selectedStdLicenses.forEach(function(licenses){
					licenses.productProfile.profileRoles.forEach(function(role){
						if(role.id==$scope.profileRoleSelected.id){
							$scope.profileRoleSelected=role;
						}
					});
				});
			}
			$scope.service.changeProfileRoleForSelectedLicenses($scope.profileRoleSelected);
		}
			
			
			
			
		
		
		
		/**
		 * Actions
		 */
        $scope.deleteSelected = function() {
        	$scope.service.deleteSelectedLicenses();
        }
		
		/**
		 * License tooltip
		 */
		$scope.tooltipToShow = null;
		$scope.setActiveTooltip = function(license) {
			
			if ($scope.tooltipToShow == license) {
				$scope.tooltipToShow = null;
				return;
			}
			
			$scope.tooltipToShow = license;
		}
		$scope.closeTooltip = function() {
			$scope.tooltipToShow = null;
		}
		
		/**
		 * User groups selection
		 */
		/**
		 * Global settings:
		 */
		$scope.selectedUserGroup = UserGroupService.getUserGroupForId($scope.globalSettings.activeUserGroup);
		$scope.usergroupfilter = null;
		
		$scope.$watch('selectedUserGroup', function() {
			if (!$scope.selectedUserGroup)
				return;
			
        	$scope.globalSettings.activeUserGroup = $scope.selectedUserGroup.id;
			$scope.selectedUserGroupPath = UserGroupService.getPath($scope.selectedUserGroup);
        })

		/**
		 * User Group drop down
		 */
		$scope.toggleShowUserGroups = function() {
			$scope.globalSettings.showUserGroups = !$scope.globalSettings.showUserGroups;
		}
		
		$scope.h = $window.innerHeight;
		
		
		$scope.slider = {
				  value: $scope.globalSettings.groupSectionHeight,
				  options: {
				    floor:45,
				    ceil: $window.innerHeight / 2,
				    hidePointerLabels: true,
				    hideLimitLabels: true
				  }
				};
		
		$scope.getListGroupMarginTop = function() {
			
			if ($scope.globalSettings.showUserGroups) {
				
				var value = 210 + $scope.globalSettings.groupSectionHeight;
				
				return {'margin-top': value +  'px'}
			}
				
			else
				return {'margin-top':'93px'}
			
		}
		

		/**
		 * Accessors
		 */
        $scope.setSelectedUserGroup = function(group) {
        	$scope.selectedUserGroup = group;
        }		
        
        
		
	}])