// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}

/** @constructor */
var EditProfileDialog = function() {
	

	this.nameInput = element(by.id('profileNameInputID')) 
	this.features = element(by.repeater('feature in features'))
	this.roles = element(by.repeater('role in roles'))
	
	this.addRoleButton = element(by.id('addRoleButton'))
	this.roleNameInput = element.all(by.model('$data')).get(0)
	this.roleValueInput = element.all(by.model('$data')).get(1)
	
	// buttons:
	this.cancelButton  =element(by.id('cancelButtonEditProfiles'))
	this.applyButton = element(by.id('applyButtonEditProfiles'))
	
	this.apply = function() {
		scrollAndClick(this.applyButton);
	}
	
	this.cancel = function() {
		this.cancelButton.click()
		browser.sleep(500)			
	}
	
	this.setName = function(name) {
		this.nameInput.clear().sendKeys(name);
	}
	
	this.createRole = function(name, value, index) {
		scrollAndClick(this.addRoleButton);
		browser.sleep(500)
		
		element.all(by.model('role.name')).get(index).clear().sendKeys(name)
		element.all(by.model('role.value')).get(index).clear().sendKeys(value)
	}
	
	this.createFeature = function(featureName, index) {
		
		var button =  element(by.id('featureSelectionId')).element(by.tagName('button'));
		button.click();

		// iterate over li elements and look for machting featureName
		var feature = element(by.id('featureSelectionId')).all(by.tagName('a')).
			filter(function(elem, index) {
			  return elem.getText().then(function(text) {
			    return text == featureName;
			  });
			}).
			first()

		// click on feature	
		feature.click();
		browser.sleep(500)

	}	
	
	

};

module.exports = EditProfileDialog;