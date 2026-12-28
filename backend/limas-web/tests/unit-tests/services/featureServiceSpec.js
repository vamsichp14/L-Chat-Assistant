describe('feature service', function() {
	var $scope;
	var myHttpBackend;
	var myFeatureService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, FeatureService, LimasVMService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myFeatureService = FeatureService;
    	myLimasVMService = LimasVMService;
    	
	  }));
	
	
	it('should find a feature by id in cache', function () {
		
		// prepare test data
		var featureRoot = createFeatureWithGivenName('ROOT');
  	  	var featureSubA = createSubFeatureWithGivenName('SUB_A',featureRoot );
  	  	var featureSubB = createSubFeatureWithGivenName('SUB_B', featureRoot);
  	  
  	  	// execute test
		myLimasVMService.limasVirtualModel.features = [featureRoot]; 
		
		
		// verify
		var result = myFeatureService.getFeatureByID('id_SUB_B');
  	  	expect(result).not.toBeNull()
  	  	expect(result.name).toBe('SUB_B')

	});
	
	it('should find a feature by name in cache', function () {
		
		// prepare test data
		var featureRoot = createFeatureWithGivenName('ROOT');
  	  	var featureSubA = createSubFeatureWithGivenName('SUB_A',featureRoot );
  	  	var featureSubB = createSubFeatureWithGivenName('SUB_B', featureRoot);
  	  
  	  	// execute test
		myLimasVMService.limasVirtualModel.features = [featureRoot]; 
		
		
		// verify
		var result = myFeatureService.getFeatureByName(featureRoot, 'SUB_B');
  	  	expect(result).toBe(true)

		var result = myFeatureService.getFeatureByName(featureRoot, 'sub_b');
  	  	expect(result).toBe(true)

  	  	
		var result = myFeatureService.getFeatureByName(featureRoot, 'B');
  	  	expect(result).toBe(true)
  	  	
  	  	var result = myFeatureService.getFeatureByName(featureRoot, 'OO');
  	  	expect(result).toBe(true)
  	  	
  	  	var result = myFeatureService.getFeatureByName(featureRoot, 'X');
  	  	expect(result).toBe(false)
  	  	
  	  	
	});	
	
	
	
	
	
	
	it('should add a new feature', function () {
		var featureRoot = createFeatureWithGivenName('ROOT');
		var featureSubA = createFeatureWithGivenName('SUB_A');
		
		var featureSubAReturned = createSubFeatureWithGivenName('SUB_A',featureRoot );
		featureRoot.children = []
		
		myHttpBackend.expect('POST', 'http://localhost:8080/limas/api/features').respond(200, myLimasVMService.serialize( {feature:  featureSubAReturned, assignedProfiles: []}));
	    var callbackInvoked = false;
	    
	    myFeatureService.addFeature(featureRoot, featureSubA, function(result) {
	    	expect(result.parent).toBe(featureRoot);
	    	expect(featureRoot.children[0]).toBe(result);
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should delete a feature', function () {
		var featureRoot = createFeatureWithGivenName('ROOT');
		var featureSubA = createSubFeatureWithGivenName('SUB_A', featureRoot);
		
		
		myHttpBackend.expect('DELETE', 'http://localhost:8080/limas/api/features/id_SUB_A').respond(200, '');
	    var callbackInvoked = false;
	    
	    myFeatureService.deleteFeature(featureRoot, featureSubA, function(result) {
	    	expect(featureRoot.children.length).toBe(0);
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should update a feature', function () {
		var featureRoot = createFeatureWithGivenName('ROOT');
		var featureSubA = createSubFeatureWithGivenName('SUB_A', featureRoot);
		
		featureSubAModified = jQuery.extend(true, {}, featureSubA)
		featureSubAModified.name = 'SUB_AAA'
		
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/features').respond(200,  myLimasVMService.serialize({feature:  featureSubAModified, assignedProfiles: []}));
	    var callbackInvoked = false;
	    
	    myFeatureService.updateFeature(featureSubA, featureSubAModified, function(result) {
	    	expect(featureSubA.name).toBe('SUB_AAA');
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should reset moving of a feature in case of error', function () {
		var featureRoot = createFeatureWithGivenName('ROOT');
		var featureSubA = createSubFeatureWithGivenName('SUB_A', featureRoot);
		var featureSubA = createSubFeatureWithGivenName('SUB_B', featureRoot);
		var featureSubAA = createSubFeatureWithGivenName('SUB_AA', featureSubA);
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/features').respond(404);
	    var callbackInvoked = false;
	    
	    myFeatureService.moveFeature(featureSubAA, featureRoot, featureSubA, 1, null, function(result) {
	    	expect(featureRoot.children.length).toBe(3);
	    	expect(featureRoot.children[0].name).toBe('SUB_A');
	    	expect(featureRoot.children[1].name).toBe('SUB_B');
	    	expect(featureRoot.children[2].name).toBe('SUB_AA');
	    	callbackInvoked = true
	    })
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should create a new version', function () {
		
		var featureRoot = createFeatureWithGivenName('ROOT');
		var version = createVersion(1, 'featureID', '1.0.0');

		var featureRootReturn = createFeatureWithGivenName('ROOT');
		var versionReturn = createVersion(1, 'featureID', '1.0.0');
		featureRootReturn.featureVersion.push(versionReturn)
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/features').respond(200, {feature:  featureRootReturn, assignedProfiles: []});
		
		myFeatureService.addVersion(featureRoot, version, function(result) {
	    	
			expect(featureRoot.featureVersion.length).toBe(1)
			expect(featureRoot.featureVersion[0].featureVersion).toBe('1.0.0')
			
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
		
		 expect(callbackInvoked).toBe(true);
		
	  });
	
	it('should delete a version', function () {
		
		var featureRoot = createFeatureWithGivenName('ROOT');
		var version = createVersion(1, 'featureID', '1.0.0');
		featureRoot.featureVersion.push(version)

		var featureRootReturn = createFeatureWithGivenName('ROOT');
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/features').respond(200, {feature:  featureRootReturn, assignedProfiles: []});
		
		myFeatureService.deleteVersion(featureRoot, version, function(result) {
	    	
			expect(featureRoot.featureVersion.length).toBe(0)
			
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
		
		 expect(callbackInvoked).toBe(true);
		
	  });				
	
	it('should update a version', function () {
		
		var featureRoot = createFeatureWithGivenName('ROOT');
		var version = createVersion(1, 'featureID', '1.0.0');
		featureRoot.featureVersion.push(version)

		var featureRootReturn = createFeatureWithGivenName('ROOT');
		var versionReturn = createVersion(1, 'featureID', '2.0.0');
		featureRootReturn.featureVersion.push(versionReturn)
		
		var versionUpdated = createVersion(1, 'featureID', '2.0.0');
		
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/features').respond(200, {feature:  featureRootReturn, assignedProfiles: []});
		
		myFeatureService.deleteVersion(featureRoot, versionUpdated, function(result) {
	    	
			expect(featureRoot.featureVersion.length).toBe(1)
			expect(featureRoot.featureVersion[0].featureVersion).toBe('2.0.0')
			
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
		
		 expect(callbackInvoked).toBe(true);
		
	  });				
	

	
});