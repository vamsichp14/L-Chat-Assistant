/** @constructor */
var NewLicenseDialog = function() {
	
	
	this.cancelButton  = element(by.id('newLicenseCtrl')).element(by.buttonText('Cancel'))
	this.nextButton = element(by.id('newLicenseCtrl')).element(by.buttonText('Next'))
	this.completeButton = element(by.id('newLicenseCtrl')).element(by.buttonText('Complete'))
	this.previousButton = element(by.id('newLicenseCtrl')).element(by.buttonText('Previous'))
	this.header = element(by.id('newLicenseCtrl')).element(by.tagName('h3'))
	this.addProfileButton = element(by.id('newLicenseCtrl')).element(by.buttonText('Add'))
	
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
	
	this.selectDefaultGroup = function() {
		element(by.id('groupTree')).all(by.tagName('i')).first().click()
	}
	
};

module.exports = NewLicenseDialog;