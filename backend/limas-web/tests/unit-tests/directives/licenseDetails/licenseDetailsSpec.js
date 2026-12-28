describe('licenseDetails directive', function() {

	var $rootScope;
	var $compile;
	
	beforeEach(module('templates'));
	beforeEach(module('limasApp', function($provide) {
	      $provide.decorator('ProfileService', function () {

	          return { getProfileForID : function(id, successCallback, errorCallback) {
	        	  
	        	  successCallback(	        	  
	        			  new Profile("otx.suite", "OTX Suite", 
	             			[
	             			 new Role('0', 'User', 100), 
	             			 new Role('1', 'Developer', 200)
	             			], 
	             			[
	             			 	new Feature('0', 'com.kpit.otx', 'OTX', 
	      		        		  [new Version('1', '1.0.0'), new Version('1.5.0'), new Version('2','2.0.0', 'otx_2.0.0', false)], 
	      		        		  	[
           							  new Feature('1', 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1.0.0'), new Version('4','1.7.0', 'otx_data_2.0.0', true)], []),
           							  new Feature('2', 'com.kpit.otx.subB', 'OTX_SubB', [new Version('1','1.7.0'), new Version('6','2.4.0')], [])
           					     ])
	             			], 
	             			[
	             			 new ProfileAuthorization('com.kpit.otx', '1.0.0', '0'),
	             			 new ProfileAuthorization('com.kpit.otx.subA', '1.7.0', '0'),
	             			 new ProfileAuthorization('com.kpit.otx.subB', '2.4.0', '0'),
	             			 new ProfileAuthorization('com.kpit.otx', '1.5.0', '1'),
	             			 new ProfileAuthorization('com.kpit.otx.subA', '1.7.0', '1'),
	             			 new ProfileAuthorization('com.kpit.otx.subB', '2.4.0', '1'),
	             			]) 
	        	 );
	          }
	          };
	        });
	      
	      
//	      $provide.decorator('FeatureService', function() {
//
//	    	  return { getFeatureByID : function(id, callback, errorCallback) {
//	        	  callback( ) );
//	    	  }
//	          };
//	        });
	      
	      
	      }));
	
	beforeEach(function () {
	    inject(function (_$rootScope_, _$compile_) {
	    	$rootScope = _$rootScope_;
	    	$compile   = _$compile_;
	    });
	});


	it('should create a tree data structure requested by "tree-grid" directive', function () {

		var profile = new Profile("otx.suite", "OTX Suite", 
     			[
     			 new Role('0', 'User', 100, "otx.suite"), 
     			 new Role('1', 'Developer', 200, "otx.suite")
     			], 
     			[
     			 	new Feature('0', 'com.kpit.otx', 'OTX', 
		        		  [new Version('1', '0', '1.0.0'), new Version('7','0', '1.5.0'), new Version('2','0','2.0.0', 'otx_2.0.0', false)], 
		        		  	[
							  new Feature('1', 'com.kpit.otx.subA', 'OTX_SubA', [new Version('3','1','1.0.0'), new Version('4','1','1.7.0', 'otx_data_2.0.0', true)], []),
							  new Feature('2', 'com.kpit.otx.subB', 'OTX_SubB', [new Version('1','2','1.7.0'), new Version('6','2','2.4.0')], [])
					     ])
     			], 
     			[
     			 new ProfileAuthorization('0', '1', '0', 'otx.suite'),
     			 new ProfileAuthorization('1', '4', '0', 'otx.suite'),
     			 new ProfileAuthorization('2', '6', '0', 'otx.suite'),
     			 new ProfileAuthorization('0', '7', '1', 'otx.suite'),
     			 new ProfileAuthorization('1', '4', '1', 'otx.suite'),
     			 new ProfileAuthorization('2', '6', '1', 'otx.suite'),
     			]) 
		
		  var $scope = $rootScope.$new();
		  $scope.treeData = {};
		  
		  
		  $scope.license = new License("1", new HardwareID(1, '123456'), '1', '2015-12-12', '2015-12-11', profile, profile.profileRoles[0]) 
		  
		  var element = $compile('<license-details tree-data="treeData" license="license"/> ')($scope);
		  $rootScope.$digest();

		  /** expected structure:
		   * [
		   * 	{
		   * 	Feature:OTX
		   * 	User:1.0.0
		   * 	[
		   * 	{
		   * 		Feature: OTX_SubA
		   * 		User:1.7.0
		   * 	}
		   * 	{
		   * 		Feature: OTX_SubB
		   * 		User:2.4.0
		   * 	]
		   * 	}
		   * ]
		   */
		  expect($scope.treeData.length).toBe(1)
		  expect($scope.treeData[0].Feature).toBe('OTX')
		  expect($scope.treeData[0].User).toBe('1.0.0')
		  expect($scope.treeData[0].children.length).toBe(2)

		  expect($scope.treeData.length).toBe(1)
		  expect($scope.treeData[0].children[0].Feature).toBe('OTX_SubA')
		  expect($scope.treeData[0].children[0].User).toBe('1.7.0')

		  expect($scope.treeData.length).toBe(1)
		  expect($scope.treeData[0].children[1].Feature).toBe('OTX_SubB')
		  expect($scope.treeData[0].children[1].User).toBe('2.4.0')

		  
	  });
 
});