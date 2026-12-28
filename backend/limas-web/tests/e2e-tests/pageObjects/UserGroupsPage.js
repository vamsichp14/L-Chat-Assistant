var AddUserGroupDialog = require('./AddUserGroupDialog.js');

/** @constructor */
var UserGroupsPage = function() {

	// filters:
	this.userGroupNameFilter = element(by.model('userGroupNameFilter'))

	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/userGroups');
	};
	
	// userGroups
	this.getUserGroups = function() {
		return element.all(by.repeater('node in userGroups'))
	}
	
	this.getRoot = function() {
		//return element.all(by.repeater('node in userGroups')).first()
		return element.all(by.repeater('node in userGroups')).
			filter(function(elem, index) {
			  return elem.all(by.binding('node.name')).first().getText().then(function(text) {
			    return text !== '';
			  });
			}).
			first()
	}
	
	this.getNode = function(name) {
		return element.all(by.id('id' + name)).
			filter( function(node) {
				return node.getText().then(function(text) {
					return text === name;
				});
			}).
			first();
	}

	this.getChildGroup = function(parent, name) {
		
		return parent.all(by.repeater('node in node.children')).
			filter(function(elem, index) {

				return elem.all(by.binding('node.name')).first().getText().then(function(text) {
					return text === name;
				});
			}).
			first()
		
	}
	

	this.getChildGroups = function(parent) {
		return parent.all(by.repeater('node in node.children'))
	}

	this.getCreateGroupButton = function(group) {		
		return group.all(by.id('addGroupButton')).first();
	}
	
	this.getEditGroupButton = function(group) {		
		return group.all(by.id('editGroupButton')).first();
	}
	
	this.getDeleteGroupButton = function(group) {		
		return group.all(by.id('deleteGroupButton')).first();
	}
	
	this.getApplyGroupEditingButton = function() {		
		return element.all(by.id('applyGroupEditingButton')).first();
	}
	this.getCancelGroupEditingButton = function() {		
		return element.all(by.id('cancelGroupEditingButton')).first();
	}
	
	
	
	this.getToggleChildrenButton = function(group) {
		return group.all(by.id('toggleGroupChildrenButton')).first();
	}
	
	this.deleteGroup = function(group) {
		browser.actions().mouseMove(group).perform();
		this.getDeleteGroupButton(group).click();
		browser.sleep(500)

		// click on YES button
		var button = element(by.buttonText('Yes'))
		button.click();
	}
	
	this.createGroup = function(parent, name) {


		browser.actions().mouseMove(parent).perform();
		browser.sleep(500)
		this.getCreateGroupButton(parent).click();
		browser.sleep(500)
		
		var dialog = new AddUserGroupDialog();
		dialog.setName(name);
		dialog.apply();
	}
	
	
	
//	this.getDeleteButton = function(index) {
//		return element(by.repeater('node in userGroups').row(index)).element(by.id('systemUserDeleteButton'))
//	} 
//	
//	this.getEditButton = function(index) {
//		return element(by.repeater('systemUser in systemUsers').row(index)).element(by.id('systemUserEditButton'))
//	} 
	
//	this.getSystemUser = function(index) {
//		return element(by.repeater('systemUser in systemUsers').row(index));
//	}
//	
//	this.getSystemUserByUsername = function(username) {
//		var allUsers = element.all(by.repeater('systemUser in systemUsers'));
//		return allUsers.
//			filter(function(elem, index) {
//			  return elem.element(by.binding('systemUser.userName')).getText().then(function(text) {
//			    return text == username;
//			  });
//			}).
//			first()
//	}
//	
//
//	
};

module.exports = UserGroupsPage;