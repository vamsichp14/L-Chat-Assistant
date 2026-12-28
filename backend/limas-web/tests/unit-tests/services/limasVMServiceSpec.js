describe('limasVM service', function() {
	var $scope;
	var myHttpBackend;
	var myResource
	var myLimasVMService;
	
	beforeEach(module('limasApp'));
	
	beforeEach(inject(function($rootScope, _$httpBackend_, _$resource_, LimasVMService){
    	$scope = $rootScope.$new();
    	myHttpBackend = _$httpBackend_;
    	myResource =  _$resource_;
    	myLimasVMService = LimasVMService;
    	
	  }));
	
	it('should not throw an error in case of a null value', function () {
		
		var testData = null;
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).toBeNull()
	
	});
	
	it('should deserialize a primitive value', function () {
		
		var testData = 'hello';
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).not.toBeNull()
		expect(result).toBe('hello')
	
	});
	
	it('should deserialize a simple object', function () {
		
		var testData = { '@id': 'id-1', id: '1'};
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).not.toBeNull()
		expect(result['@id']).toBe('id-1')
		expect(result.id).toBe('1')

	});
	
	it('should deserialize a nested object', function () {
		
		var testData = { '@id': '@id1', id: '1', child: {'@id': '@id2', id: '2'}};
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).not.toBeNull()
		expect(result['@id']).toBe('@id1')
		expect(result.id).toBe('1')
		
		expect(result.child).not.toBeNull()
		expect(result.child['@id']).toBe('@id2')
		expect(result.child.id).toBe('2')

	});
	
	it('should deserialize a tree structure', function () {
		
		var parent = { '@id': '@id1', id: '1', parent: null,  children: []};
		var child1 = { '@id': '@id2', id: '2', parent: null,  children: []};
		var child2 = { '@id': '@id3', id: '3', parent: null,  children: []};
		parent.children.push(child1)
		parent.children.push(child2)
		child1.parent = '@id1';
		child2.parent = '@id1';
		
		
		var result = myLimasVMService.deserialize(parent);
		
		expect(result).not.toBeNull()
		expect(result['@id']).toBe('@id1')
		expect(result.id).toBe('1')
		
		expect(result.children.length).toBe(2)
		expect(result.children[0]['@id']).toBe('@id2')
		expect(result.children[0]['id']).toBe('2')
		expect(result.children[0].parent.id).toBe('1')
		expect(result.children[1]['@id']).toBe('@id3')
		expect(result.children[1]['id']).toBe('3')
		expect(result.children[1].parent.id).toBe('1')

	});
	
	it('should deserialize a simple array', function () {
		
		var testData = [{ '@id': '@id1', id: '1'}, { '@id': '@id2', id: '2'}];
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).not.toBeNull()
		expect(result.length).toBe(2)
		expect(result[0].id).toBe('1')
		expect(result[1].id).toBe('2')
		

	});
	
	it('should deserialize an array with identical entries', function () {
		
		var testData = [{ '@id': '@id1', id: '1'}, { '@id': '@id2', id: '2'}, '@id1'];
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result).not.toBeNull()
		expect(result.length).toBe(3)
		expect(result[0].id).toBe('1')
		expect(result[1].id).toBe('2')
		expect(result[2].id).toBe('1')
		

	});	
	
	it('should deserialize an array with tree structure', function () {
		
		var testData = [{ '@id': '@id1', id: '1', children: [{ '@id': '@id3', id: '3'}, { '@id': '@id4', id: '4', children: []}]}, { '@id': '@id2', id: '2'}, '@id3', '@id4'];
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result.length).toBe(4)
		expect(result[0].id).toBe('1')
		expect(result[1].id).toBe('2')
		expect(result[2].id).toBe('3')
		expect(result[3].id).toBe('4')
		

	});
	
	it('should deserialize an array with tree structure - replace object in sub-tree', function () {
		
		var testData = [{ '@id': '@id3', id: '3'}, { '@id': '@id1', id: '1', children: ['@id3', { '@id': '@id4', id: '4', children: []}]}, { '@id': '@id2', id: '2'}, '@id3', '@id4'];
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result.length).toBe(5)
		expect(result[0].id).toBe('3')
		expect(result[1].id).toBe('1')
		expect(result[2].id).toBe('2')
		expect(result[3].id).toBe('3')
		expect(result[4].id).toBe('4')
		
		// check children entities
		expect(result[1].children.length).toBe(2)
		expect(result[1].children[0].id).toBe('3')
		expect(result[1].children[1].id).toBe('4')
		

	});	

	it('should deserialize an array with tree structure - set parent reference', function () {
		
		var testData = [{ '@id': '@id1', id: '1', parent: null , children: [{ '@id': '@id3', id: '3', parent: '@id1'}, { '@id': '@id4', id: '4', parent: '@id1', children: []}]}, { '@id': '@id2', id: '2', parent: '1'}, '@id3', '@id4'];
		
		var result = myLimasVMService.deserialize(testData);
		
		expect(result.length).toBe(4)
		expect(result[0].id).toBe('1')
		expect(result[0].parent).toBe(null)

		expect(result[0].children[0].id).toBe('3')
		expect(result[0].children[0].parent.id).toBe('1')
		
		expect(result[0].children[1].id).toBe('4')
		expect(result[0].children[1].parent.id).toBe('1')

	});
	
	it('should deserialize a User', function () {
		var user = {"id":"id_userA","userName":"userA","firstName":"userA_firstName","lastName":"userA_lastName","password":"userA_password","email":"userA_email","company":"userA_company","contact":"userA_contact","local":"userA_local","group":{"id":"id_root","name":"root","comment":"","numberOfUsers":0,"children":[],"parent":null,"enabled":true,"@id":"4aa1ec7c-b083-4793-b2d5-c980e69c4281"},"hardwareIds":[],"licenses":[{"id":1,"hardwareId":{"id":"hardwareId_1","hardwareId":"hardwareId_1","@id":"bab04e82-d868-4e87-b95d-dc6f7f8b283e"},"user":"2cf315e9-836a-4d81-b01f-bbe0be5451d8","productProfile":{"id":"1","name":"OTX Suite","profileRoles":[{"id":"0","name":"User","value":100,"@id":"3c9ea8b3-dd3b-4801-bcf2-46dd42762c0c"},{"id":"1","name":"Developer","value":200,"@id":"53f52952-1f50-4013-8f1d-f63e98b7915f"}],"features":[{"id":"com.kpit.otx","name":"OTX","featureVersion":[{"id":"1","featureId":"1.0.0","@id":"21d56ffc-569d-41e6-bcce-132b33abbb27"},{"id":"1.5.0","@id":"0391f8ff-189e-4e49-9314-00e9df24f4bd"},{"id":"2","featureId":"2.0.0","featureVersion":"otx_2.0.0","updateFileReference":false,"@id":"c9bf311d-3128-4ce4-9821-bccea0d1ca62"}],"children":[{"id":"com.kpit.otx.subA","name":"OTX_SubA","featureVersion":[{"id":"3","featureId":"1.0.0","@id":"939b701a-6125-403e-9881-4be971b4df26"},{"id":"4","featureId":"1.7.0","featureVersion":"otx_data_2.0.0","updateFileReference":true,"@id":"6840f084-fa98-4f45-93d9-a381cac1d777"}],"children":[],"@id":"5529da40-c77f-42ff-ad3c-7148aac88cd3"},{"id":"com.kpit.otx.subB","name":"OTX_SubB","featureVersion":[{"id":"1","featureId":"1.7.0","@id":"c880408d-c295-4d04-b548-b8f269473f70"},{"id":"6","featureId":"2.4.0","@id":"6d162bd4-6133-4c6f-b8c6-80b1a712a1b7"}],"children":[],"@id":"191daa47-c4aa-452d-96a4-a84ddea3734f"}],"@id":"0ad8b88a-78ff-426c-895d-a5cab95fe9f4"}],"profileAuthorizations":[],"@id":"d3386e3c-651b-4e58-b407-4827c36f60b3"},"expirationDate":"2017-01-02","maintenanceDate":"2017-01-03","profileRole":"53f52952-1f50-4013-8f1d-f63e98b7915f","@id":"f1c49686-4d14-4bd1-ac0a-bc1281984ce4"},{"id":2,"hardwareId":{"id":"123456","hardwareId":"123456","@id":"88c1ede5-dfdf-4284-9136-e05be8378e3b"},"user":"2cf315e9-836a-4d81-b01f-bbe0be5451d8","productProfile":"d3386e3c-651b-4e58-b407-4827c36f60b3","expirationDate":"2017-01-02","maintenanceDate":"2017-01-03","profileRole":"53f52952-1f50-4013-8f1d-f63e98b7915f","@id":"739e71fb-398a-4ee2-8ffc-1b06d8c4e23d"}],"enabled":true,"@id":"2cf315e9-836a-4d81-b01f-bbe0be5451d8"};
		
		var result = myLimasVMService.deserialize(user);
		
		expect(result.licenses.length).toBe(2)
		expect(result.licenses[1].productProfile.id).toBe('1')
		
		
	});
	
	
	
	it('should serialize simple value', function () {
		
		var testData = 'hello';
			
		var result = myLimasVMService.serialize(testData);	
		
		expect(result).toBe('hello')
	});
	
	it('should serialize an object', function () {
		
		var testData = {'@id': '@id1', id : '1'};
			
		var result = myLimasVMService.serialize(testData);	
		
		expect(result.id).toBe('1')
		
		// ensure that the result is a copy:
		result.id = 'modified'
		expect(testData.id).toBe('1')	
	});
	
	

	
	it('should serialize a tree', function () {
		
		var entity1 = { '@id': '@id1', id: '1', children: [], parent: null}
		var entity2 = { '@id': '@id2', id: '2', children: [], parent: null}
		
		entity1.children.push(entity2);
		entity2.parent = entity1;
		
		
		result = myLimasVMService.serialize(entity1);
		
		expect(result.id).toBe('1')
		expect(result.children.length).toBe(1)
		expect(result.children[0].id).toBe('2')
		expect(result.children[0].parent).toBe('@id1')
		

	});

	it('should serialize a tree - start with child object', function () {
		
		var entity1 = { id: '1', children: [], parent: null}
		var entity2 = { id: '2', children: [], parent: null}
		
		entity1.children.push(entity2);
		entity2.parent = entity1;
		
		
		result = myLimasVMService.serialize(entity2);
		
		expect(result.id).toBe('2')
		// check entity2
		expect(result['@id']).not.toBe(undefined)
		expect(result['@id']).not.toBe(null)
		expect(result.children.length).toBe(0)
		
		// check parent (entity1)
		expect(result.parent.id).toBe('1')
		expect(result.parent['@id']).not.toBe(undefined)
		expect(result.parent['@id']).not.toBe(null)

		// check children of parent (entity1)
		expect(result.parent.children[0]).toBe(result['@id'])

	});
	
	
	it('should serialize an array', function () {
		
		var entity1 = { '@id': '@id1', id: '1', children: [], parent: null}
		var entity2 = { '@id': '@id2', id: '2', children: [], parent: null}
		
		var testData = [];
		testData.push(entity1)
		testData.push(entity2)
		testData.push(entity2)
		
		
		var result = myLimasVMService.serialize(testData);
		
		expect(result.length).toBe(3)
		expect(result[0].id).toBe('1')
		expect(result[1].id).toBe('2')
		expect(result[2]).toBe('@id2')
		

	});
	
	
	it('should serialize an array with a tree structure', function () {
		
		var entity1 = { '@id': '@id1', id: '1', children: [], parent: null}
		var entity2 = { '@id': '@id2', id: '2', children: [], parent: null}
		
		var treeentity1 = { '@id': '@id3', id: '3', children: [], parent: null}
		var treeentity2 = { '@id': '@id4', id: '4', children: [], parent: null}		
		treeentity1.children.push(treeentity2);
		treeentity2.parent = treeentity1;
		
		entity1.tree = treeentity1;
		
		var testData = [];
		testData.push(entity1)
		testData.push(entity2)
		testData.push(entity2)
		
		
		var result = myLimasVMService.serialize(testData);

		expect(result.length).toBe(3)
		expect(result[0].id).toBe('1')
		expect(result[0].tree.id).toBe('3')
		expect(result[1].id).toBe('2')
		expect(result[2]).toBe('@id2')
		

	});
	
	
	it('should send a request to query a list of object', function () {
		myHttpBackend.expect('GET', '/sysusers').respond(200, [{'@id': '@id1', id: '1'}, {'@id': '@id2', id: '2'}, '@id2']);
	    
	    var resource = myResource('/sysusers/');
	    
	    var callbackInvoked = false;
	    
	    myLimasVMService.getObjects('system users', resource, 'systemUsers', function(result) {
	    	
	    	callbackInvoked = true
	    	expect(result.length).toBe(3);
	    }, null)
	    myHttpBackend.flush();
	    
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(3);
	    expect(myLimasVMService.limasVirtualModel.systemUsers[2].id).toBe('2');
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should invoke errorCallback in case of faliure', function () {
		myHttpBackend.expect('GET', '/sysusers').respond(400);
	    
	    var resource = myResource('/sysusers/');
	    
	    var errorCallbackInvoked = false;
	    
	    myLimasVMService.getObjects('system users', resource, 'systemUsers', null, function(result) {
	    	
	    	errorCallbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    
	    expect(errorCallbackInvoked).toBe(true);
	  });	

	it('should send a request to query a list of object - no cache specified', function () {
		myHttpBackend.expect('GET', '/sysusers').respond(200, [{'@id': '@id1', id: '1'}, {'@id': '@id2', id: '2'}, '@id2']);
	    
	    var resource = myResource('/sysusers/');
	    
	    var callbackInvoked = false;
	    
	    myLimasVMService.getObjects('system users', resource, null, function(result) {
	    	
	    	callbackInvoked = true
	    	expect(result.length).toBe(3);
	    }, null)
	    myHttpBackend.flush();
	    
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers).toBe(undefined);
	    expect(callbackInvoked).toBe(true);
	  });	


	it('should send a request to query a list of object an apply a filter', function () {
		myHttpBackend.expect('GET', '/sysusers').respond(200, [{'@id': '@id1', id: '1'}, {'@id': '@id2', id: '2'}, '@id2']);
	    
	    var resource = myResource('/sysusers/');
	    
	    var callbackInvoked = false;
	    
	    myLimasVMService.getFilteredObjects('system users', resource, 'systemUsers', function(entity){return entity.id != '1'}, function(result) {
	    	
	    	callbackInvoked = true
	    	expect(result.length).toBe(2);
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers).not.toBe(undefined);
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(2);
	    expect(myLimasVMService.limasVirtualModel.systemUsers[0].id).toBe('2');
	    expect(myLimasVMService.limasVirtualModel.systemUsers[1].id).toBe('2');
	    expect(callbackInvoked).toBe(true);
	  });	
	
	
	
	it('should send a request to query a specific object by url path', function () {
		myHttpBackend.expect('GET', '/sysusers/1').respond(200, {'@id': '@id1', id: '1'});
	    
	    var callbackInvoked = false;
	    
	    myLimasVMService.getObject('system user', '/sysusers/1', function(result) {
	    	
	    	callbackInvoked = true
	    	expect(result.id).toBe('1');
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });	

	it('should send a request to query a specific object by url parameter', function () {
		myHttpBackend.expect('GET', '/sysusers?id=1').respond(200, {'@id': '@id1', id: '1'});
		var resource = myResource('/sysusers/');
		
	    var callbackInvoked = false;
	    
	    myLimasVMService.getObjectByParameter('system user', resource, {id: 1}, function(result) {
	    	
	    	callbackInvoked = true
	    	expect(result.id).toBe('1');
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(callbackInvoked).toBe(true);
	  });
	
	it('should delete an object', function () {
		myHttpBackend.expect('DELETE', '/sysusers/1').respond(200, '1');
	    
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    myLimasVMService.limasVirtualModel.systemUsers.push({id:1})
	    myLimasVMService.limasVirtualModel.systemUsers.push({id:2})
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(2);
	    
	    myLimasVMService.deleteObject( myLimasVMService.limasVirtualModel.systemUsers[0], 'system user', '/sysusers/', 'systemUsers', function(result) {
	    	
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(1);
	    expect(myLimasVMService.limasVirtualModel.systemUsers[0].id).toBe(2);	    
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should add a new object', function () {
		myHttpBackend.expect('POST', '/sysusers').respond(200, {'@id': '@id1', id: '1'});
		var resource = myResource('/sysusers/');
		
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    
	    myLimasVMService.addObject( {'@id': '@id1', id: '1'}, 'system user', resource, 'systemUsers', function(result) {
	    	
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(1);
	    expect(myLimasVMService.limasVirtualModel.systemUsers[0].id).toBe('1');	    
	    expect(callbackInvoked).toBe(true);
	  });	
	
	it('should update an object', function () {
		myHttpBackend.expect('PUT', '/sysusers').respond(200, {'@id': '@id1', id: '1', name: 'name_new'});
		var resource = myResource('/sysusers/', {}, {update: {method: 'PUT'}});
		
	    var callbackInvoked = false;
	    
	    myLimasVMService.limasVirtualModel.systemUsers = []
	    myLimasVMService.limasVirtualModel.systemUsers.push({'@id': '@id1', id: '1', name: 'name'})
	
	    
	    myLimasVMService.updateObject( myLimasVMService.limasVirtualModel.systemUsers[0], {'@id': '@id1', id: '1', name: 'name_new'}, 'system user', resource, function(result) {
	    	
	    	callbackInvoked = true
	    }, null)
	    myHttpBackend.flush();
	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers.length).toBe(1);
	    expect(myLimasVMService.limasVirtualModel.systemUsers[0].id).toBe('1');	    
	    expect(myLimasVMService.limasVirtualModel.systemUsers[0].name).toBe('name_new');
	    expect(callbackInvoked).toBe(true);
	  });	
	
	

});