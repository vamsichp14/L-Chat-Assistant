describe('global settings service', function() {
	var $scope;
	var myHttpBackend;
	var myServerLicensingService;
	var myGlobalSettingsService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, GlobalSettingsService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myGlobalSettingsService = GlobalSettingsService;
    	
	  }));
	
	it('should return global settings', function () {
		
  	  	// execute test
  	    var result = myGlobalSettingsService.getSettings();
		
		// verify
  	  	expect(result.activeUserGroup).toBe('1')
  	  	expect(result.includeSubgroupUsers).toBe(false)
	});

	
});