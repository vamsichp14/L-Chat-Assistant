describe('profile service', function() {
	var $scope;
	var myHttpBackend;
	var myProfileService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, ProfileService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myProfileService = ProfileService;
    	
	  }));
	
	
	it('should create profile authorizations for new roles', function () {
		
		// prepare test data: 2 roles and 3 features
		// -> expect 6 profile authorizations
		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100), 
     			 new Role('1', 'Developer', 200)
     			], 
     			[
     			 	new Feature(0, 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature(1, 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature(2, 'com.kpit.otx.subB', 'OTX_SubB', [new Version('1','1.7.0'), new Version('6','2.4.0')], [])
					     ])
     			], 
     			[
     			]) 
		
  	  	// execute test
		var result = myProfileService.checkProfileAuthorizations(profile); 
		
		
		// verify
  	  	expect(result).not.toBeNull()
  	  	expect(result.profileAuthorizations).not.toBeNull()
  	  	expect(result.profileAuthorizations.length).toBe(6)
  	  	
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 0}).length).toBe(2)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 1}).length).toBe(2)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 2}).length).toBe(2)
  	  	
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.profileRoleId == '0'}).length).toBe(3)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.profileRoleId == '1'}).length).toBe(3)
  	  	
  	  	
  	  	expect(result.profileAuthorizations[0].productProfileId).toBe('otx.suite')
  	  	expect(result.profileAuthorizations[1].productProfileId).toBe('otx.suite')
  	  	expect(result.profileAuthorizations[2].productProfileId).toBe('otx.suite')
  	  	expect(result.profileAuthorizations[3].productProfileId).toBe('otx.suite')
  	  	expect(result.profileAuthorizations[4].productProfileId).toBe('otx.suite')
  	  	expect(result.profileAuthorizations[5].productProfileId).toBe('otx.suite')

	});
	

	it('should remove profile authorizations for deleted roles', function () {
		
		// prepare test data
		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100) 
     			], 
     			[
     			 	new Feature(0, 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature(1, 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature(2, 'com.kpit.otx.subB', 'OTX_SubB', [new Version('5','1.7.0'), new Version('6','2.4.0')], [])
					     ])
     			], 
     			[
     			 new ProfileAuthorization(0, '1', '0'),
     			 new ProfileAuthorization(1, '4', '0'),
     			 new ProfileAuthorization(2, '6', '0'),
     			 new ProfileAuthorization(0, '2', '1'),
     			 new ProfileAuthorization(1, '4', '1'),
     			 new ProfileAuthorization(2, '6', '1'),
     			]) 
		
  	  	// execute test
		var result = myProfileService.checkProfileAuthorizations(profile); 
		
		
		// verify
  	  	expect(result).not.toBeNull()
  	  	expect(result.profileAuthorizations).not.toBeNull()
  	  	expect(result.profileAuthorizations.length).toBe(3)
  	  	
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 0}).length).toBe(1)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 1}).length).toBe(1)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.featureId == 2}).length).toBe(1)
  	  	
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.profileRoleId == '0'}).length).toBe(3)
  	  	expect(result.profileAuthorizations.filter(function(pa){return pa.profileRoleId == '1'}).length).toBe(0)
  	  	

	});


	it('should return a profile authorization for a given profie, feature and role', function () {
		// prepare test data
		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100) 
     			], 
     			[
     			 	new Feature(0, 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature(1, 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature(2, 'com.kpit.otx.subB', 'OTX_SubB', [new Version('5','1.7.0'), new Version('6','2.4.0')], [])
					     ])
     			], 
     			[
     			 new ProfileAuthorization(0, '1', '0'),
     			 new ProfileAuthorization(1, '4', '0'),
     			 new ProfileAuthorization(2, '6', '0'),
     			 new ProfileAuthorization(0, '2', '1'),
     			 new ProfileAuthorization(1, '4', '1'),
     			 new ProfileAuthorization(2, '6', '1'),
     			]) 
		
		var result = myProfileService.getProfileAuthorization(profile, profile.features[0].children[1], profile.profileRoles[0]);
		
		expect(result).not.toBe(null)
		expect(result).not.toBe(undefined)
		expect(result.featureId).toBe(2)
		expect(result.profileRoleId).toBe('0')
		expect(result.featureVersionId).toBe('6')
		
	});
	
	it('should return a role for a given profie and roleID', function () {
		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100) ,
     			new Role('1', 'Dev', 200)
     			], 
    			[], 
     			[]) 
		
		var result = myProfileService.getRole(profile, '1');
		
		expect(result).not.toBe(null)
		expect(result).not.toBe(undefined)
		expect(result.name).toBe('Dev')
	});
	
	it('should automatically create profile authorizations for queried profiles', function () {
		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100) 
     			], 
     			[
     			 	new Feature(0, 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('1.5.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature(1, 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature(2, 'com.kpit.otx.subB', 'OTX_SubB', [new Version('1','1.7.0'), new Version('6','2.4.0')], [])
					     ])
     			], 
     			[
     			]) 

		// create a profile context object:
		var context = { productProfile: profile, assignedUserCount: 0, assignedLicenseCount: 0, assignedFloatingLicenseCount: 0 };
		
		
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/profiles').respond(200, [context]);
		var callbackInvoked = false;
		
		myProfileService.getProfiles(function(profiles){
			callbackInvoked = true;
			expect(profiles.length).toBe(1);
			expect(profiles[0].profileAuthorizations.length).toBe(3);
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});
	
	
	it('should return a profile from cache if available', function () {
		var profileInCache = new Profile("1", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100) 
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

		var callbackInvoked = false;
		
		myLimasVMService.limasVirtualModel.profiles= []
		myLimasVMService.limasVirtualModel.profiles.push(profileInCache)
		
		myProfileService.getProfileForID('1', function(profile){
			callbackInvoked = true;
			expect(profile).not.toBe(null);
			expect(profile).not.toBe(undefined);
			expect(profile.id).toBe('1');
			
		}, null)
		
		expect(callbackInvoked).toBe(true);
		
	});	
	
	it('should return a list of available profiles', function () {
		
		myLimasVMService.limasVirtualModel.profiles= []
		
		
		var profile1 = new Profile(1, "Profile 1", [new Role(11, 'User 1', 100)]);
		var profile2 = new Profile(1, "Profile 2", [new Role(22, 'User 2', 100)]);
		var profile3 = new Profile(1, "Profile 3", [new Role(33, 'User 3', 100)]);
		
		myLimasVMService.limasVirtualModel.profiles.push(profile1)
		myLimasVMService.limasVirtualModel.profiles.push(profile2)
		myLimasVMService.limasVirtualModel.profiles.push(profile3)
		
		var preselectedProfiles = [profile2];
		
		var listOfAlreadyUsedProfiles;
		var selectedProfile;
		var selectedRole
		
		var result = myProfileService.getListOfAvailableProfiles(preselectedProfiles)
		
		expect(result.profiles.length).toBe(2)
		expect(result.selectedProfile.id).toBe(1)
		expect(result.selectedRole.id).toBe(11)
		
	});
	
	
});