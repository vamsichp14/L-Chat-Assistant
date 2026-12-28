/**
 * 
 */
angular.module('dashboard').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/dashboard', {
	    templateUrl: 'modules/dashboard/dashboard.html',
	    controller: 'dashboardCtrl'
	  });
	}]).

	controller('dashboardCtrl', ['$scope', '$rootScope', '$location', 'dialogs', '$anchorScroll', 'LicenseRequestService', 'UserService', 'FloatingLicenseService', 'UserGroupService', 'ProfileService', 'LoginService','$resource', 'LimasVMService',
	    function ($scope, $rootScope, $location, dialogs, $anchorScroll, LicenseRequestService, UserService, FloatingLicenseService, UserGroupService, ProfileService, LoginService, $resource, LimasVMService) {
	
	        $scope.isAdminLoggedIn = function() {
	        	return LoginService.isAdminLoggedIn();
	        }
	        
	        $scope.isSuperuserLoggedIn = function() {
	        	return LoginService.isSuperuserLoggedIn();
	        }
			
	        $scope.dateToString = function(date) {
	        	if (date)
	        		return dateToString(date)
	        	else
	        		return ''
	        }
	        
	        $scope.dateToUtcString = function(date) {
	        	if (date)
	        		return dateToUtcString(date)
	        	else
	        		return ''
	        }
	        
	        $rootScope.$on('requests:edit', function(event, args) {
	        	getPendingLicenseRequestsPaginated($scope.pagination.currentPendingLicenses);
	        })
	        
	        /**
	         * Pagination init parameters
	         */
	        $scope.itemsPerRequestsPage = 5;
	        $scope.itemsPerOldRequestsPage = 5;
	        $scope.itemsPerLicensesPage = 5;
	        $scope.itemsPerFloatingLicensesConfigPage = 5;
	        $scope.itemsPerFloatingLicensesPage = 5;
	        
	        $scope.pagination = {
	            currentPendingLicenses: 0,
	            currentProcessedLicenses :0,
	            currentExpiringLicenses:0,
	            currentExpiringFloatingLicensesConfig:0,
	            currentExpiringFloatingLicenses:0
	        };
	
	        /**
	         * Pending license requests
	         */
	        $scope.licenseRequestList = [];
	        $scope.totalPendingLicenseRequests = 0;
	        
	        $scope.pendingPageChanged = function(newPage) {
	        	$scope.pagination.currentPendingLicenses = newPage;
	        	getPendingLicenseRequestsPaginated($scope.pagination.currentPendingLicenses);
	        };
	
			function getPendingLicenseRequestsPaginated(page){
				LicenseRequestService.getPendingLicenseRequestsPaginated(page, $scope.itemsPerRequestsPage, function(result) {
	    				$scope.licenseRequestList = [];
						 $scope.totalPendingLicenseRequests = result.totalElements;
						 list = result.content;
						 list.forEach(function(request) {
								this.add(  createUiRequest(request)  );
							}, $scope.licenseRequestList)
	    		});
			}
			
			$scope.sortTypePR = 'name'; // set the default sort type
			$scope.sortReversePR  = false;  // set the default sort order
			$scope.searchLicenseRequest   = '';     // set the default search/filter term
			
		    $scope.notProcessedRequestFilter = function(uiRequest) {
		    	return uiRequest.status == 'Placed';
		    }
			
		    
			/**
			 * Processed license requests
			 */
	        $scope.processedlicenseRequestList = [];
			$scope.totalProcessedLicenseRequests = 0;
	
	        $scope.processedPageChanged = function(newPage) {
	        	$scope.pagination.currentProcessedLicenses = newPage;
	        	getProcessedLicenseRequestsPaginated($scope.pagination.currentProcessedLicenses);
	        };
	        	
			function getProcessedLicenseRequestsPaginated(page){
				LicenseRequestService.getProcessedLicenseRequestsPaginated(page, $scope.itemsPerOldRequestsPage, function(result) {
	    				$scope.processedlicenseRequestList = [];
						 $scope.totalProcessedLicenseRequests = result.totalElements;
						 list = result.content;
						 list.forEach(function(request) {
								this.add(  createUiRequest(request)  );
							}, $scope.processedlicenseRequestList)
	    		});
			}
			
		    $scope.showLicenseRequestHistory = false;
	
			$scope.sortTypeOR = 'name'; // set the default sort type
			$scope.sortReverseOR  = false;  // set the default sort order
			$scope.searchOldLicenseRequests   = '';     // set the default search/filter term
			
		    $scope.processedRequestFilter = function(uiRequest) {
		    	return uiRequest.status != 'Placed';
		    }
		    
			$scope.displayLicenseRequestHistory = function(){
				if($scope.showLicenseRequestHistory){
					getProcessedLicenseRequestsPaginated($scope.pagination.currentProcessedLicenses);
				}
			}
	    		
			/**
			 * License requests status
			 */
			$scope.getStatus = function(request) {
				if (request.processedOn == null)
					return 'Placed';
				else if (request.enabled) 
					return 'Processed';
				else 
					return 'Deleted';				
			}        
	        
	        if ( $location.url() == '/dashboard') {
	        	getPendingLicenseRequestsPaginated($scope.pagination.currentPendingLicenses);
	        }
			
	        /**
	         * Create pending and processed license request UI
	         */
	        function createUiRequest(request) {
	
				var name = '';
				if (request.firstName) {
					name = request.firstName;
					if  (request.lastName)
						name = name + ' ' + request.lastName;
				}
				else {
					name =  request.lastName;
				}
				
				var reasonofRequest ='';
				if(request.reasonofRequest == 1){
					reasonofRequest = 'ORDER_NUMBER';
				}else if(request.reasonofRequest == 2){
					reasonofRequest = 'TRIAL_LICENSE';
				}else if(request.reasonofRequest == 3){
					reasonofRequest = 'SYSTEM_CHANGED';
				}else if(request.reasonofRequest == 4){
					reasonofRequest = 'OTHER_REQUEST';
				}
	
				return {
					id: request.id,
					name: name,
					password: request.password,
					firstName: request.firstName,
					lastName: request.lastName,
					featureName: request.featureName ? request.featureName : '',
					featureVersion: request.featureVersion ? request.featureVersion : '',
					email: request.email,
					company: request.company,
					local: request.local,	
					hardwareId: request.hardwareId,				
					receivedOn: dateToString(request.receivedOn),
					contact: request.contact ? request.contact : '',
					processed: request.systemUser ? request.systemUser.userName : '',
					processedOn: request.processedOn ? dateToString(request.processedOn) : '',
					status: $scope.getStatus(request)
				}
			}
	        
	        /**
	         * Delete license request
	         */
			$scope.deleteRequest = function(uiRequest) {
				
				var dlg = dialogs.confirm("Delete license request", "Confirm to delete license request '" 
						+ uiRequest.email 
						+ "'");
				
				dlg.result.then(function(btn){
					LicenseRequestService.deleteRequest(uiRequest, function(result) {
						// refresh UI:
						getPendingLicenseRequestsPaginated($scope.pagination.currentPendingLicenses);
					},
					function(errorMessage) {
						dialogs.error('Failed to delete license request from server', getServerErrorMessage(errorMessage));
					});
				});
			}

			/**
			 * Expiring user licenses
			 */
	        $scope.licenses = updateUserLicensesList($scope.pagination.currentExpiringLicenses);
	        $scope.sortTypeEL = 'name'; // set the default sort type
			$scope.sortReverseEL  = false;  // set the default sort order
			$scope.expiringDate   = Date.today().add(30).days();     // set the default date filter term
			$scope.expiringDate.setHours( 11, 59, 59, 0 );
			$scope.optionDate = 'optionExpiration';
			$scope.searchExpiringLicenses = '';
			$scope.totalExpiringLicenses = 0;
			
			$scope.$watchGroup(['expiringDate','optionDate'], function() {
				updateUserLicensesList($scope.pagination.currentExpiringLicenses);
			})
	
	        function updateUserLicensesList(page) {
				$scope.licenses = [];
	        	
	        	if ( $location.url() != '/dashboard')
	        		return;
	
	        	if (!$scope.optionDate || !$scope.expiringDate) {
	        		return;
	        	}

	        	UserService.getExpiringLicensesPaginated(
	        			page, 
	        			$scope.itemsPerLicensesPage,
	        			$scope.optionDate == 'optionExpiration',
	        			$scope.expiringDate,
	        			function(result){ 

	        				$scope.licenses = [];
	        				if(result.totalElements != undefined){
	        				$scope.totalExpiringLicenses = result.totalElements;
	        				licenses = result.content;

	        				licenses.forEach(function(license) {
	        					this.add(  createUiLicense(license)  );
	        					console.log(license);
	        				}, $scope.licenses);	
	        				}
	        			}
	        	);
	        	
	        }
			
			$scope.expiredLicensesPageChanged = function(newPage) {
	        	$scope.pagination.currentExpiringLicenses = newPage;
	        	updateUserLicensesList($scope.pagination.currentExpiringLicenses);
	        };
		        	
			function createUiLicense(license) {
				return {
					name: license.user.firstName + ' ' + license.user.lastName,
	 				profile:license.productProfile.name,
					expirationDate: dateToUtcString(license.expirationDate),
					maintenanceDate: dateToUtcString(license.maintenanceDate),						
					email: license.user.email,
					company: license.user.company,
					local: license.local,
					hardwareId: license.hardwareId.hardwareId,
					id: license.id
				}
			}
			
			/**
			 * Expiring floating licenses configs
			 */
	        $scope.floatingLicenseConfigurations = updateFloatingLicenseConfigList($scope.pagination.currentExpiringFloatingLicensesConfig);
	        $scope.sortTypeFlConfig = 'group'; // set the default sort type
			$scope.sortReverseFlConfig  = false;  // set the default sort order
			$scope.expiringDateFlConfig   = Date.today().add(30).days();     // set the default date filter term
			$scope.expiringDateFlConfig.setHours( 11, 59, 59, 0 );
			$scope.optionDateFlConfig = 'optionExpiration';
			$scope.searchExpiringFloatingLicenseConfig = '';
			$scope.totalExpiringFloatingLicenseConfig = 0;
			
			$scope.$watchGroup(['expiringDateFlConfig','optionDateFlConfig'], function() {
				updateFloatingLicenseConfigList($scope.pagination.currentExpiringFloatingLicensesConfig);
			})
			
	        function updateFloatingLicenseConfigList(page) {
	        	$scope.floatingLicenseConfigurations = [];
	        	
	        	if ( $location.url() != '/dashboard') {
	        		return;
	        	}
	        	
	        	if (!$scope.optionDateFlConfig || !$scope.expiringDateFlConfig) {
	        		return;
	        	}
	        	
	        	FloatingLicenseService.getExpiringFloatingLicenseConfigsPaginated(
	        			page, 
	        			$scope.itemsPerFloatingLicensesConfigPage,
	        			$scope.optionDateFlConfig == 'optionExpiration',
	        			$scope.expiringDateFlConfig,
	        			function(result){ 
	        				$scope.floatingLicenseConfigurations = [];

	        				$scope.totalExpiringFloatingLicenseConfig = result.totalElements;
	        				floatingLicenseConfigs = result.content;

	        				floatingLicenseConfigs.forEach(function(floatingLicenseConfig) {
	        					this.add(  createUiFloatingLicenseConfig(floatingLicenseConfig)  );
	        				}, $scope.floatingLicenseConfigurations)       						
	        			}
	        	);
	        }
	        
			$scope.expiringFloatingLicenseConfigsPageChanged = function(newPage) {
	        	$scope.pagination.currentExpiringFloatingLicensesConfig = newPage;
	        	updateFloatingLicenseConfigList($scope.pagination.currentExpiringFloatingLicensesConfig);
	        };
	        
			function createUiFloatingLicenseConfig(floatingLicenseConfig) {
				return {
					group: floatingLicenseConfig.group.name,
	 				profile:floatingLicenseConfig.productProfile.name,
					expirationDate:  dateToUtcString(floatingLicenseConfig.expirationDate),
					maintenanceDate: dateToUtcString(floatingLicenseConfig.maintenanceDate),
					id: floatingLicenseConfig.id,
					email: floatingLicenseConfig.systemUser.email
				}
			}
			
			$scope.getUserGroupName = function(userGroupID) {
				return UserGroupService.getUserGroupForId(userGroupID).name;
			}
			
			/**
			Expiring floating licenses
			 */
	        $scope.floatingLicense = updateFloatingLicenseList($scope.pagination.currentExpiringFloatingLicenses);
	        $scope.sortTypeflicense = 'userId'; // set the default sort type
			$scope.sortReverseflicense  = false;  // set the default sort order
			$scope.expiringDateflicense = Date.today().add(30).days();     // set the default date filter term
			$scope.expiringDateflicense.setHours( 11, 59, 59, 0 ); 
			$scope.optionDateflicense = 'optionExpiration';
			$scope.searchExpiringFloatingLicenses = '';
			$scope.totalExpiringFloatingLicenses = 0;
			
			$scope.$watchGroup(['expiringDateflicense','optionDate'], function() {
				updateFloatingLicenseList($scope.pagination.currentExpiringFloatingLicenses);
			})
	
			function updateFloatingLicenseList(page) {
				$scope.floatingLicenses = [];


				if ( $location.url() != '/dashboard') {
					return;
				}

				if (!$scope.optionDateflicense || !$scope.expiringDateflicense){
					return;
				}

				FloatingLicenseService.getExpiringFloatingLicensePaginated(


						page, 
						$scope.itemsPerFloatingLicensesPage,
						$scope.optionDateflicense == 'optionExpiration',
						$scope.expiringDateflicense,
						function(result){ 
							$scope.floatingLicenses = [];
							if(result.totalElements != undefined){
							$scope.totalExpiringFloatingLicenses = result.totalElements;
							var tempfloatingLicenses = result.content;

							tempfloatingLicenses.forEach(function(floatingLicense) {
								this.add(  createUiFloatingLicense(floatingLicense)  );
							}, $scope.floatingLicenses)
						}
						}
				);


			}
			
			$scope.expiringFloatingLicensesPageChanged = function(newPage) {
	        	$scope.pagination.currentExpiringFloatingLicenses = newPage;
	        	updateFloatingLicenseList($scope.pagination.currentExpiringFloatingLicenses);
	        };
		        	
			function createUiFloatingLicense(floatingLicense) {
				return {
					userId: floatingLicense.userId,
	 				profile:floatingLicense.productProfile.name,
					expirationDate: dateToString(floatingLicense.expiringOn),
					createdDate: dateToString(floatingLicense.createdOn),						
					hardwareId: floatingLicense.hardwareId,
					profileRole: floatingLicense.profileRole.name	
				}
			}
	
	        /**
	         * Anchor jumping
	         */
	        $scope.gotoLocation = function(anchor) {
	            // set the location.hash to the id of
	            // the element you wish to scroll to.
	            $location.hash(anchor);
	
	            // call $anchorScroll()
	            $anchorScroll();
	          };
	          
	         $scope.jumpToUserLicensesView = function(view) {
	        	 if ($scope.optionDate == 'optionExpiration')
	        	   	 $location.path('userLicenses/').search({expiringDateParam: $scope.expiringDate.toString('yyyy-MM-dd'), includeSubgroupUsers: 'true'});
	        	 else
	        		 $location.path('userLicenses/').search({maintenanceDateParam: $scope.expiringDate.toString('yyyy-MM-dd'), includeSubgroupUsers: 'true'});
	         }
	         
	         $scope.jumpToFloatingLicensesView = function(view) {
	        	 if ($scope.optionDateFlConfig == 'optionExpiration')
	        	   	 $location.path('floatingLicenses/').search({expiringDateParam: $scope.expiringDateFlConfig.toString('yyyy-MM-dd'), includeSubgroupUsers: 'true'});
	        	 else
	        		 $location.path('floatingLicenses/').search({maintenanceDateParam: $scope.expiringDateFlConfig.toString('yyyy-MM-dd'), includeSubgroupUsers: 'true'});
	         }
         
 
	         // Logic for extending expiring licenses
	         var UsersResource = $resource($rootScope.CONFIG.BACKEND_URL + 'users/', {}, {update: {method: 'PUT'}});	         
	         $scope.license;
	         $scope.expirationDate;
	         $scope.expirationDays;
	         $scope.maintenanceDate;
	         $scope.maintenanceDays;
	         $scope.synchronizeDates = true;

	         $scope.setExpiringLicense = function(license) {
	        	 $scope.license = license;
	        	 UserService.getUserByMail($scope.license.email, function(user) {
	        		 $scope.user =  user;
	        		 $scope.oldUser = user;
	        	 });
	        	 document.getElementById('editExpiringLicenseModalBody').style.display = "block";
	         } 

	         $scope.prolongExpirationForSelectedLicenses = function () {
	        	 $.each($scope.user.licenses, function(index, license){
	        		 if(license.id == $scope.license.id){
	        			 $scope.expirationDate.setHours( 11, 59, 59, 0 );
	        			 $scope.maintenanceDate = $scope.synchronizeDates ? $scope.expirationDate : null;
	        			 license = prolongSelectedLicenses(license, $scope.expirationDate, $scope.maintenanceDate);
	        			 return false;
	        		 }	
	        	 });
	        	 updateUser($scope.user, $scope.oldUser);
	        	 // Updating modal dates
	        	 $scope.license.expirationDate = dateToUtcString($scope.expirationDate);
	        	 if($scope.maintenanceDate){
	        		 $scope.license.maintenanceDate = dateToUtcString($scope.maintenanceDate);
	        	 }
	         }

	         $scope.prolongMaintenanceForSelectedLicenses = function () {
	        	 $.each($scope.user.licenses, function(index, license){
	        		 if(license.id == $scope.license.id){
	        			 $scope.maintenanceDate.setHours( 11, 59, 59, 0 );
	        			 license = prolongSelectedLicenses(license, null, $scope.maintenanceDate);
	        			 return false;
	        		 }
	        	 });
	        	 updateUser($scope.user, $scope.oldUser);
	        	 // Updating modal dates
	        	 $scope.license.maintenanceDate = dateToUtcString($scope.maintenanceDate);
	         }

	         $scope.prolongMaintenanceDays = function() {
	        	 $.each($scope.user.licenses, function(index, license){
	        		 if(license.id == $scope.license.id){
	        			 license = prolongPeriodForSelectedLicenses(license, null, $scope.maintenanceDays);
	        			 return false;
	        		 }
	        	 });
	        	 updateUser($scope.user, $scope.oldUser);
	        	 // Updating modal dates
	        	 $scope.license.maintenanceDate = dateToUtcString(new Date($scope.license.maintenanceDate).addDays($scope.maintenanceDays));
	         }

	         $scope.prolongExpirationDays = function() {
	        	 $.each($scope.user.licenses, function(index, license){
	        		 if(license.id == $scope.license.id){
	        			 $scope.maintenanceDays = $scope.synchronizeDates ? $scope.expirationDays : null;
	        			 license = prolongPeriodForSelectedLicenses(license, $scope.expirationDays, $scope.maintenanceDays);
	        			 return false;
	        		 }
	        	 });
	        	 updateUser($scope.user, $scope.oldUser);
	        	 // Updating modal dates
	        	 $scope.license.expirationDate = dateToUtcString(new Date($scope.license.expirationDate).addDays($scope.expirationDays));
	        	 if($scope.maintenanceDays) {
	        		 $scope.license.maintenanceDate = dateToUtcString(new Date($scope.license.maintenanceDate).addDays($scope.maintenanceDays));
	        	 }
	         }

	         function updateUser(newObj, oldObj) {
	        	 LimasVMService.updateObject(oldObj, newObj, 'user ' + oldObj.userName, UsersResource);
	         }
	         
	         // Logic for extending expiring floating license configurations
	         
	         var UsersGroupResource = $resource($rootScope.CONFIG.BACKEND_URL + 'usergroups/', {}, {update: {method: 'PUT'}});
	         $scope.licenseDetails;
	         
	         $scope.setExpiringFLConfig = function(license) {
	        	 $scope.licenseDetails = license;
	        	 LimasVMService.getObject("Find group by name", $rootScope.CONFIG.BACKEND_URL + 'usergroups/' + $scope.licenseDetails.group, function(group){
	        		 $scope.group = group;
	        		 $scope.oldGroup = group; 
	        	 });
	        	 document.getElementById('editExpiringFloatingLicenseConfigModalBody').style.display = "block";
	         }
	         
	     	$scope.prolongExpirationForSelectedFLConfig = function () {
	    		$.each($scope.group.floatingLicenseConfigs, function(index, floatingLicense){
	    			if(floatingLicense.id == $scope.licenseDetails.id){
	    				$scope.expirationDate.setHours( 11, 59, 59, 0 );
	    				$scope.maintenanceDate = $scope.synchronizeDates ? $scope.expirationDate : null;
	    				floatingLicense = prolongSelectedLicenses(floatingLicense, $scope.expirationDate, $scope.maintenanceDate);
	    				return false;
	    			}	
	    		});
	    		updateGroup($scope.group, $scope.oldGroup);
	    		// Updating modal dates
	    		$scope.licenseDetails.expirationDate = dateToUtcString($scope.expirationDate);
	    		if($scope.maintenanceDate){
	    			$scope.licenseDetails.maintenanceDate = dateToUtcString($scope.maintenanceDate);
	    		}
	    	}

	    	$scope.prolongMaintenanceForSelectedFLConfig = function () {
	    		$.each($scope.group.floatingLicenseConfigs, function(index, floatingLicense){
	    			if(floatingLicense.id == $scope.licenseDetails.id){
	    				$scope.maintenanceDate.setHours( 11, 59, 59, 0 );
	    				floatingLicense = prolongSelectedLicenses(floatingLicense, null, $scope.maintenanceDate);
	    				return false;
	    			}
	    		});
	    		updateGroup($scope.group, $scope.oldGroup);
	    		// Updating modal dates
	    		$scope.licenseDetails.maintenanceDate = dateToUtcString($scope.maintenanceDate);
	    	}

	    	$scope.prolongFLMaintenanceDays = function() {
	    		$.each($scope.group.floatingLicenseConfigs, function(index, floatingLicense){
	    			if(floatingLicense.id == $scope.licenseDetails.id){
	    				floatingLicense = prolongPeriodForSelectedLicenses(floatingLicense, null, $scope.maintenanceDays);
	    				return false;
	    			}
	    		});
	    		updateGroup($scope.group, $scope.oldGroup);
	    		// Updating modal dates
	    		$scope.licenseDetails.maintenanceDate = dateToUtcString(new Date($scope.licenseDetails.maintenanceDate).addDays($scope.maintenanceDays));
	    	}

	    	$scope.prolongFLExpirationDays = function() {
	    		$.each($scope.group.floatingLicenseConfigs, function(index, floatingLicense){
	    			if(floatingLicense.id == $scope.licenseDetails.id){
	    				$scope.maintenanceDays = $scope.synchronizeDates ? $scope.expirationDays : null;
	    				floatingLicense = prolongPeriodForSelectedLicenses(floatingLicense, $scope.expirationDays, $scope.maintenanceDays);
	    				return false;
	    			}
	    		});
	    		updateGroup($scope.group, $scope.oldGroup);
	    		// Updating modal dates
	    		$scope.licenseDetails.expirationDate = dateToUtcString(new Date($scope.licenseDetails.expirationDate).addDays($scope.expirationDays));
	    		if($scope.maintenanceDays) {
	    			$scope.licenseDetails.maintenanceDate = dateToUtcString(new Date($scope.licenseDetails.maintenanceDate).addDays($scope.maintenanceDays));
	    		}
	    	}
	    	
	         function updateGroup(newGroup, oldGroup) {
	        	 LimasVMService.updateObject(oldGroup, newGroup, 'Group ' + $scope.oldGroup.userName, UsersGroupResource);
	         }
	         	         
	         // Common functionalities for expiring licenses and floating license configuration
	         function prolongSelectedLicenses(license, expirationDate, maintenanceDate) {
	        	 if (expirationDate  != null) 
	        		 license.expirationDate = new Date(expirationDate).getTime();
	        	 if (maintenanceDate != null) 
	        		 license.maintenanceDate = maintenanceDate.getTime();
	        	 return license;
	         }

	         function prolongPeriodForSelectedLicenses(license, expirationDays, maintenanceDays) {
	        	 if (expirationDays  != null) 
	        		 license.expirationDate = new Date(license.expirationDate).addDays(expirationDays).getTime();
	        	 if (maintenanceDays != null) 
	        		 license.maintenanceDate = new Date(license.maintenanceDate).addDays(maintenanceDays).getTime();
	        	 return license;
	         }
	}]);