describe('UserLicenses controller', function() {
  
  beforeEach(module('limasApp'));

  var $controller;
  var ctrl;
  var myHttpBackend;
  var myUserLicenseService;
  var myLimasVMService;
  var myGlobalSettingsService;
  
  beforeEach(inject(function($controller, $rootScope, _$httpBackend_, LimasVMService, $log, $routeParams, dialogs, GlobalSettingsService, ProfileService, UserService, UserGroupService) {
	  scope = $rootScope.$new();
	  myLimasVMService = LimasVMService;
	  myGlobalSettingsService = GlobalSettingsService;
	  myUserLicenseService = UserService
	  
	  //prepare profile:
	  var profile = new Profile("otx.suite", "OTX Suite", 
   			[
   			 new Role('0', 'User', 100), 
   			 new Role('1', 'Developer', 200)
   			], 
   			[
   			 	new Feature('com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('1.5.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature('com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature('com.kpit.otx.subB', 'OTX_SubB', [new Version('1','1.7.0'), new Version('6','2.4.0')], [])
					     ])
   			], 
   			[
   			]) 	  
	  
	  myLimasVMService.limasVirtualModel.profiles = [profile];
	  
	  // prepare user groups:
	  myGlobalSettingsService.getSettings().activeUserGroup = 'id_ROOT'
	  var groupRoot = createUserGroupWithGivenName('ROOT');
	  var groupSubA = createSubUserGroupWithGivenName('SUB_A', groupRoot);
	  myLimasVMService.limasVirtualModel.userGroups = [groupRoot];
	  
	  // prepare users:
	  var userA = createUserWithGivenName('userA', groupRoot)
	  var license = createUserLicense(userA, 1, 'hardwareId_1', profile, profile.profileRoles[1])
	  license.expirationDate = Date.parse('2016-04-1').getTime()
	  license.maintenanceDate = Date.parse('2016-04-1').getTime()
	  
	  var userB = createUserWithGivenName('userB', groupSubA)
	  var license2 = createUserLicense(userB, 2, 'hardwareId_2', profile, profile.profileRoles[0])
	  license2.expirationDate = Date.parse('2016-04-1').getTime()
	  license2.maintenanceDate = Date.parse('2016-04-1').getTime()
	    
	  myLimasVMService.limasVirtualModel.users.set('id_ROOT', [userA]);
	  myLimasVMService.limasVirtualModel.users.set('id_SUB_A', [userB]);
	  
	  
	  myHttpBackend = _$httpBackend_
//	  myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/profiles').respond(200, []);
	  
//	  myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/features').respond(200, []);
	  
	  ctrl = $controller('userLicensesCtrl',
	                {$log:$log, $rootScope:$rootScope, $scope: scope, $routeParams:$routeParams, dialogs:dialogs, GlobalSettingsService:GlobalSettingsService, ProfileService:ProfileService,
		  						UserService:UserService, UserGroupService:UserGroupService});

	  scope.$digest();
	}));
  
  it('should select all user licenses of the currently selected user group', function() {

	  scope.selectAll();
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)

  });
  
  it('should deselect all user licenses because of a date filter', function() {

	  scope.selectAll();
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)
	  
	  scope.expirationDateFilter = Date.parse('2016-02-01')
	  scope.$digest();
	  
	  expect(myUserLicenseService.selectedLicenses.size).toBe(0)
  });  


  it('should deselect all user licenses because of a new active group', function() {

	  scope.selectAll();
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)
	  
	  // change active user group:
	  myGlobalSettingsService.getSettings().activeUserGroup = 'id_SUB_A'
	  scope.$digest();
	  
	  // expect that the selections are reseted:
	  expect(myUserLicenseService.selectedLicenses.size).toBe(0)
  });  
  

  it('should keep all selected user licenses in case the "includeSubgroupUsers" option is set ', function() {

	  scope.selectAll();
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)
	  
	  // change includeSubgroupUsers setting:
	  myGlobalSettingsService.getSettings().includeSubgroupUsers = true
	  scope.$digest();
	  
	  // expect that the selections are reseted:
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)
  });
  
  it('should remove selected user licenses in case the "includeSubgroupUsers" option is removed ', function() {

	  myGlobalSettingsService.getSettings().includeSubgroupUsers = true
	  scope.$digest();
	  scope.selectAll();
	  expect(myUserLicenseService.selectedLicenses.size).toBe(2)
	  
	  // change includeSubgroupUsers setting:
	  myGlobalSettingsService.getSettings().includeSubgroupUsers = false
	  scope.$digest();
	  
	  
	  // expect that the selections are reseted:
	  expect(myUserLicenseService.selectedLicenses.size).toBe(1)
  });    
  
  
});