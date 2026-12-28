
var applicationSettings = new ApplicationSettings(
			new Database(Databases.ORACLE, 'localhost', 123, 'limas', 'limas', 'pwd'),
			new Update('home/update', 'data', 'application'), 
		    new EMail('localhost', '25', true, false, 'testmail', '123', 'testmail@kpit.com'), 
		    [
			    new KeyPair('Key_1', '123456', '98765'),
			    new KeyPair('Key_2', undefined, '98765')
		    ]
			, new DefaultLogin(true, 'admin', 'aaa'));

function applicationSettingsREST_Init($httpBackend) {
	
	// Application Settings:
	var regexApplicationSettings =  /^.*\/config/;
	
	$httpBackend.whenGET({test : function(url){ return regexApplicationSettings.exec(url) !== null}}).passThrough()
//	.respond(function(method, url, data) {
//
//		return [200, applicationSettings];
//		
//	});	
	
	$httpBackend.whenPUT({test : function(url){ return regexApplicationSettings.exec(url) !== null}}).passThrough()
//	.respond(function(method, url, data) {
//
//		var newEntity = angular.fromJson(data);
//		applicationSettings = newEntity;
//		
//		return [200, newEntity];
//		
//	});	
	
}