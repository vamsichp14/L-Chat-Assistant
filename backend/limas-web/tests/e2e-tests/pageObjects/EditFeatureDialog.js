/** @constructor */
var EditFeatureDialog = function() {
	

	this.nameInput = element(by.id('inputeditFeatureName')) 
	this.idInput = element(by.id('inputeditFeatureID'))

	
	// buttons:
	this.cancelButton  = element(by.id('cancelButtonEditFeatures'))
	this.applyButton = element(by.id('applyButtonEditFeatures'))
	
	this.header = element(by.id('editFeatureCtrl')).element(by.tagName('h4'))
	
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
	
	this.setID = function(id) {
		this.idInput.clear().sendKeys(id);
	}
	

};

module.exports = EditFeatureDialog;