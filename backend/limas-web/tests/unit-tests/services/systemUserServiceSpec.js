describe('profile service', function() {
	var $scope;
	var myHttpBackend;
	var mySystemUserService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, SystemUserService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	mySystemUserService = SystemUserService;
    	
	  }));
	
	

	it('should automatically encrypt a modified password', function () {
		var sysUserOld = new SystemUser("1", {id:1, name: 'Administrator'}, "admin", "Alfred", "Maier", "admin@kpit.com", "KPIT", "aaa", [], [], true)
		var sysUserNew = new SystemUser("1", {id:1, name: 'Administrator'}, "admin", "Alfred", "Maier", "admin@kpit.com", "KPIT", "bbb", [], [], true)
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/sysusers').respond(200, sysUserNew);
		var callbackInvoked = false;
		
		mySystemUserService.updateSystemUser(sysUserOld, sysUserNew, true, function(result){
			callbackInvoked = true;
			expect(sysUserOld.password).not.toBe('aaa');
			expect(sysUserOld.password).not.toBe(null);
			expect(sysUserOld.password).not.toBe(undefined);
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});
	
	it('should not encrypt a non-modified password', function () {
		var sysUserOld = new SystemUser("1", {id:1, name: 'Administrator'}, "admin", "Alfred", "Maier", "admin@kpit.com", "KPIT", "aaa", [], [], true)
		var sysUserNew = new SystemUser("1", {id:1, name: 'Administrator'}, "admin", "Alfred", "Maier", "admin@kpit.com", "KPIT", "default", [], [], true)
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/sysusers').respond(200, sysUserNew);
		var callbackInvoked = false;
		
		mySystemUserService.updateSystemUser(sysUserOld, sysUserNew, false, function(result){
			callbackInvoked = true;
			expect(sysUserOld.password).toBe('aaa');
			
		}, null)
	    myHttpBackend.flush();
		
		expect(callbackInvoked).toBe(true);
		
	});

	
	
});