/** @constructor */
var SystemUsersPage = function() {

	// filters:
	this.userNameFilter = element(by.model('userNameFilter'))
	this.firstNameFilter = element(by.model('firstNameFilter'))
	this.secondNameFilter = element(by.model('secondNameFilter'))
	this.eMailFilter = element(by.model('eMailFilter'))
	this.companyFilter = element(by.model('companyFilter'))
	this.roleFilter = element(by.id('roleFilterId'))
	this.profilesFilter = element(by.id('systemUsersProfilesMultiSelect'))
	this.userGroups = element(by.id('systemUsersUserGroupsDropdown'))
	
	
	// actions:
	this.addButton = element(by.id('editSystemUserCtrlButton'))
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/systemUsers');
	};
	
	// system users:
	this.getSystemUsers = function() {
		return element.all(by.repeater('systemUser in systemUsers'))
	}
	
	this.getDeleteButton = function(index) {
		return element(by.repeater('systemUser in systemUsers').row(index)).element(by.id('systemUserDeleteButton'))
	} 
	
	this.getEditButton = function(index) {
		return element(by.repeater('systemUser in systemUsers').row(index)).element(by.id('systemUserEditButton'))
	} 
	
	this.getSystemUser = function(index) {
		return element(by.repeater('systemUser in systemUsers').row(index));
	}
	
	this.getSystemUserByUsername = function(username) {
		var allUsers = element.all(by.repeater('systemUser in systemUsers'));
		return allUsers.
			filter(function(elem, index) {
			  return elem.element(by.binding('systemUser.userName')).getText().then(function(text) {
			    return text == username;
			  });
			}).
			first()
	}

	this.deleteSystemUser = function(systemUser) {
		systemUser.element(by.id('systemUserDeleteButton')).click();

		browser.sleep(500)

		// click on YES button
		var button = element(by.buttonText('Yes'))
		expect(button.isPresent()).toBe(true)
		button.click();
		browser.sleep(500)
	}
	
};

module.exports = SystemUsersPage;