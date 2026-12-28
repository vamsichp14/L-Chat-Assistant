/** @constructor */
var EditUserDialog = function() {
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}
	
	this.firstNameInput = element(by.id('editUserCtrl')).element(by.id('inputeditUserFirstName'))
	this.lastNameInput = element(by.id('editUserCtrl')).element(by.id('inputeditUserLastName'))
	this.eMailInput = element(by.id('editUserCtrl')).element(by.id('inputeditUserEMail'))
	this.contactInput = element(by.id('editUserCtrl')).element(by.id('inputeditUserContact'))
	this.hardwareIdInput = element(by.id('editUserCtrl')).element(by.model('hardwareID'))
	this.addHardwareIdButton = element(by.id('editUserCtrl')).element(by.id('addHardwareIdButton'))
	this.companyInput = element(by.id('editUserCtrl')).element(by.id('inputeditUserCompany'))
	
	this.contactInput = element(by.id('editUserCtrl')).element(by.model('user.contact'))
	this.localInput = element(by.id('editUserCtrl')).element(by.model('user.local'))

	this.userGroupSelection = element(by.id('editUserCtrl')).element(by.id('userEditUserGroups'))
	
	
	this.cancelButton  = element(by.id('editUserCtrl')).element(by.id('cancelButton'))
	this.applyButton = element(by.id('editUserCtrl')).element(by.id('applyButton'))
	this.header = element(by.id('editUserCtrl')).element(by.tagName('h4'))
	
	this.setText = function(element, text) {
		element.clear().sendKeys(text);
	}
	
	this.apply = function() {
		scrollAndClick(this.applyButton)
		browser.sleep(500)		
	}
	
	this.cancel = function() {
		scrollAndClick(this.cancelButton)
		browser.sleep(500)		
	}

	this.addHardwareId = function(value, hwidIndex) {
		// click on add button
		this.addHardwareIdButton.click();
		element(by.id('editUserCtrl')).element(by.id('input' + hwidIndex)).sendKeys(value);

	}
	

	
};

module.exports = EditUserDialog;