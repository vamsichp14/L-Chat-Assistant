/**
 * 
 */
angular.module('standardLicenses').

config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/standardLicenses/:expiringDateParam?:maintenanceDateParam?' , {
	    templateUrl: 'modules/standardLicenses/standardLicenses.html',
	    controller: 'standardLicensesCtrl'
	  });
	}])

	.controller('standardLicensesCtrl', ['$controller', '$rootScope', '$scope', '$log', '$routeParams', 'dialogs', 'UserGroupService', 'UserService', 'ProfileService', 'StandardLicenseService', 'GlobalSettingsService','CustomerService','StandardLicenseService',
	    function ($controller, $rootScope, $scope, $log, $routeParams, dialogs, UserGroupService, UserService, ProfileService, StandardLicenseService, GlobalSettingsService, CustomerService, StandardLicenseService) {

		// instantiate base controller
        $controller('licensesBaseCtrl', { $log:$log, $scope:$scope, $routeParams:$routeParams, dialogs:dialogs, 
        	GlobalSettingsService:GlobalSettingsService, ProfileService:ProfileService, UserGroupService:UserGroupService });
        
        $scope.service = StandardLicenseService;
        $scope.customer = null;
        
        StandardLicenseService.getStdConfigs(function(stdConfigs) {
        	 CustomerService.getCustomers( function(customers) {
             	for(var k = 0; k < customers.length; k++){
             		customers[k].standardLicenseConfigs = stdConfigs;
             		$scope.customer = customers[k];
             	}
        	 },
        	 function(errorCode) {
             	dialogs.error('Failed to get customer', getServerErrorMessage(errorCode))
     		});
        },
        function(errorCode) {
        	dialogs.error('Failed to get standard configs', getServerErrorMessage(errorCode))
	});
        
     $scope.prolongExpirationForSelectedStdLicenses = function () {				
	StandardLicenseService.prolongSelectedStdLicenses( $scope.stdExpirationDate, $scope.stdSynchronizeDates ? $scope.stdExpirationDate : null );
		}
     $scope.prolongMaintenanceForSelectedStdLicenses = function () {			
    	 StandardLicenseService.prolongSelectedStdLicenses( null, $scope.stdMaintenanceDate );
		}		
		$scope.prolongStdMaintenanceDays = function() {			
			StandardLicenseService.prolongPeriodForSelectedStdLicenses( null, $scope.stdMaintenanceDays);		}		

		$scope.prolongStdExpirationDays = function() {			
			StandardLicenseService.prolongPeriodForSelectedStdLicenses( $scope.stdExpirationDays, $scope.stdSynchronizeDates ? $scope.stdExpirationDays : null);	
		}

        $scope.applyStdFilter = function() {
        	$scope.selectionService.deselectAll();
			$scope.filterApplied = true;
        	$scope.updateStdEntities();
        }
        // base object initialization
       
        $scope.selectionService = new SelectionService(StandardLicenseService.selectedStandardLicenses);
		$scope.getAllLicenses = function(successCallback) {
			var licenses = $scope.userGroups.map(function(userGroup){
					if (userGroup.isCustomerConfig == true)
						return [];
					else
						return StandardLicenseService.getStandardLicensesInCustomer(customer); 
				}).flatten();
			successCallback( licenses );
		}        
        
		
		$scope.selectedStdLicenses = StandardLicenseService.selectedStandardLicenses;
		
		// clear selections from last view visit:
		$scope.selectedStdLicenses.clear();

		
		
		
		// reset filter settings:
		$scope.clearFilter = function () {
			
			$scope.nameFilter = '';
			
			$scope.clearLicenseFilter()
		}		

		/**
		 * Checks if a license can be shown according to
		 * the current filter settings 
		 */		
		$scope.isStdLicenseFiltered = function(license) {
			return  false;
		}		
		
		$scope.getNumOfNonFilteredStdLicenses = function(customer) {			
			return customer.standardLicenseConfigs.filter(function(license){return !$scope.isStdLicenseFiltered(license);}).length;
		}
		/**
		 * END FILTERS
		 */		

		/**
		 * Observe user editing to update the list of user groups
		 */
        $rootScope.$on('stdLicenses:edit', function(event, args) {        	
        	$scope.updateStdEntities(); 
        });
		
		/**
		 * Accessors
		 */		
		
		
		$scope.getStandardLicenses = function(customer) {
			return customer.standardLicenseConfigs.filter(function(l){return l.isFiltered != true});
		}		
 
		$scope.updateStdEntities = function() {        	
			StandardLicenseService.getStdConfigs(function(result){
    			$scope.stdConfigs = result;
    			$scope.stdConfigs.forEach(function(license) {
							license.isFiltered = !checkLicenseFilter(license, $scope.profilesFilter, $scope.expirationDateFilter, $scope.maintenanceDateFilter);
						})
    		});
        }
        
		/**
		 * END Accessors
		 */		
        		
		
		/**
		 * EDITING
		 */		

		$scope.numberOfStdLicenses = null;
		
		$scope.setNumberOfStdLicenses = function() {

			StandardLicenseService.setNumberOfStandardLicensesForSelectedLicenses($scope.numberOfStdLicenses);

		}

		/**
		 * END License editing (selected licenses)
		 */				
		
		$scope.standardMatrixUrl = "modules/standardLicenses/standardLicenseMatrix.html";	

	       /**
         * Returns license style classes according to its state
         */
        $scope.getStdLicenseColor = function(license) {
        	if (!license)
        		return '';
        	
        	if ($scope.selectedStdLicenses.has(license.id))
        		return 'standardlicense license_selected';
        	else {
        		
        		if (UserService.isLicenseExpired(license))
        			return 'standardlicense license_expired';
        		else
        			return 'standardlicense license_unselected';
        		
        	}
        }
		
		
		/**
		 * Checks if more standard licenses can be assigned to the customer:
		 * one or more profiles are available which 
		 * - are not yet assigned to the userGroup
		 * - have roles defined
		 * 
		 */
		$scope.canAddStandardLicenses = function(customer) {

			var assignedProfiles = customer.standardLicenseConfigs.map(function(license){return license.productProfile});
			var result = ProfileService.getListOfAvailableProfiles(assignedProfiles, true)

			return result.profiles.length > 0;
		}
		
		
		/**
		 * Init users
		 */
	   // $scope.updateStdEntities(); 
		
        
	}])