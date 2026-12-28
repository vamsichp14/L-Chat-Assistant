describe('user service', function() {
	var $scope;
	var myHttpBackend;
	var myUserService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, UserService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myUserService = UserService;
    	
	  }));
	
	it('should return all users in a user group', function () {
		// prepare test data
		var callbackInvoked = false;

		// create use groups
		var root = createUserGroupWithGivenName('root')
		var subA = createSubUserGroupWithGivenName('subA', root)
		var subB = createSubUserGroupWithGivenName('subB', root)

		myLimasVMService.limasVirtualModel.userGroups = [root];

		// create users to return from backend
		var userC = myLimasVMService.serialize(createUserWithGivenName('userC', subB))
		var userD = myLimasVMService.serialize(createUserWithGivenName('userD', subB))
		
		// prepare backend
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/users/g/id_subB').respond(function () { return [200, [userC,userD]];});
	    
	    myUserService.getUsersInUserGroup(subB.id, function(result) {
	    	callbackInvoked = true
	    	expect(   result.length).toBe(2);
	    	expect(result[0].userName).toBe('userC');
	    	expect(result[1].userName).toBe('userD');
	    	
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(myLimasVMService.limasVirtualModel.users.get(subB.id)).not.toBe(null);
	    expect(myLimasVMService.limasVirtualModel.users.get(subB.id)).not.toBe(undefined);
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should return all users in a user group tree', function () {
		// prepare test data
		var callbackInvoked = false;

		// create use groups
		var root = createUserGroupWithGivenName('root')
		var subA = createSubUserGroupWithGivenName('subA', root)
		var subB = createSubUserGroupWithGivenName('subB', root)

		myLimasVMService.limasVirtualModel.userGroups = [root];

		// create users to return from backend
		var userA = myLimasVMService.serialize(createUserWithGivenName('userA', root))
		var userB = myLimasVMService.serialize(createUserWithGivenName('userB', subA))
		var userC = myLimasVMService.serialize(createUserWithGivenName('userC', subB))
		var userD = myLimasVMService.serialize(createUserWithGivenName('userD', subB))
		
		// prepare backend
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/users/g/id_root').respond(function () { return [200, [userA]];});
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/users/g/id_subA').respond(function () { return [200, [userB]];});
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/users/g/id_subB').respond(function () { return [200, [userC,userD]];});
	    
	    myUserService.getUsersInUserGroupTree(root.id, function(result) {
	    	callbackInvoked = true
	    	expect(   result.length).toBe(4);
	    	expect(result[0].userName).toBe('userA');
	    	expect(result[1].userName).toBe('userB');
	    	expect(result[2].userName).toBe('userC');
	    	expect(result[3].userName).toBe('userD');
	    	
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should delete a user', function () {
		// prepare test data
		var callbackInvoked = false;

		// create use groups
		var root = createUserGroupWithGivenName('root')
		var subA = createSubUserGroupWithGivenName('subA', root)
		var subB = createSubUserGroupWithGivenName('subB', root)

		myLimasVMService.limasVirtualModel.userGroups = [root];

		// create users
		var userC = createUserWithGivenName('userC', subB)
		var userD = createUserWithGivenName('userD', subB)

		myLimasVMService.limasVirtualModel.users.set(subB.id, [userC, userD])
		
		// prepare backend
		myHttpBackend.expect('DELETE', 'http://localhost:8080/limas/api/users/id_userC').respond(function () { return [200, ''];});
	    
	    myUserService.deleteUser(userC, function(result) {
	    	callbackInvoked = true
	    	
	    	 expect(myLimasVMService.limasVirtualModel.users.get(subB.id).length).toBe(1);
	    	expect(myLimasVMService.limasVirtualModel.users.get(subB.id)[0].userName).toBe('userD');
	    	
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });		
	
	it('should move a user', function () {
		// prepare test data
		var callbackInvoked = false;

		// create use groups
		var root = createUserGroupWithGivenName('root')
		var subA = createSubUserGroupWithGivenName('subA', root)
		var subB = createSubUserGroupWithGivenName('subB', root)

		myLimasVMService.limasVirtualModel.userGroups = [root];

		// create users
		var userC = createUserWithGivenName('userC', subB)
		var userCSerialized = myLimasVMService.serialize( createUserWithGivenName('userC', root) )

		// prepare backend
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, userCSerialized  ];});
	    
	    myUserService.updateUser(root, userC, userC, function(result) {
	    	callbackInvoked = true
	    	
	    	expect(result.userName).toBe('userC');
	    	expect(result.group.name).toBe('root');
	    	
	    	
	    }, null)
	    
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should return a user license for a given profile and hw id', function () {
		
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

		var profile2 = new Profile(2, "OTX Suite", 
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

		
		var userA = myLimasVMService.serialize(createUserWithGivenName('userA', null))
		createUserLicense(userA, 1, 'hardwareId_1', profile, profile.profileRoles[0])
		createUserLicense(userA, 2, 'hardwareId_2', profile2, profile.profileRoles[0])
		
		var result = myUserService.findLicense(userA, 2, 'hardwareId_2')
		
		expect(result).not.toBe(null)
		expect(result).not.toBe(undefined)
		expect(result.id).toBe(userA.licenses[1].id)
	});
	
	
	it('should delete all selected licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var userA = createUserWithGivenName('userA', root)
		createUserLicense(userA, 1, 'hardwareId_1', null, null)
		createUserLicense(userA, 2, 'hardwareId_2', null, null)

		var userB = createUserWithGivenName('userB', root)
		createUserLicense(userB, 3, 'hardwareId_3', null, null)
		createUserLicense(userB, 4, 'hardwareId_4', null, null)

		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userA)  ];});
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userB)  ];});
		
		
		myUserService.selectedLicenses.set(userA.licenses[1].id, userA.licenses[1])
		myUserService.selectedLicenses.set(userB.licenses[0].id, userB.licenses[0])
		
		var result = myUserService.deleteSelectedLicenses(function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myUserService.selectedLicenses.size).toBe(0);
		expect(userA.licenses.length).toBe(1);
		expect(userA.licenses[0].id).toBe(1);
		expect(userB.licenses.length).toBe(1);
		expect(userB.licenses[0].id).toBe(4);
		
	});
	
	it('should prolong expiration date for all selected licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var userA = createUserWithGivenName('userA', root)
		var license = createUserLicense(userA, 1, 'hardwareId_1', null, null)
		license.expirationDate = Date.parse('2016-01-02').getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userA)  ];});
		
		
		myUserService.selectedLicenses.set(license.id, license)

		var result = myUserService.prolongPeriodForSelectedLicenses(10, null, function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myUserService.selectedLicenses.size).toBe(1);
		expect(userA.licenses.length).toBe(1);
		expect(dateToString(userA.licenses[0].expirationDate)).toBe('2016-01-12');
		
	});
	
	it('should prolong maintenance date for all selected licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var userA = createUserWithGivenName('userA', root)
		var license = createUserLicense(userA, 1, 'hardwareId_1', null, null)
		license.maintenanceDate = Date.parse('2016-01-02').getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userA)  ];});
		
		
		myUserService.selectedLicenses.set(license.id, license)

		var result = myUserService.prolongPeriodForSelectedLicenses(null, 10, function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myUserService.selectedLicenses.size).toBe(1);
		expect(userA.licenses.length).toBe(1);
		expect(dateToString(userA.licenses[0].maintenanceDate)).toBe('2016-01-12');
		
	});	
	
	it('should set new expiration date for all selected licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var userA = createUserWithGivenName('userA', root)
		var license = createUserLicense(userA, 1, 'hardwareId_1', null, null)
		license.expirationDate = Date.parse('2016-01-02').getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userA)  ];});
		
		
		myUserService.selectedLicenses.set(license.id, license)

		var result = myUserService.prolongSelectedLicenses(Date.parse('2017-01-02'), null, function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myUserService.selectedLicenses.size).toBe(1);
		expect(userA.licenses.length).toBe(1);
		expect(dateToString(userA.licenses[0].expirationDate)).toBe('2017-01-02');
		
	});	
	
	it('should set new maintenance date for all selected licenses', function () {
		
		var callbackInvoked = false;
		
		var root = createUserGroupWithGivenName('root')
		var userA = createUserWithGivenName('userA', root)
		var license = createUserLicense(userA, 1, 'hardwareId_1', null, null)
		license.expirationDate = Date.parse('2016-01-02').getTime();
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, myLimasVMService.serialize(userA)  ];});
		
		
		myUserService.selectedLicenses.set(license.id, license)

		var result = myUserService.prolongSelectedLicenses(Date.parse('2017-01-02'), null, function() {
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
    
		expect(callbackInvoked).toBe(true);
		expect(myUserService.selectedLicenses.size).toBe(1);
		expect(userA.licenses.length).toBe(1);
		expect(dateToString(userA.licenses[0].expirationDate)).toBe('2017-01-02');
		
	});
	
	it('should create new licenses for each hw id of a user', function () {
		
		var callbackInvoked = false;
		
		var profile = new Profile("1", "OTX Suite", 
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
		var userA = createUserWithGivenName('userA', root)
		userA.hardwareIds.push(new HardwareID('hardwareId_1', 'hardwareId_1'))
		userA.hardwareIds.push(new HardwareID('123456', '123456'))
		
		var userAReturned = createUserWithGivenName('userA', root)
		var license = createUserLicense(userAReturned, 1, 'hardwareId_1', profile, profile.profileRoles[1])
		license.expirationDate = '2017-01-02'
		license.maintenanceDate = '2017-01-03'
		var license1 = createUserLicense(userAReturned, 2, '123456', profile, profile.profileRoles[1])
		license1.expirationDate = '2017-01-02'
		license1.maintenanceDate = '2017-01-03'
		
		userAReturned =	myLimasVMService.serialize(userAReturned)
//			console.log(JSON.stringify(userAReturned))
			
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/users').respond(function () { return [200, userAReturned  ];});
		
//		user, profile, role, expiration, maintenance, successCallback, errorCallback
		
		var result = myUserService.createUserLicense(userA, profile, profile.profileRoles[1], Date.parse('2017-01-02'), Date.parse('2017-01-03'),  function(data) {
//			console.log(JSON.stringify(data))
			callbackInvoked = true;
		})
		
		myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		expect(userA.licenses.length).toBe(2);

		expect(userA.licenses[0].expirationDate).toBe('2017-01-02');
		expect(userA.licenses[0].maintenanceDate).toBe('2017-01-03');
		expect(userA.licenses[0].productProfile.id).toBe('1');
		expect(userA.licenses[0].hardwareId.hardwareId).toBe('hardwareId_1');
		
		expect(userA.licenses[1].expirationDate).toBe('2017-01-02');
		expect(userA.licenses[1].maintenanceDate).toBe('2017-01-03');
		expect(userA.licenses[1].productProfile.id).toBe('1');
		expect(userA.licenses[1].hardwareId.hardwareId).toBe('123456');		

		
	});			
	
	it('should check if a license is expired', function () {
		var userAReturned = createUserWithGivenName('userA', null)
		var license = createUserLicense(userAReturned, 1, 'hardwareId_1', null, null)
		license.expirationDate = '2015-01-02'
		license.maintenanceDate = '2015-01-03'
			
		var result = myUserService.isLicenseExpired(license);
		expect(result).toBe(true)
			
	});
	
	it('should return the assigned licenses of a user', function () {
		
		var profile1 = new Profile("1", "OTX Suite", 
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
		
		var profileCopy = new Profile("1", "OTX Suite", 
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
		
		
		var userA = createUserWithGivenName('userA', null)
		var license1 = createUserLicense(userA, 1, 'hardwareId_1', profile1, profile1.profileRoles[0])
		var license2 = createUserLicense(userA, 1, 'hardwareId_1', profileCopy, profileCopy.profileRoles[0])
			
		var result = myUserService.getAssignedProfiles(userA);
		expect(result.length).toBe(1)
			
	});
	
	
	
	
});