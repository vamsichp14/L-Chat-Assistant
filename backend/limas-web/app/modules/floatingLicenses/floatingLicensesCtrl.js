/**
 * 
 */
angular.module('floatingLicenses').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/floatingLicenses/:expiringDateParam?:maintenanceDateParam?:includeSubgroupUsers?', {
	    templateUrl: 'modules/floatingLicenses/floatingLicenses.html',
	    controller: 'floatingLicensesCtrl'
	  });
	}])

	.controller('floatingLicensesCtrl', ['$controller', '$rootScope', '$scope', '$log', '$routeParams', 'dialogs', 'UserGroupService', 'UserService', 'ProfileService', 'FloatingLicenseService', 'GlobalSettingsService',
	    function ($controller, $rootScope, $scope, $log, $routeParams, dialogs, UserGroupService, UserService, ProfileService, FloatingLicenseService, GlobalSettingsService) {

		// instantiate base controller
        $controller('licensesBaseCtrl', { $log:$log, $scope:$scope, $routeParams:$routeParams, dialogs:dialogs, 
        	GlobalSettingsService:GlobalSettingsService, ProfileService:ProfileService, UserGroupService:UserGroupService });

        // base object initialization
        $scope.service = FloatingLicenseService;
        $scope.selectionService = new SelectionService(FloatingLicenseService.selectedFloatingLicenses);
		$scope.getAllLicenses = function(successCallback) {
			var licenses = $scope.userGroups.map(function(userGroup){
					if (userGroup.isCustomerConfig == true)
						return [];
					else
						return FloatingLicenseService.getFloatingLicensesInUserGroup(userGroup); 
				}).flatten();
			successCallback( licenses );
		}        
        
		
		$scope.selectedLicenses = FloatingLicenseService.selectedFloatingLicenses;
		// clear selections from last view visit:
		$scope.selectedLicenses.clear();

		
		
		/**
		 * GROUP FILTERS
		 */
		$scope.nameFilter = '';
		$scope.userGroupFilter = {id:0, name:'All user groups'};
		$scope.userGroupFilters = [{id:0, name:'All user groups'}, {id:1, name:'With floating licenses'}, {id:2, name:'W/o floating licenses'}];		
		
		// reset filter settings:
		$scope.clearFilter = function () {
			
			$scope.nameFilter = '';
			$scope.userGroupFilter = {id:0, name:'All user groups'};
			$scope.clearLicenseFilter()
		}
		
		
		function checkGroupLicenseFilter(userGroup) {
			
			if (userGroup.floatingLicenseConfigs.length == 0) {
				if (($scope.profilesFilter.length > 0 || $scope.expirationDateFilter != null || $scope.maintenanceDateFilter != null))
					return false;
				else
					return true;
			}
			
			return $scope.getNumOfNonFilteredLicenses(userGroup) > 0;
			
		}
		
		function checkUserGroupFilter(userGroup) {
			
			switch($scope.userGroupFilter.id) {
        	case 0: // all
        		return true;      		
        	case 1: // with licenses
        		return $scope.getNumOfNonFilteredLicenses(userGroup) > 0;
           	case 2: // w/o licenses
           		return $scope.getNumOfNonFilteredLicenses(userGroup) == 0;
            		
        	}
			return false;
		}

		/**
		 * Checks if a license can be shown according to
		 * the current filter settings 
		 */		
		$scope.isLicenseFiltered = function(license) {
			return  license.isFiltered;
		}		
		
		
		$scope.getNumOfNonFilteredLicenses = function(userGroup) {
			
			return userGroup.floatingLicenseConfigs.filter(function(license){return !$scope.isLicenseFiltered(license);}).length;
		}
		/**
		 * END FILTERS
		 */		

		/**
		 * Observe user editing to update the list of user groups
		 */
        $rootScope.$on('usergroups:licenses:edit', function(event, args) {
        	if (typeof $scope.globalSettings === 'undefined')
	    		return;

        	$scope.updateEntities(); 
        });
		
		/**
		 * Accessors
		 */		
		$scope.userGroups = [];
		$scope.getUserGroup = function(userGroup) {
			var path = UserGroupService.getPath(userGroup);
			if (path.length == 1)
				return [];
			else
				return path.map(function(group){return group.name}).first(path.length - 1);
		} // do not show the user group itself
		
		$scope.getFloatingLicenses = function(userGroup) {
			return userGroup.floatingLicenseConfigs.filter(function(l){return l.isFiltered != true});
		}
		
 
		$scope.updateEntities = function() {
    		if (!$scope.globalSettings.activeUserGroup)
    			return;
        	
    		$scope.userGroups = [UserGroupService.getUserGroupForId($scope.globalSettings.activeUserGroup)];
    		
        	if ($scope.globalSettings.includeSubgroupUsers)
        		$scope.userGroups = UserGroupService.getUserGroupsInUserGroupTree($scope.userGroups[0]);
        	

			// filter user groups
			$scope.userGroups = $scope.userGroups.filter(function(group) {
				if (!checkWordFilter(group, 'name', $scope.nameFilter))
					return false;
				if (!checkUserGroupFilter(group))
					return false;
				
				if (!checkGroupLicenseFilter(group))
					return false;	


				return true;
			})

			// filter licenses: set isFilteredFlag
			$scope.userGroups.map(function(g){return g.floatingLicenseConfigs}).flatten().forEach(function(license) {
							license.isFiltered = !checkLicenseFilter(license, $scope.profilesFilter, $scope.expirationDateFilter, $scope.maintenanceDateFilter);
						})

        }
        
		/**
		 * END Accessors
		 */		
        

		
		
		
		/**
		 * EDITING
		 */		

		$scope.numberOfLicenses = null;
		
		$scope.setNumberOfLicenses = function() {

			FloatingLicenseService.setNumberOfFloatingLicensesForSelectedLicenses($scope.numberOfLicenses);

		}

		$scope.maxCheckoutTime = null;
		
		$scope.setMaxCheckoutTime = function() {
			FloatingLicenseService.setMaxCheckoutTimeForSelectedLicenses($scope.maxCheckoutTime);

		}
		/**
		 * Activate/deactivate the floating license
		 */
		$scope.toggleActiveState = function(userGroup) {userGroup.enabled = !userGroup.enabled;}

		
		/**
		 * END License editing (selected licenses)
		 */		
		
		/**
		 * Toggle matrix:
		 */		
		$scope.profilesOnTop = true;
		$scope.toggleMatrix = function() {
			$scope.profilesOnTop = !$scope.profilesOnTop;
			if ($scope.profilesOnTop)
				$scope.matrixUrl = "modules/floatingLicenses/licenseMatrix.html";
			else
				$scope.matrixUrl = "modules/floatingLicenses/licenseMatrix_hwid.html";
		}
		
		$scope.matrixUrl = "modules/floatingLicenses/licenseMatrix.html";
		/**
		 * END Toggle matrix:
		 */	
		

	       /**
         * Returns license style classes according to its state
         */
        $scope.getLicenseColor = function(license) {
        	if (!license)
        		return '';
        	
        	if ($scope.selectedLicenses.has(license.id))
        		return 'floatinglicense license_selected';
        	else {
        		
        		if (UserService.isLicenseExpired(license))
        			return 'floatinglicense license_expired';
        		else
        			return 'floatinglicense license_unselected';
        		
        	}
        }
		
		
		/**
		 * Checks if more floating licenses can be assigned to the userGroup:
		 * one or more profiles are available which 
		 * - are not yet assigned to the userGroup
		 * - have roles defined
		 * 
		 */
		$scope.canAddFloatingLicenses = function(userGroup) {

			var assignedProfiles = userGroup.floatingLicenseConfigs.map(function(license){return license.productProfile});
			var result = ProfileService.getListOfAvailableProfiles(assignedProfiles, true)

			return result.profiles.length > 0;
		}
		
		
		/**
		 * Init users
		 */
	    $scope.updateEntities(); 
		
        
	}])