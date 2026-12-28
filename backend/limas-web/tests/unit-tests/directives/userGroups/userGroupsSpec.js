describe('userGroups directive', function() {

	var $rootScope;
	var $compile;
	
	beforeEach(module('templates'));
	beforeEach(module('limasApp', function($provide) {
	      $provide.decorator('UserGroupService', function () {

	          return { getUserGroups : function() {
	        	  var groupRoot = createUserGroupWithGivenName('ROOT');
	        	  var groupSubA = createSubUserGroupWithGivenName('SUB_A', groupRoot);
	        	  var groupSubB = createSubUserGroupWithGivenName('SUB_B',groupRoot);
	        	  
	        	  return [groupRoot]
	          }
	          };
	        });
	 }));
	
	
	beforeEach(function () {
	    inject(function (_$rootScope_, _$compile_) {
	    	$rootScope = _$rootScope_;
	    	$compile   = _$compile_;
	    });
	});

	
	it('should fetch all user groups', function () {

		  var $scope = $rootScope.$new();
		  $scope.selectedUserGroup = null;
		  $scope.usergroupfilter = null
		  
		  var element = $compile('<user-groups treeid="test-tree" readonly="true" selected="selectedUserGroup" usergroupfilter="usergroupfilter"></user-groups>')($scope);
		  $rootScope.$digest();
//		  console.log(element)
		  
		  nodeLabel = element.find("#idNodeNameROOT");
		  expect(nodeLabel.length).not.toBe(0);
		  expect(nodeLabel.text()).toBe('ROOT');

		  nodeLabel = element.find("#idNodeNameSUB_A");
		  expect(nodeLabel.length).not.toBe(0);
		  expect(nodeLabel.text()).toBe('SUB_A');

		  nodeLabel = element.find("#idNodeNameSUB_B");
		  expect(nodeLabel.length).not.toBe(0);
		  expect(nodeLabel.text()).toBe('SUB_B');
		  
		  nodeLabel = element.find("#test-tree");
		  expect(nodeLabel.length).not.toBe(0);
		  
		  
	  });
	
	it('should initially be collapsed', function () {
		 var $scope = $rootScope.$new();
		  $scope.selectedUserGroup = null;
		  $scope.usergroupfilter = null
		  
		  var element = $compile('<user-groups treeid="test-tree" readonly="true" selected="selectedUserGroup" usergroupfilter="usergroupfilter"></user-groups>')($scope);
		  $rootScope.$digest();
		  
		  nodeLabel = element.find("#idTreeNodesROOT");
		  expect(nodeLabel.length).not.toBe(0);
		  expect(nodeLabel.hasClass('hidden')).toBe(true);

	});
	
//	it('should expand all', function () {
//		 var $scope = $rootScope.$new();
//		  $scope.selectedUserGroup = null;
//		  
//		  var element = $compile('<user-groups treeid="test-tree" readonly="true" selected="selectedUserGroup"></user-groups>')($scope);
//		  $rootScope.$digest();
//		  
//		  expandAllElement = element.find("#idExpandAll");
//		  expandAllElement.triggerHandler('click');
//		  
//		  nodeLabel = element.find("#idTreeNodesROOT");
//		  expect(nodeLabel.length).not.toBe(0);
//		  expect(nodeLabel.hasClass('hidden')).toBe(false);
//
//	});
	  

 
});