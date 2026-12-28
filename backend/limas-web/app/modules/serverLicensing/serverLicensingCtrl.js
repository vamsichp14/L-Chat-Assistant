/**
 * 
 */
angular.module('serverLicensing').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/serverLicensing', {
	    templateUrl: 'modules/serverLicensing/serverLicensing.html',
	    controller: 'serverLicensingCtrl'
	  });
	}]).

	controller('serverLicensingCtrl', ['$controller', '$scope', '$rootScope', '$log', '$routeParams', 'UserGroupService', 'ProfileService', 'FloatingLicenseService', 'StandardLicenseService', 'GlobalSettingsService', 'ServerLicensingService','dialogs','SystemUserService','sharedIDService',
	    function ($controller, $scope, $rootScope, $log, $routeParams, UserGroupService, ProfileService, FloatingLicenseService, StandardLicenseService, GlobalSettingsService, ServerLicensingService, dialogs, SystemUserService,sharedIDService) {

		// extend standardLicensesCtrl
	    angular.extend(this, $controller('standardLicensesCtrl', {$scope: $scope, $log: $log, $routeParams: $routeParams, UserGroupService: UserGroupService, ProfileService: ProfileService, StandardLicenseService: StandardLicenseService, GlobalSettingsService: GlobalSettingsService}));
			// extend floatingLicensesCtrl
		    angular.extend(this, $controller('floatingLicensesCtrl', {$scope: $scope, $log: $log, $routeParams: $routeParams, UserGroupService: UserGroupService, ProfileService: ProfileService, FloatingLicenseService: FloatingLicenseService, GlobalSettingsService: GlobalSettingsService}));

			// clear selections from last view visit:
			$scope.selectedLicenses.clear();
			$scope.selectedStdLicenses.clear();
			$scope.customers = undefined;
			
			function getCustomers() {
				ServerLicensingService.getCustomers(function(customers){
					$scope.customers = customers;
					sharedIDService.setCustData($scope.customers);
				
					
					$scope.customers.filter(function(customer){return customer.userGroup}).forEach(function(customer) {
						// get user group for id, get system user for id and get floating licenses, get standard licenses
						if (customer.userGroup) {
							if (customer.systemUserId) { 
								SystemUserService.getSystemUserByID(customer.systemUserId, function(result) {
									 customer.systemUser = result;
								})
							}
							for(var i=0; i<customer.userGroup.length; i++){
								var userGroup = UserGroupService.getUserGroupForId(customer.userGroup[i].id);
								customer.userGroup[i] = userGroup;
								FloatingLicenseService.getFloatingLicensesInUserGroup( userGroup);								
							}
							StandardLicenseService.getStandardLicensesInCustomer(customer);
						}						
					})					
				},
				function(errorMessage) {
					dialogs.error('Failed to request customers from server',getServerErrorMessage(errorMessage));
				});
			}
			
			getCustomers();
			
			
//			$rootScope.$on('customer:edit', function(event, updatedCustomer) {
//				// get user group for id, get system user for id and get floating licenses
//				if (updatedCustomer.userGroupId) {
//					updatedCustomer.userGroup = UserGroupService.getUserGroupForId(updatedCustomer.userGroupId);
//						
//					if (updatedCustomer.systemUserId) {
//						SystemUserService.getSystemUserByID(updatedCustomer.systemUserId, function(result) {
//							updatedCustomer.systemUser = result;
//						})
//					} 
//					
//					FloatingLicenseService.getFloatingLicensesInUserGroup( updatedCustomer.userGroup)
//					
//				}
//			});
			
			
			/**
			 * Filter
			 */
			$scope.customerNameFilter = '';
			
			$scope.clearFilter = function () {
				
				$scope.customerNameFilter = '';
				$scope.profilesFilter = []; 
				$scope.expirationDateFilter = '';
				$scope.maintenanceDateFilter = '';
			}
			

			/**
			 * End Filter
			 */
			
			
			/**
			 * Select all licenses which can be shown due to the current filter settings
			 */
			$scope.selectAll = function() {
				
				// iterate over user licenses
				$scope.customers.map(function(customer){return customer.userGroup}).forEach(function(userGroup){
					
					FloatingLicenseService.getFloatingLicensesInUserGroup(userGroup, function(licenses) {
						
						licenses.forEach(function(license) {
							// check if the license is currently filtered out
							if ($scope.isLicenseFiltered(license))
								return;
							
							if ($scope.selectedLicenses.has(license.id)) 
								return; // if license is already selected: continue

							$scope.selectedLicenses.set(license.id, license);
						})
						
						
					})
                    StandardLicenseService.getStandardLicensesInCustomer(customer, function(licenses) {
						
						licenses.forEach(function(license) {
							// check if the license is currently filtered out
							if ($scope.isLicenseFiltered(license))
								return;
							
							if ($scope.selectedStdLicenses.has(license.id)) 
								return; // if license is already selected: continue

							$scope.selectedStdLicenses.set(license.id, license);
						})
						
						
					})
			
				});				
			}
			
			$scope.deleteCustomer = function(customer) {
				var dlg = dialogs.confirm("Delete customer", "Confirm to delete customer '" + customer.name + "'")
				dlg.result.then(function(btn){
					ServerLicensingService.deleteCustomer(customer, function(){
						getCustomers();
					},
					function(errorMessage) {
						dialogs.error('Failed to delete customer',getServerErrorMessage(errorMessage));
					});
				});
			}
			
			$scope.verifyCustomerSystemUser = function(customer) {
				ServerLicensingService.verifyCustomerSystemUser(customer)
			}
			
			$scope.getServerType = function(customer) {
				if (customer.isFullLicense == true)
					return "Full License";
				else if (customer.isHybrid == true)
					return "Hybrid";
				else
					return "Standard";
			}
			
			$scope.isLicenseFiltered = function(license) {
				return false;
			}
			
			
	}]);