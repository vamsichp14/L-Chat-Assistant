/** @constructor */
var AddCustomerDialog = function() {

	this.nameInput = element(by.id('editCustomerCtrl')).element(by.id('inputeditCustomerName')) 
	this.groupInput = element(by.id('editCustomerCtrl')).element(by.id('inputeditUserGroupName')) 
	this.hardwareIdInput = element(by.id('editCustomerCtrl')).element(by.id('inputeditServerHardwareID')) 
	this.systemUserNameInput = element(by.id('editCustomerCtrl')).element(by.id('inputeditSystemuserName')) 
	this.password = element(by.id('editCustomerCtrl')).element(by.id('inputeditPassword'))
	this.passwordRepeat = element(by.id('editCustomerCtrl')).element(by.id('inputeditPasswordRepeat'))
	
	// buttons:
	this.cancelButton  = element(by.id('editCustomerCtrl')).element(by.id('cancelButtonAddCustomer'))
	this.applyButton = element(by.id('editCustomerCtrl')).element(by.id('applyButtonAddCustomer'))
	
	this.header = element(by.id('editCustomerCtrl')).element(by.tagName('h4'))
	
	this.apply = function() {
		this.applyButton.click()
		browser.sleep(500)

	}
	
	this.cancel = function() {
		this.cancelButton.click()
		browser.sleep(500)

	}
};

module.exports = AddCustomerDialog;