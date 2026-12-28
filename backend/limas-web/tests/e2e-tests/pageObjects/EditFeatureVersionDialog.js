/** @constructor */
var EditFeatureVersionDialog = function() {
	

	this.versionInput = element(by.id('inputeditVersionName')) 
	
	// buttons:
	this.cancelButton  = element(by.id('cancelButtonEditFeatureVersion'))
	this.applyButton = element(by.id('applyButtonEditFeatureVersion'))
	
	this.header = element(by.id('editVersionCtrl')).element(by.tagName('h4'))
	
	this.apply = function() {
		this.applyButton.click()
		browser.sleep(500)

	}
	
	this.cancel = function() {
		this.cancelButton.click()
		browser.sleep(500)

	}
	
	this.setVersion = function(name) {
		this.versionInput.clear().sendKeys(name);
	}

};

module.exports = EditFeatureVersionDialog;