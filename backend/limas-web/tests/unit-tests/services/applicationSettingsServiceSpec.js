describe('applicationSettings service', function() {
	var $scope;
	var myHttpBackend;
	var myResource
	var myApplicationSettingsService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, _$resource_, ApplicationSettingsService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myResource =  _$resource_;
    	myApplicationSettingsService = ApplicationSettingsService;
    	
	  }));
	
// COMMENTED OUT until clarified how to simulate file transfer!	
//	it('should return the application settings', function () {
//		
//		var applicationSettings = new ApplicationSettings(
//				new Database(Databases.ORACLE, 'localhost', 123, 'limas', 'limas', 'pwd'),
//				new Update('home/update', 'data', 'application'), 
//			    new EMail('localhost', '25', true, false, 'testmail', '123', 'testmail@kpit.com'), 
//			    [
//				    new KeyPair('Key_1', '123456', '98765'),
//				    new KeyPair('Key_2', undefined, '98765')
//			    ]
//				, new DefaultLogin(true, 'admin', 'aaa'));
//		
//		
//		var dbSettings = 'type=type\nhostname=hostname\nport=1000\ndbName=dbName\nloginName=loginName\npassword=password'
//		
//		myHttpBackend.expect('GET','http://localhost:8080/limas/api/config').respond(200,applicationSettings);
//		myHttpBackend.expect('GET','http://localhost:8000/files/limas/db.txt').respond(200,dbSettings);
//		var callbackInvoked = false;
//		
//		myApplicationSettingsService.getApplicationSettings(function(applicationSettings) {
//			callbackInvoked = true
//			expect(applicationSettings).not.toBeNull();
//			expect(applicationSettings.database.hostname).toBe('hostname');
//		})
//		
//		 myHttpBackend.flush();
//		 expect(callbackInvoked).toBe(true);
//
//	});
//	
	it('should update the application settings', function () {
		
		var applicationSettings = new ApplicationSettings(
				new Database(Databases.ORACLE, 'localhost', 123, 'limas', 'limas', 'pwd'),
				new Update('home/update', 'data', 'application'), 
			    new EMail('localhost', '25', true, false, 'testmail', '123', 'testmail@kpit.com'), 
			    [
				    new KeyPair('Key_1', '123456', '98765'),
				    new KeyPair('Key_2', undefined, '98765')
			    ]
				, new DefaultLogin(true, 'admin', 'aaa'));
		
		myHttpBackend.expect('PUT','http://localhost:8080/limas/api/config').respond(200,applicationSettings);
		var callbackInvoked = false;
		
		myApplicationSettingsService.updateApplicationSettings(function(applicationSettings) {
			callbackInvoked = true
			expect(applicationSettings).not.toBeNull();
			expect(applicationSettings.database.hostname).toBe('localhost');
		})
		
		 myHttpBackend.flush();
		 expect(callbackInvoked).toBe(true);

	});	


	
});