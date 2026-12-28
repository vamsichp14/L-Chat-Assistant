/**
 * 
 */
angular.module('systemUsers').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/systemUsers', {
	    templateUrl: 'modules/systemUsers/systemUsers.html',
	    controller: 'systemUsersCtrl'
	  });
	}]).

	controller('systemUsersCtrl', ['$scope', '$rootScope', 'dialogs', 'SystemUserService', 'ProfileService', 'UserGroupService','sharedIDService',
	    function ($scope, $rootScope, dialogs, SystemUserService, ProfileService, UserGroupService,sharedIDService) {

		$scope.systemUsers = undefined;
		
		function getSystemUsers() {
			SystemUserService.getSystemUsers(function(admins){
				$scope.systemUsers = admins;
				sharedIDService.setSharedDataSysUser($scope.systemUsers);
			},
			function(errorMessage) {
				dialogs.error('Error','Failed to request system users from server\n' + errorMessage);
			});
		}
		
		$scope.profileList = [];
		ProfileService.getProfiles(function(profileList){
			$scope.profileList = profileList;
		});
		
		getSystemUsers();
		
		$rootScope.$on('systemusers:edit', function(event, args) {
			getSystemUsers();
        })
		

		$scope.sortType = 'userName'; // set the default sort type
		$scope.sortReverse  = false;  // set the default sort order
		
		$scope.getRoleName = function(systemUser) {
			if (systemUser.systemUserRole.name === 'ADMIN_USER')
				return 'Administrator';
			else
				return 'Superuser'
		}
		
		$scope.deleteSystemUser = function(systemUser) {
			
			var dlg = dialogs.confirm("Delete system user", "Confirm to delete system user '" + systemUser.firstName + " " +  systemUser.lastName + "'")
			dlg.result.then(function(btn){
				SystemUserService.deleteSystemUser(systemUser, function(){
					getSystemUsers();
				},
				function(errorMessage) {
					dialogs.error('Error', getServerErrorMessage(errorMessage));
				});
			});
			
		}
				
		$scope.getUsergroups = function(user) {
			return user.groups.map(function(group){return group.name;}).join(', ');
		}

		$scope.getProfiles = function(user) {
			return user.profiles.map(function(profile){
				if(profile.name == null || profile.name.length == 0){
						return $scope.profileList.find(function(p){
							return p.id == profile.id}).name
				}else{
					return profile.name;
				}				
			}).join(', ');
		}	
		
		
		/**
		 * FILTERS
		 */
		$scope.roleFilters = [{id:1, name: 'No role filter'}, {id:2, name: 'Administrator'}, {id:3, name: 'Superuser'}];
		$scope.roleFilter = {id:1, name: 'No role filter'}; 
		
		$scope.userNameFilter = '';
		$scope.eMailFilter = '';
		$scope.firstNameFilter = '';
		$scope.secondNameFilter = '';
		$scope.companyFilter = '';		
		$scope.userGroupFilter = []; $scope.groupfilter = null; // needed only by directive userGroups
		$scope.profilesFilter = []; 

		$scope.checkRoleFilter = function(systemuser) {
			
			if ($scope.roleFilter.id == $scope.roleFilters[1].id){
				return SystemUserService.isAdministrator(systemuser);
			}
			else if ($scope.roleFilter.id == $scope.roleFilters[2].id){
				return SystemUserService.isSuperuser(systemuser);
			}	
			
			return true;
		}		
		
		$scope.checkProfileFilter = function(superuser) {
			if ($scope.profilesFilter.length == 0)
				return true;
			
			return $scope.profilesFilter.some(function(profileFiltered){ return superuser.profiles &&
																				superuser.profiles.some(function(profile){
																					return profile.id == profileFiltered.id}) } );
		}		
		
		
		$scope.checkUserGroupFilter = function(systemuser) {
			if ($scope.userGroupFilter.length == 0)
				return true;

			return $scope.userGroupFilter.some(function(groupFiltered){ return systemuser.groups && 
																				systemuser.groups.some(function(group){
																					return group.id == groupFiltered.id}) } );
		}		
		
		
		// reset filter settings:
		$scope.clearFilter = function () {
			
			// user filter
			$scope.roleFilter = {id:1, name: 'No role filter'}; 
			$scope.userNameFilter = '';
			$scope.eMailFilter = '';
			$scope.firstNameFilter = '';
			$scope.secondNameFilter = '';
			$scope.companyFilter = '';
			$scope.profilesFilter = []; 
			$scope.userGroupFilter = [];
		}				
	}]);