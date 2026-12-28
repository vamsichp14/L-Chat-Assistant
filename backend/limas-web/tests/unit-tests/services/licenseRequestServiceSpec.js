describe('license request service', function() {
	var $scope;
	var myHttpBackend;
	var myLicenseRequestService;
	var myLimasVMService;
	var myLoginService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(module('limasApp', function ($provide) {
		$provide.value('LoginService', { getLoggedInUser : function(){ return {name: 'test_user'};  }});
		}));
	
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, LicenseRequestService, LoginService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myLicenseRequestService = LicenseRequestService;
    	
	  }));
	
	

	it('should mark a license request as deleted', function () {
		
		var request = createLicenseRequestByName('test');
		
		var requestReturned = createLicenseRequestByName('test');
		requestReturned.systemUser = {name: 'user'};
		requestReturned.enabled = false;
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/request').respond(200, requestReturned);
		var callbackInvoked = false;
		
		myLicenseRequestService.deleteRequest(request, function(result){
			callbackInvoked = true;
			expect(request.systemUser.name).toBe('user')
			expect(request.enabled).toBe(false)
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
		
	});
	
	it('should mark a license request as processed', function () {
		
		var request = createLicenseRequestByName('test');

		var requestReturned = createLicenseRequestByName('test');
		requestReturned.systemUser = {name: 'user'};
		requestReturned.enabled = true;
		requestReturned.processedOn = Date.today().getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/request').respond(200, requestReturned);
		var callbackInvoked = false;
		
		myLicenseRequestService.markRequestAsProcessed(request, function(result){
			callbackInvoked = true;
			expect(request.systemUser.name).toBe('user')
			expect(request.enabled).toBe(true)
			expect(request.processedOn).not.toBe(undefined)
			expect(request.processedOn).not.toBe(null)
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});	
	
	it('should create a new license - user exists', function () {
		var callbackInvoked = false;
		
		// prepare test data
		var profile = new Profile(1, "OTX Suite", 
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
		
		var root = createUserGroupWithGivenName('root')
		var userA = myLimasVMService.serialize(createUserWithGivenName('userA', root))
		
		// create license request
		var request = createLicenseRequestByName('test');
		var profileSetting = { profile:profile, role:profile.profileRoles[1], expirationDate: Date.parse('2016-01-02') , maintenanceDate: Date.parse('2016-01-02') }
		
		
		var userAReturned = createUserWithGivenName('userA', root)
		var license = createUserLicense(userAReturned, 1, 'hardwareId_1', profile, '1')
		license.expirationDate = '2017-01-02'
		license.maintenanceDate = '2017-01-03'
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userAReturned)  ];});
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/request').respond(function () {return [200,request]});
		
		
		myLicenseRequestService.createNewLicenses(userA, request, root, [profileSetting], function(result){
			callbackInvoked = true;
			expect(userA.licenses[0].expirationDate).toBe('2017-01-02');
			expect(userA.licenses[0].maintenanceDate).toBe('2017-01-03');
			expect(userA.licenses[0].productProfile.id).toBe(1);
			expect(userA.licenses[0].hardwareId.hardwareId).toBe('hardwareId_1');
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});
	
	it('should create a new license - user does not exist', function () {
		var callbackInvoked = false;
		
		// prepare test data
		var profile = new Profile(1, "OTX Suite", 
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
		
		var root = createUserGroupWithGivenName('root')

		// create license request
		var request = createLicenseRequestByName('test');
		var profileSetting = { profile:profile, role:profile.profileRoles[1], expirationDate: Date.parse('2016-01-02') , maintenanceDate: Date.parse('2016-01-02') }
		
		// we expect 3 calls: one to create the user, one to create the license and one to mark the request as processed
		var userAReturned = createUserWithGivenName('userA', root)

		var userAWithLicenseReturned = createUserWithGivenName('userA', root)
		var license = createUserLicense(userAWithLicenseReturned, 1, 'hardwareId_1', profile, '1')
		license.expirationDate = '2017-01-02'
		license.maintenanceDate = '2017-01-03'
			
			
		myHttpBackend.expect('POST', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userAReturned)  ];});
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userAWithLicenseReturned)  ];});
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/request').respond(200, null);
		
		myLicenseRequestService.createNewLicenses(null, request, root, [profileSetting], function(result){
			callbackInvoked = true;
			
			expect(result.group.id).toBe(root.id);
			expect(result.licenses[0].expirationDate).toBe('2017-01-02');
			expect(result.licenses[0].maintenanceDate).toBe('2017-01-03');
			expect(result.licenses[0].productProfile.id).toBe(1);
			expect(result.licenses[0].hardwareId.hardwareId).toBe('hardwareId_1');
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});	
	

	
});