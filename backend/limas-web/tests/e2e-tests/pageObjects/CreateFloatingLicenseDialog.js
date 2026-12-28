/** @constructor */
var CreateFloatingLicenseDialog = function() {
	
	
	this.cancelButton  = element(by.id('newFloatingLicenseCtrl')).element(by.buttonText('Cancel'))
	this.nextButton = element(by.id('newFloatingLicenseCtrl')).element(by.buttonText('Next'))
	this.completeButton = element(by.id('newFloatingLicenseCtrl')).element(by.buttonText('Complete'))
	this.previousButton = element(by.id('newFloatingLicenseCtrl')).element(by.buttonText('Previous'))
	
	
	this.next = function() {
		this.nextButton.click()
	}

	this.complete = function() {
		this.completeButton.click()
		browser.sleep(500)		
	}

	
	this.cancel = function() {
		this.cancelButton.click()
		browser.sleep(500)		
	}
	
	this.previous = function() {
		this.previousButton.click()
	}	
	

	
};

module.exports = CreateFloatingLicenseDialog;