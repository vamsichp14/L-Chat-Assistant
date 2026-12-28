/** @constructor */
var UserSettingsDialog = function() {
	this.nameInput = element(by.id('userSettingsCtrl')).element(by.model('user.userName')) 
	this.firstNameInput = element(by.id('userSettingsCtrl')).element(by.model('user.firstName'))
	this.lastNameInput = element(by.id('userSettingsCtrl')).element(by.model('user.lastName'))
	this.companyInput = element(by.id('userSettingsCtrl')).element(by.model('user.company'))
	this.eMailInput = element(by.id('userSettingsCtrl')).element(by.id('inputeditSuperuserEMail'))
	this.password = element(by.id('userSettingsCtrl')).element(by.id('inputeditPassword'))
	this.passwordRepeat = element(by.id('userSettingsCtrl')).element(by.id('inputeditPasswordRepeat'))
	
	this.cancelButton  = element(by.id('userSettingsCtrl')).element(by.id('cancelButton'))
	this.applyButton = element(by.id('userSettingsCtrl')).element(by.id('applyButton'))
	
	this.setText = function(element, text) {
		element.clear().sendKeys(text);
	}
	
	this.apply = function() {
		this.applyButton.click()
	}
	
	this.cancel = function() {
		this.cancelButton.click()
	}
	

};

module.exports = UserSettingsDialog;