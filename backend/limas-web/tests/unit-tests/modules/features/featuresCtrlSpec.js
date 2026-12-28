describe('Features controller', function() {
  
  beforeEach(module('limasApp'));

  var $controller;
  var ctrl;
  var myLimasVMService;
  var myHttpBackend;
  
  beforeEach(inject(function($controller, $rootScope, _$httpBackend_, $log,dialogs,LimasVMService,FeatureService) {
	  scope = $rootScope.$new();
	  myHttpBackend = _$httpBackend_
	  myHttpBackend.expect('GET', 'http://localhost:8080/limas/api/features').respond(200, []);
	  
	  ctrl = $controller('featuresCtrl',
	                {$scope : scope, $log:$log,dialogs:dialogs,LimasVMService:LimasVMService,FeatureService:FeatureService});

	  scope.$digest();
	}));
  
  

	it('should not filter a feature by default', function() {
		
		var feature = createFeatureWithGivenName('Feature');
		
		var result = scope.featureFilterFn(feature)
		expect(result).toBe(true)
	
	});


	it('should filter a feature in case the feature name filter is set - value does not match', function() {
		
		var feature = createFeatureWithGivenName('Feature');
		
		scope.featureFilter = 'X'
		
		var result = scope.featureFilterFn(feature)
		expect(result).toBe(false)
	
	});

	it('should not filter a feature in case the feature name filter is set - value does match', function() {
		
		var feature = createFeatureWithGivenName('Feature');
		
		scope.featureFilter = 'fea'
		
		var result = scope.featureFilterFn(feature)
		expect(result).toBe(true)
	
	});
	
	it('should filter a feature in case the updateFilter is set to data update an no version with a data update exists', function() {
		
		var feature = createFeatureWithGivenName('Feature');
		
		scope.updateFilter = 1
		
		var result = scope.featureFilterFn(feature)
		expect(result).toBe(false)
	
	});	

	
	
	
});