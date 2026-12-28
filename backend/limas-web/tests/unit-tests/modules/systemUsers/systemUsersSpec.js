describe('SystemUserController', function() {
  beforeEach(module('limasApp'));

  var $controller;
  var systemUsersServiceMock = {
		  getSystemUsers : function(callback) {callback([new SystemUser('0'), new SystemUser('1')])}
	};
  var profileServiceMock = {};
  var userGroupServiceMock = {};
    var myDialogs;
    
  var mySystemUserService;

  
  beforeEach(inject(function($rootScope, _$controller_, dialogs, SystemUserService, ProfileService, UserGroupService){
    $controller = _$controller_;
    myDialogs = dialogs;
    mySystemUserService = SystemUserService;
    confirmDialog = {
    		
    		result : {then : function(callback){ callback.call()}}
    };
    
    scope = $rootScope.$new();
    ctrl = $controller('systemUsersCtrl', {$scope: scope, 
    	dialogs : dialogs, 
    	SystemUserService : systemUsersServiceMock,
    	ProfileService : profileServiceMock, 
    	UserGroupService : userGroupServiceMock});
    
  }));

  describe('SystemUserController', function() {
	  
	  describe('should initially', function() {

	      it('retrieve the list of system users', function() {
	    	  
	    	  spyOn(systemUsersServiceMock, "getSystemUsers");
	          
	          expect(scope.systemUsers.length).toBe(2);
	      });

		  
		  it('set the sort column to userName', function() {
			  expect(scope.sortType).toEqual('userName');
		  });
	      
	      it('set the sort order to not revers', function() {
	          
	          expect(scope.sortReverse).toBe(false);
	      });
	      
	      it('have a list of 3 role filters', function() {
	          
	          expect(scope.roleFilters.length).toBe(3);
	    	  expect(scope.roleFilters[0].name).toBe('No user role');
	    	  expect(scope.roleFilters[1].name).toBe('Administrator');
	    	  expect(scope.roleFilters[2].name).toBe('Superuser');
	      });
	      
	      it('set the role filter to NONE', function() {
	          
	          expect(scope.roleFilter.name).toBe('No user role');
	      });
	      
	      
	  
	  });
	  
	  
	  it('should delete a system user', function() {

		  // prepare mock
		  systemUsersServiceMock.deleteSystemUser = function(){};
		  spyOn(systemUsersServiceMock, "deleteSystemUser")

		  spyOn(myDialogs, "confirm").and.returnValue(confirmDialog);
		  
		  // execute
		  scope.deleteSystemUser(new SystemUser());
		  
		  // verify
		  expect(systemUsersServiceMock.deleteSystemUser).toHaveBeenCalled();
		  
      });
	  
	  it('should retrieve the comma-separated list of user groups names', function() {
          
		  var sysUser = createSystemUserWithGivenName('Admin');
		  sysUser.groups.push(createUserGroupWithGivenName('Group A'));
		  sysUser.groups.push(createUserGroupWithGivenName('Group B'));
		  
		  var result = scope.getUsergroups(sysUser);
		  
          expect(result).toBe('Group A, Group B');
	  });
	  
	  it('should retrieve the comma-separated list of profile names', function() {
          
		  var sysUser = createSystemUserWithGivenName('Admin');
		  sysUser.profiles.push(createProfileWithGivenName('Profile A'));
		  sysUser.profiles.push(createProfileWithGivenName('Profile B'));
		  
		  var result = scope.getProfiles(sysUser);
		  
          expect(result).toBe('Profile A, Profile B');
	  });
	  
	  describe('with role filter', function() {
	  
		  it('should return true in case no filter is set', function() {
			  scope.roleFilter = scope.roleFilters[0];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  mySystemUserService.setAdministratorRole(sysUser);
			  
			  var result = scope.checkRoleFilter(sysUser);
			  
			  expect(result).toBe(true);
			  
		  });
		  
		  it('should return false in case the filter does not match the admin role', function() {
			  scope.roleFilter = scope.roleFilters[2];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  mySystemUserService.setAdministratorRole(sysUser);
			  
			  var result = scope.checkRoleFilter(sysUser);
			  
			  expect(result).toBe(false);
		  });
	
		  it('should return false in case the filter does match the admin role', function() {
			  scope.roleFilter = scope.roleFilters[1];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  mySystemUserService.setAdministratorRole(sysUser);
			  
			  var result = scope.checkRoleFilter(sysUser);
			  
			  expect(result).toBe(true);
		  });
	  });
	  
	  describe('with profile filter', function() {
		  
		  it('should return true in case no filter is set', function() {
			  scope.profilesFilter = [];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.profiles.push('profileA');
			  
			  var result = scope.checkProfileFilter(sysUser);
			  
			  expect(result).toBe(true);
		  });
		  
		  it('should return true in in case the filter does not match one of the admins profiles', function() {
			  scope.profilesFilter = [createProfileWithGivenName('Profile X')];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.profiles.push(createProfileWithGivenName('Profile A'));
			  sysUser.profiles.push(createProfileWithGivenName('Profile B'));
			  
			  var result = scope.checkProfileFilter(sysUser);
			  
			  expect(result).toBe(false);
		  });
		  
		  it('should return true in in case the filter does match one of the admins profiles', function() {
			  scope.profilesFilter = [createProfileWithGivenName('Profile B')];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.profiles.push(createProfileWithGivenName('Profile A'));
			  sysUser.profiles.push(createProfileWithGivenName('Profile B'));
			  
			  var result = scope.checkProfileFilter(sysUser);
			  
			  expect(result).toBe(true);
		  });

		  
	  });
	  
	  
	  describe('with userGroup filter', function() {
		  
		  it('should return true in case no filter is set', function() {
			  scope.userGroupFilter = [];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.groups.push('Group A');
			  
			  var result = scope.checkUserGroupFilter(sysUser);
			  
			  expect(result).toBe(true);
		  });
		  
		  it('should return true in in case the filter does not match one of the admins user groups', function() {
			  scope.userGroupFilter = [createUserGroupWithGivenName('id_GroupX')];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.groups.push('id_GroupA');
			  sysUser.groups.push('id_GroupB');
			  
			  var result = scope.checkUserGroupFilter(sysUser);
			  
			  expect(result).toBe(false);
		  });
		  
		  it('should return true in in case the filter does match one of the admins user groups', function() {
			  scope.userGroupFilter = [createUserGroupWithGivenName('GroupA')];
			  var sysUser = createSystemUserWithGivenName('Admin');
			  sysUser.groups.push(createUserGroupWithGivenName('GroupA'));
			  sysUser.groups.push(createUserGroupWithGivenName('GroupB'));
			  
			  var result = scope.checkUserGroupFilter(sysUser);
			  
			  expect(result).toBe(true);
		  });

		  
	  });	  
	  
//	  describe('with user group filter label ', function() {
//	  
//		  it('should set the label to default if no user group is selected', function() {
//			  scope.userGroupFilter = [];
//			  scope.$apply();
//			  
//			  expect(scope.userGroupFilterLabels).toBe('User Groups');
//			  
//		  });
//
//		  it('should set the label to the name of the selected user group (in case only one group is selected)', function() {
//			  scope.userGroupFilter = [createUserGroupWithGivenName('Group A')];
//			  scope.$apply();
//			  
//			  expect(scope.userGroupFilterLabels).toBe('Group A');
//			  
//		  });
//
//		  it('should limit the label to the name of the first selected user group (in case multiple groups are selected)', function() {
//			  scope.userGroupFilter = [createUserGroupWithGivenName('Group A'), createUserGroupWithGivenName('Group B')];
//			  scope.$apply();
//			  
//			  expect(scope.userGroupFilterLabels).toBe('Group A, ...');
//			  
//		  });
//		  
//	  });
	  
	  it('should clear all filters', function() {
		    scope.roleFilter = scope.roleFilters[1];
			scope.userNameFilter = 'name';
			scope.eMailFilter = 'mail';
			scope.firstNameFilter = 'firstName';
			scope.secondNameFilter = 'secondname';
			scope.companyFilter = 'company';
			scope.profilesFilter = [createProfileWithGivenName('profileB')]; 
			scope.userGroupFilter = [createUserGroupWithGivenName('GroupA')];
			
			scope.clearFilter();
			
			expect(scope.roleFilter).toBe(scope.roleFilters[0]);
			expect(scope.userNameFilter).toBe('');
			expect(scope.eMailFilter).toBe('');
			expect(scope.firstNameFilter).toBe('');
			expect(scope.secondNameFilter).toBe('');
			expect(scope.companyFilter).toBe('');
			expect(scope.profilesFilter.length).toBe(0);
			expect(scope.userGroupFilter.length).toBe(0);
			
			
	  });
	  
 
    
  });
});