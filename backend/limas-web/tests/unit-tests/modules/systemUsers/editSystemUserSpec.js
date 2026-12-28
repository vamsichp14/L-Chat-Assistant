describe('EditAdminsController', function() {
  beforeEach(module('limasApp'));

  var $controller;
  var adminServiceMock = {
		  getSystemUsers : function() {return [new Admin('0'), new Admin('1')]}
	};
  var profileServiceMock = {};
  var userGroupServiceMock = {};
    var myDialogs;

  
  beforeEach(inject(function($rootScope, _$controller_, $log, SystemUserService){
    $controller = _$controller_;
    myDialogs = dialogs;
    confirmDialog = {
    		
    		result : {then : function(callback){ callback.call()}}
    };
    
    scope = $rootScope.$new();
    ctrl = $controller('editAdminsCtrl', {$scope: scope, 
    	$log : $log, 
    	SystemUserService : adminServiceMock
    	});
    
  }));

//  describe('EditAdminsController', function() {
//	  
//	  it('should create a new system user', function() {
//		  
//	  });
//
//	  it('should update a system user', function() {
//		  
//	  });
//	  
//	  it('should discard all modifications', function() {
//		  
//	  });
//
//	  
//	  
//	  it('should initialize a new system user', function() {
//		  
//	  });
//
//	  it('should modify an existing system user', function() {
//		  
//	  });
//	  
//	  
//
//	  
//  });
});