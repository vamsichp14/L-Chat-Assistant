describe('floating licenses service', function() {
	var $scope;
	var myHttpBackend;
	var myFloatingLicenseService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, FloatingLicenseService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myFloatingLicenseService = FloatingLicenseService;
    	
	  }));
	
	it('should return all floating licenses in a user group', function () {
		// prepare test data
		var callbackInvoked = false;

		// create use groups
		var root = createUserGroupWithGivenName('root')
		var lic1 = createFloatingLicense(1, root, null, null)
		var lic2 = createFloatingLicense(2, root, null, null)
		root.floatingLicenseConfigs = [lic1, lic2];
		
		myFloatingLicenseService.getFloatingLicensesInUserGroup(root, function(result) {
	    	callbackInvoked = true
	    	expect(result.length).toBe(2);
	    	expect(result[0].id).toBe(1);
	    	expect(result[1].id).toBe(2);
	    	
	    }, null)
	    
	    expect(callbackInvoked).toBe(true);
	  });
	

	it('should create new floating licenses', function () {
		
		var callbackInvoked = false;
		
		var profile = new Profile(1, "OTX Suite", 
     			[
     			 new Role('0', 'User', 100), 
     			 new Role('1', 'Developer', 200)
     			], 
     			[
     			 	new Feature('0', 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '1.0.0'), new Version('0', '1.5.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature('1', 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature('2', 'com.kpit.otx.subB', 'OTX_SubB', [new Version('5','1.7.0'), new Version('6','2.4.0')], [])
					     ])
     			], 
     			[
     			]) 
		
		// create use groups
		var root = createUserGroupWithGivenName('root')

		// create data to return from backend
		var rootReturned = createUserGroupWithGivenName('root')
		var licenseA = createFloatingLicense(1, root, profile, profile.profileRoles[1])
		licenseA.numberOfLicenses = 10;
		licenseA.numberOfOccupiedLicenses = 0;
		licenseA.maxCheckoutTimeInHours = 24;
		rootReturned.floatingLicenseConfigs = [licenseA]
		
		
		// prepare backend
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(function () { return [200, myLimasVMService.serialize(rootReturned)];});
		
		//create floatingLicenseCheckoutConfiguration array
		var flCheckoutConfigs = [];
		var flCheckoutConfig1 = new createFloatingLicenseCheckoutConfig(1, 5);
		var flCheckoutConfig2 = new createFloatingLicenseCheckoutConfig(2, 10); 
		flCheckoutConfigs.push(flCheckoutConfig1);
		flCheckoutConfigs.push(flCheckoutConfig2);
		
		myFloatingLicenseService.createNewFloatingLicense(profile, profile.profileRoles[0], root, 10, '2016-01-02', '2016-01-03', 24, true, flCheckoutConfigs, function(userGroup) {
	    	callbackInvoked = true
	    	expect(root).not.toBe(null);
	    	expect(root).not.toBe(undefined);
	    	expect(root.floatingLicenseConfigs.length).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].productProfile.id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].numberOfLicenses).toBe(10);
	    	expect(root.floatingLicenseConfigs[0].availableForCheckout).toBe(true);
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	});			
	
	
	
	it('should update the number of a floating licenses', function () {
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
		var callbackInvoked = false;
		
		// create use groups
		var root = createUserGroupWithGivenName('root')

		var licenseA = createFloatingLicense(1, root, profile, profile.profileRoles[1])
		licenseA.numberOfLicenses = 10;
		root.floatingLicenseConfigs = [licenseA]
		
		// create data to return from backend
		var rootReturned = createUserGroupWithGivenName('root')
		var licenseAReturned = createFloatingLicense(1, rootReturned, profile, profile.profileRoles[0])
		licenseAReturned.numberOfLicenses = 20;
		rootReturned.floatingLicenseConfigs = [licenseAReturned]
		
		
		// prepare backend
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(function () { return [200, myLimasVMService.serialize(rootReturned)];});
	    
		myFloatingLicenseService.setNumberOfFloatingLicenses(licenseA, 20, function(userGroup) {
			callbackInvoked = true
	    	expect(root).not.toBe(null);
	    	expect(root).not.toBe(undefined);
	    	expect(root.floatingLicenseConfigs.length).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].productProfile.id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].numberOfLicenses).toBe(20);
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	});				

	it('should update the maximum checkout time of a floating licenses', function () {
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
		var callbackInvoked = false;
		
		// create use groups
		var root = createUserGroupWithGivenName('root')

		var licenseA = createFloatingLicense(1, root, profile, profile.profileRoles[1])
		licenseA.maxCheckoutTimeInHours = 111;
		root.floatingLicenseConfigs = [licenseA]
		
		// create data to return from backend
		var rootReturned = createUserGroupWithGivenName('root')
		var licenseAReturned = createFloatingLicense(1, rootReturned, profile, profile.profileRoles[0])
		licenseAReturned.maxCheckoutTimeInHours = 111;
		rootReturned.floatingLicenseConfigs = [licenseAReturned]
		
		
		// prepare backend
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(function () { return [200, myLimasVMService.serialize(rootReturned)];});
	    
		myFloatingLicenseService.setNumberOfFloatingLicenses(licenseA, 20, function(userGroup) {
			callbackInvoked = true
	    	expect(root).not.toBe(null);
	    	expect(root).not.toBe(undefined);
	    	expect(root.floatingLicenseConfigs.length).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].productProfile.id).toBe(1);
	    	expect(root.floatingLicenseConfigs[0].maxCheckoutTimeInHours).toBe(111);
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	});				
	
	
	it('should prolong expiration date for all selected floating licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var licenseA = createFloatingLicense(1, root, null, null)
		licenseA.expirationDate = Date.parse('2016-01-02').getTime();
		var licenseB = createFloatingLicense(2, root, null, null)
		licenseB.expirationDate = Date.parse('2016-01-02').getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(function () { return [200, myLimasVMService.serialize(licenseA)];});
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(function () { return [200, myLimasVMService.serialize(licenseB)  ];});
		
		myFloatingLicenseService.selectedFloatingLicenses.set(licenseA.id, licenseA)
		myFloatingLicenseService.selectedFloatingLicenses.set(licenseB.id, licenseB)

		var result = myFloatingLicenseService.prolongSelectedLicenses(Date.parse('2017-01-02'), null, function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myFloatingLicenseService.selectedFloatingLicenses.size).toBe(2);
		expect(dateToString(licenseA.expirationDate)).toBe('2017-01-02');
		expect(dateToString(licenseB.expirationDate)).toBe('2017-01-02');
		
	});


});