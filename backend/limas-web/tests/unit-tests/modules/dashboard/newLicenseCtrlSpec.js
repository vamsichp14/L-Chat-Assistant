describe('NewLicense controller', function() {
  
  beforeEach(module('limasApp'));

  var $controller;
  var ctrl;
  var myLimasVMService;
  
  beforeEach(inject(function($controller, $rootScope, _LimasVMService_, _dialogs_, _LicenseRequestService_, _ProfileService_, _UserGroupService_, _GlobalSettingsService_, _UserService_) {
	  scope = $rootScope.$new();

	  dialogs = _dialogs_
	  LicenseRequestService = _LicenseRequestService_
	  ProfileService = _ProfileService_
	  UserGroupService = _UserGroupService_
	  GlobalSettingsService = _GlobalSettingsService_ 
	  UserService = _UserService_
	  myLimasVMService = _LimasVMService_
	  
	  ctrl = $controller('newLicenseCtrl',
	                {$scope : scope, dialogs: dialogs, LicenseRequestService: LicenseRequestService, ProfileService: ProfileService, 
		  					UserGroupService: UserGroupService, GlobalSettingsService: GlobalSettingsService, UserService: UserService});

	  scope.$digest();
	}));
  
  

	it('should create a profile configuration and remove the profile from the list of selectable profiles', function() {
		
		var userGroups = 
			[
	   		  new UserGroup('1', "Default", "No comment", 0, null, [], true)
			]; 

		
		myLimasVMService.limasVirtualModel.userGroups = [userGroups]
		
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

		scope.profiles = [profile]
		scope.selectedProfile = profile
		scope.selectedRole = profile.profileRoles[1];
		scope.selectedExpiration = Date.parse('2016-01-02')
		scope.selectedMaintenance = Date.parse('2016-01-03')
		
		scope.addProfileSetting();
		
		expect(scope.configuredProfileSettings.length).toBe(1);
		expect(scope.profiles.length).toBe(0);
		
		
	});


});