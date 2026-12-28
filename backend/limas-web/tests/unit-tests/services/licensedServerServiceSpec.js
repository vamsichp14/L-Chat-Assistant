describe('LicensedServerConfig service', function() {
	var $scope;
	var myHttpBackend;
	var myLicensedServerConfigService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, LicensedServerConfigService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myLicensedServerConfigService = LicensedServerConfigService;
    	
	  }));
	

	it('should import a server license', function () {
		
		// prepare test data
		var databaseSettings = null;
  	  	var licenseFile = null;
  	  
  	  	// execute test
  	    myLicensedServerConfigService.importServerLicense(databaseSettings, licenseFile); 
		

	});
	
});