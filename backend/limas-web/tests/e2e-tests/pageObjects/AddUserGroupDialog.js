/** @constructor */
var AddUserGroupDialog = function() {
	

	this.nameInput = element(by.id('addUserGroupCtrl')).element(by.id('inputaddUserGroupName')) 

	
	// buttons:
	this.cancelButton  = element(by.id('addUserGroupCtrl')).element(by.id('cancelButtonAddGroup'))
	this.applyButton = element(by.id('addUserGroupCtrl')).element(by.id('applyButtonAddGroup'))
	
	this.header = element(by.id('addUserGroupCtrl')).element(by.tagName('h4'))
	
	this.apply = function() {
		this.applyButton.click()
		browser.sleep(500)

	}
	
	this.cancel = function() {
		this.cancelButton.click()
		browser.sleep(500)

	}
	
	this.setName = function(name) {
		this.nameInput.clear().sendKeys(name);
	}

};

module.exports = AddUserGroupDialog;