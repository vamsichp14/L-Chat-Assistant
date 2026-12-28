describe('FloatingLicenses controller', function() {
  
  beforeEach(module('limasApp'));

  var $controller;
  var ctrl;
  var myHttpBackend;
  var myFloatingLicenseService;
  var myLimasVMService;
  var myGlobalSettingsService;
  var groupRoot;
  var groupSubA;
  
  beforeEach(inject(function($controller, $rootScope, _$httpBackend_, LimasVMService, $log, $routeParams, UserGroupService, ProfileService, FloatingLicenseService, GlobalSettingsService) {
	  scope = $rootScope.$new();
	  myFloatingLicenseService = FloatingLicenseService;
	  myLimasVMService = LimasVMService;
	  myGlobalSettingsService = GlobalSettingsService;
	  
	  // prepare user groups:
	  myGlobalSettingsService.getSettings().activeUserGroup = 'id_ROOT'
	  groupRoot = createUserGroupWithGivenName('ROOT');
	  groupSubA = createSubUserGroupWithGivenName('SUB_A', groupRoot);
	  myLimasVMService.limasVirtualModel.userGroups = [groupRoot];
	  
	  
	  myHttpBackend = _$httpBackend_
	  myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/features').respond(200, []);
	  
	  ctrl = $controller('floatingLicensesCtrl',
	                {$scope : scope, $log:$log, $routeParams:$routeParams, UserGroupService:UserGroupService, ProfileService:ProfileService, FloatingLicenseService:FloatingLicenseService, GlobalSettingsService:GlobalSettingsService});

	  scope.$digest();
	}));
  
  it('should select all floating licenses of the currently selected user group', function() {
	  
	  var fl1 = createFloatingLicense(1, groupRoot, null, null)
	  var fl2 = createFloatingLicense(2, groupSubA, null, null)
	  
	  groupRoot.floatingLicenseConfigs = [fl1]
	  groupSubA.floatingLicenseConfigs = [fl2]
	  
	  scope.selectAll();
	  
	  expect(myFloatingLicenseService.selectedFloatingLicenses.size).toBe(1)
	  
	  // change active user group:
	  myGlobalSettingsService.getSettings().activeUserGroup = 'id_SUB_A'
	  scope.$digest();
	  
	  // expect that the selections are reseted:
	  expect(myFloatingLicenseService.selectedFloatingLicenses.size).toBe(0)
	  
  });

	
});