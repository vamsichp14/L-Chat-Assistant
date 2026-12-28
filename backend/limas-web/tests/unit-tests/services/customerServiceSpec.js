describe('server licensing service', function() {
	var $scope;
	var myHttpBackend;
	var myServerLicensingService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, LimasVMService, ServerLicensingService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myLimasVMService = LimasVMService;
    	myServerLicensingService = ServerLicensingService;
    	
	  }));
	

	
});