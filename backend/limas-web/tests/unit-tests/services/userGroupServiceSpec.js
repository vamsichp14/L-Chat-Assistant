describe('usergroup service', function() {
	var $scope;
	var myHttpBackend;
	var myUserGroupService;
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, UserGroupService, LimasVMService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myUserGroupService = UserGroupService;
    	myLimasVMService = LimasVMService;
    	
	  }));
	
	
	it('should find a user group by id', function () {
		
		// prepare test data
		var groupRoot = createUserGroupWithGivenName('ROOT');
  	  	var groupSubA = createUserGroupWithGivenName('SUB_A');
  	  	var groupSubB = createUserGroupWithGivenName('SUB_B');
  	  
  	  	groupRoot.children.push(groupSubA);
  	  	groupRoot.children.push(groupSubB);
  	  
  	  	groupSubA.parent = groupRoot;
  	  	groupSubB.parent = groupRoot;
		
  	  	// execute test
		myLimasVMService.limasVirtualModel.userGroups = [groupRoot]; 
		
		
		// verify
		var result = myUserGroupService.getUserGroupForId('id_SUB_B');
  	  	expect(result).not.toBeNull()
  	  	expect(result.name).toBe('SUB_B')

	});
	
	it('should find a user group path', function () {

		// prepare test data
		var groupRoot = createUserGroupWithGivenName('ROOT');
  	  	var groupSubA = createUserGroupWithGivenName('SUB_A');
  	  	var groupSubB = createUserGroupWithGivenName('SUB_B');
  	  
  	  	groupRoot.children.push(groupSubA);
  	    groupSubA.children.push(groupSubB);
  	  
  	  	groupSubA.parent = groupRoot;
  	  	groupSubB.parent = groupSubA;
		
  	  	// execute test
		myLimasVMService.limasVirtualModel.userGroups = [groupRoot]; 
		
		
		// verify
		var result = myUserGroupService.getPath(groupSubB);
  	  	expect(result.length).toBe(3)
  	  	expect(result[0].name).toBe('ROOT')
  	  	expect(result[1].name).toBe('SUB_A')
  	  	expect(result[2].name).toBe('SUB_B')
		
		
		
	});
	
	it('should find all user groups in a group tree', function () {

		// prepare test data
		var groupRoot = createUserGroupWithGivenName('ROOT');
  	  	var groupSubA = createUserGroupWithGivenName('SUB_A');
  	  	var groupSubAA = createUserGroupWithGivenName('SUB_AA');
  	  	var groupSubAB = createUserGroupWithGivenName('SUB_AB');
  	  	var groupSubAAA = createUserGroupWithGivenName('SUB_AAA');
  	  
  	  	groupRoot.children.push(groupSubA);
  	    groupSubA.children.push(groupSubAA);
  	    groupSubA.children.push(groupSubAB);
  	    groupSubAA.children.push(groupSubAAA);
  	  
  	  	groupSubA.parent = groupRoot;
  	    groupSubAA.parent = groupSubA;
  	    groupSubAB.parent = groupSubA;
  	    groupSubAAA.parent = groupSubAA;
		
  	  	// execute test
		myLimasVMService.limasVirtualModel.userGroups = [groupRoot]; 
		
		
		// verify
		var result = myUserGroupService.getUserGroupsInUserGroupTree(groupSubA);
  	  	expect(result.length).toBe(4)
  	  	expect(result[0].name).toBe('SUB_A')
  	  	expect(result[1].name).toBe('SUB_AA')
  	  	expect(result[2].name).toBe('SUB_AAA')
  	  	expect(result[3].name).toBe('SUB_AB')
	});
	

	it('should add a new group', function () {
		var userGroups = 
			[
	   		  new UserGroup('1', "Default", "No comment", 0, null, [], true)
			]; 

		
		var newGroup = new UserGroup('', "Group AA", "No comment on AA", 1,  null,[], true)							       
		var returnedGroup = new UserGroup('2', "Group AA", "No comment on AA", 1,  null,[], true)

		
		myHttpBackend.expect('POST', 'http://localhost:8080/limas/api/usergroups').respond(200, returnedGroup);
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    
	    myUserGroupService.addUserGroup(userGroups[0], newGroup, function(result) {
	    	expect(newGroup.parent).toBe(userGroups[0]);
	    	expect(newGroup.id).toBe('2');
	    	expect(userGroups[0].children[0]).toBe(newGroup);
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should delete a group', function () {
		var userGroups = 
			[
	   		  new UserGroup('1', "Default", "No comment", 0, null, [
	   		                                                        new UserGroup('', "Group AA", "No comment on AA", 1,  null,[], true)		
	   		                                                        ], true)
			]; 

		
		
		myHttpBackend.expect('DELETE', 'http://localhost:8080/limas/api/usergroups').respond(200);
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    
	    myUserGroupService.deleteUserGroup(userGroups[0], userGroups[0].children[0], function(result) {
	    	expect(userGroups[0].children.length).toBe(0);
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should reset a moving operation in case of failures on the backend', function () {
		var userGroups = 
			[
	   		  new UserGroup('1', "Default", "No comment", 0, null,
					 [
					  new UserGroup('2', "Group AA", "No comment on AA",1, null,
							   [ 
								  new UserGroup('3', "Group AAA", "No comment on AAA", 1,  null,[], true)							       
						       ],
						       true)
					 ], true)
			]; 

		var group1 = new UserGroup('1', "Default", "No comment", 0, null, [], true)
		var group2 = new UserGroup('2', "Group AA", "No comment on AA",1, null,  [], true)
		var group3 = new UserGroup('3', "Group AAA", "No comment on AAA", 1,  null,[], true)
		
		group1.children.push(group3)
		group1.children.push(group2)
		group3.parent = group1
		group2.parent = group1
		
		
		
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(404);
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    
	    myUserGroupService.moveUserGroup(userGroups[0].children[0].children[0], userGroups[0].children[0], userGroups[0], 0, null, function(result) {
	    	
	    	expect(userGroups[0].children[0].children.length).toBe(2);
	    	
	    	expect(userGroups[0].children[0].children[0].children.length).toBe(0);
	    	expect(userGroups[0].children[0].children[1].name).toBe('Group AAA');
	    	expect(userGroups[0].children[0].children[1].parent.name).toBe('Group AA');
	    	

	    	callbackInvoked = true
	    })
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });			
	
	
	it('should update a groups anem and comment', function () {
		var userGroups = 
			[
	   		  new UserGroup('1', "Default", "No comment", 0, null, [], true)
			]; 

		
		
		myHttpBackend.expect('PUT', 'http://localhost:8080/limas/api/usergroups').respond(200);
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    
	    myUserGroupService.updateUserGroup(userGroups[0], 'ROOT','comment', function(result) {
	    	expect(userGroups[0].name).toBe('ROOT');
	    	expect(userGroups[0].comment).toBe('comment');
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });			
		
	


	
});