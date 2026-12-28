describe('User Groups page', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var UserGroupsPage = require('./pageObjects/UserGroupsPage.js');
	var AddUserGroupDialog = require('./pageObjects/AddUserGroupDialog.js');
	
	
	var loginPage = undefined;
	var userGroupsPage = undefined;
	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		userGroupsPage = new UserGroupsPage();
		navBarPage = new NavBarPage();

		userGroupsPage.get()
		loginPage.loginAsAdmin()
		
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
		
	it('should present filters', function() {
		expect(userGroupsPage.userGroupNameFilter.isPresent()).toBe(true);

	});

	
	it('should present a root element', function() {
		
		expect(userGroupsPage.getUserGroups().count()).toBeGreaterThan(0);				
		expect(userGroupsPage.getRoot().getText()).not.toBe('')

	});
	
	it('should create a child group', function() {
		
		var root = userGroupsPage.getRoot();
		browser.actions().mouseMove(root).perform();
		expect(userGroupsPage.getCreateGroupButton(root).isPresent()).toBe(true);
		userGroupsPage.getCreateGroupButton(root).click();
		browser.sleep(500)
		
		var dialog = new AddUserGroupDialog();
		dialog.setName('TEST_CHILD_GROUP');
		dialog.apply();


		browser.sleep(500)
		var child = userGroupsPage.getNode('TEST_CHILD_GROUP')
		expect(child.getText()).toContain('TEST_CHILD_GROUP')
		
		userGroupsPage.deleteGroup(child)
	});
	
	it('should delete a child group', function() {
		
		var root = userGroupsPage.getRoot();
		userGroupsPage.createGroup(root, 'TEST_CHILD_GROUP')
		
		var child = userGroupsPage.getNode('TEST_CHILD_GROUP')
		
		userGroupsPage.getChildGroups(root).count().then(function(numChilds) {
			userGroupsPage.deleteGroup(child)
			expect(userGroupsPage.getChildGroups(root).count()).toBe(numChilds - 1)
		})
		
		
	});
	
	it('should edit a group name', function() {
		var root = userGroupsPage.getRoot();
		
		userGroupsPage.getChildGroups(root).count().then(function(numChilds) {
			var GROUP_NAME = 'TEST_CHILD_GROUP_' + numChilds;
			userGroupsPage.createGroup(root, GROUP_NAME)		
		
			var child = userGroupsPage.getNode(GROUP_NAME)
			
			browser.actions().mouseMove(child).perform();
			userGroupsPage.getEditGroupButton(child).click();
			browser.sleep(500);

			element(by.model('editGroupNewName')).clear().sendKeys('TEST_CHILD_GROUP_MODIFIED')
			browser.sleep(500);
			userGroupsPage.getApplyGroupEditingButton().click();
			browser.sleep(500);
			
			var childModified = userGroupsPage.getNode('TEST_CHILD_GROUP_MODIFIED')
			expect(childModified.getText()).toContain('TEST_CHILD_GROUP_MODIFIED')
			
			userGroupsPage.deleteGroup(childModified)
		})

		
	});
	
/*	
	it('should move a user group', function() {
		
		var root = userGroupsPage.getRoot();

		// open root 
		//userGroupsPage.getToggleChildrenButton(root).click();

		userGroupsPage.getChildGroups(root).count().then(function(numChilds) {

			// create 2 child groups
			var GROUP_NAME_1 = 'TEST_CHILD_GROUP_' + numChilds;
			userGroupsPage.createGroup(root, GROUP_NAME_1)		
		
			var childA = userGroupsPage.getNode(GROUP_NAME_1)

			var GROUP_NAME_2 = GROUP_NAME_1 + '_A';
			userGroupsPage.createGroup(childA, GROUP_NAME_2)		
			var childAA = userGroupsPage.getNode(GROUP_NAME_2)

			//childA = userGroupsPage.getChildGroup(root, GROUP_NAME_1)

			var GROUP_NAME_3 = GROUP_NAME_1 + '_B';
			userGroupsPage.createGroup(childA, GROUP_NAME_3)		
			var childAB = userGroupsPage.getNode(GROUP_NAME_3)


			browser.sleep(500)
			
			// move childAB under childAA:
			browser.actions()
		      .mouseMove(childAB, {x: 0, y: 0}) // 0px from left, 0 px from top of childAB
		      .mouseDown()
		      .mouseMove({x: 20, y: 0}) // 60px to the right of current location
		      .perform().then(function() {

				browser.sleep(2000)

				browser.actions()
				  .mouseUp()
			      .perform().then(function() {

					  browser.sleep(2000)

						userGroupsPage.getChildGroups(childAA).count().then(function(numChilds) {
							console.log('chidl AA: ' + childAA.getText())
							expect(numChilds).toBe(1)
							//userGroupsPage.deleteGroup(childA)
						})
				  })

			  })
			
			
			
			
		})
		
	})
*/	
	

});