/** @constructor */
var EditSystemUserDialog = function() {
	this.nameInput = element(by.id('editSystemUserCtrl')).element(by.id('inputeditUserName')) 
	this.firstNameInput = element(by.id('editSystemUserCtrl')).element(by.model('systemUser.firstName'))
	this.lastNameInput = element(by.id('editSystemUserCtrl')).element(by.model('systemUser.lastName'))
	this.companyInput = element(by.id('editSystemUserCtrl')).element(by.model('systemUser.company'))
	this.eMailInput = element(by.id('editSystemUserCtrl')).element(by.model('systemUser.email'))
	this.role = element(by.id('editSystemUserCtrl')).element(by.model('isSuperuser'))
	//todo: profiles
	//todo: user groups
	
	this.password = element(by.id('editSystemUserCtrl')).element(by.id('inputeditPassword'))
	this.passwordRepeat = element(by.id('editSystemUserCtrl')).element(by.id('inputeditPasswordRepeat'))
	
	this.cancelButton  = element(by.id('editSystemUserCtrl')).element(by.id('cancelButton'))
	this.applyButton = element(by.id('editSystemUserCtrl')).element(by.id('applyButton'))
	this.header = element(by.id('editSystemUserCtrl')).element(by.tagName('h4'))
	
	this.setText = function(element, text) {
		element.clear().sendKeys(text);
	}
	
	this.apply = function() {
		this.applyButton.click()
	}
	
	this.cancel = function() {
		this.cancelButton.click()
	}
	
	this.setText = function(element, text) {
		element.clear().sendKeys(text);
	}
	
	this.clickRoleCheckbox = function() {
		element(by.id('editSystemUserCtrl')).element(by.id('superUserRole')).element(by.css('.check')).click();
	}
	

};

module.exports = EditSystemUserDialog;