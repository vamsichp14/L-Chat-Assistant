describe('login service', function() {
	var $scope;
	var myHttpBackend;
	var myLoginService;
	var myLimasVMService;
	var myCookieStore;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, _$cookies_, LimasVMService, LoginService){

		$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myLoginService = LoginService;
    	myCookieStore = _$cookies_;
    	
	  }));
	
	
	it('should authenticate a user', function () {
		
		var credentials = new Credentials('user_name', 'password')
		
		var sysUser = createSystemUserWithGivenName('user_name')
		var sysUserReturned = createSystemUserWithGivenName('user_name')
		sysUserReturned.password = '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8'
	
		
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/sysusers/user_name').respond(200, sysUserReturned);
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/usergroups').respond(200, []);
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/profiles').respond(200, []);
		
		
		var callbackInvoked = false;
		
		myLoginService.login(credentials, function(result){
			callbackInvoked = true;
			expect(myLoginService.isAdminLoggedIn()).toBe(true)
			
	    	myCookieStore.remove('username')
	    	myCookieStore.remove('authdata')

			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});
	
	it('should fail to authenticate a user in case of a wrong username', function () {
		
		var credentials = new Credentials('user_name', 'password')
		
		var sysUser = createSystemUserWithGivenName('user_name')
		var sysUserReturned = createSystemUserWithGivenName('user_name')
		sysUserReturned.password = 'passwordX'
	
		
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/sysusers/user_name').respond(404, null);
		var callbackInvoked = false;
		
		myLoginService.login(credentials, null, function(result){
			callbackInvoked = true;
			expect(myLoginService.isAdminLoggedIn()).toBe(false)
			
	    	myCookieStore.remove('username')
	    	myCookieStore.remove('authdata')

			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});	
	
	it('should fail to authenticate a user in case of a wrong password', function () {
		
		var credentials = new Credentials('user_name', 'password')
		
		var sysUser = createSystemUserWithGivenName('user_name')
		var sysUserReturned = createSystemUserWithGivenName('user_name')
		sysUserReturned.password = 'passwordX'
	
		
		myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/sysusers/user_name').respond(404, sysUserReturned);
		var callbackInvoked = false;
		
		myLoginService.login(credentials, null, function(result){
			callbackInvoked = true;
			expect(myLoginService.isAdminLoggedIn()).toBe(false)
			
	    	myCookieStore.remove('username')
	    	myCookieStore.remove('authdata')

			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});	
	
	

	
});