var EditProfileDialog = require('./EditProfileDialog.js');
	
/** @constructor */
var ProfilesPage = function() {

	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}
	
	// filters:
	this.profileFilter = element(by.model('profileFilter'))
	this.featureFilter = element(by.model('featureFilter'))

	
	// actions:
	this.addButton = element(by.id('addProfileButton'))
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/profiles');
	};
	
	// profiles:
	this.getProfiles = function() {
		return element.all(by.repeater('profile in profiles'))
	}
	
	this.getMainSection = function(profile) {
		return profile.all(by.css('.list-group-item')).get(0)
	}
	
	this.getFeaturesAndRolesSection = function(profile) {
		return profile.all(by.css('.list-group-item')).get(1)
	}
	
	this.getProfileEditButton = function(profile) {
		return profile.element(by.id('editProfileButton'));
	}
	
	this.getProfileDeleteButton = function(profile) {
		return profile.element(by.id('deleteProfileButton'));
	}

	this.getFeaturesAndRolesEditButton = function(profile) {
		return profile.element(by.id('featuresAndRolesEditButton'));
	}

	this.getFeaturesAndRolesSaveButton = function(profile) {
		return profile.element(by.id('featuresAndRolesSaveButton'));
	}
	
	this.getFeaturesAndRolesCancelButton = function(profile) {
		return profile.element(by.id('featuresAndRolesCancelButton'));
	}
	
	this.getProfileName = function(profile) {
		return profile.element(by.binding('profile.name')).getText()
	}
	
	this.getAssignedUserCount = function(profile) {
		return profile.element(by.binding('profile.assignedUserCount')).getText()
	}
	
	this.getAssignedLicenseCount = function(profile) {
		return profile.element(by.binding('profile.assignedLicenseCount')).getText()
	}
	
	this.getProfileRolesColumnHeaders = function(profile) {
		return profile.all(by.repeater('role in getSortedProfileRoles(profile)'))
	}
	
	this.getFeatureRows = function(profile) {
		return profile.all(by.repeater('featureNode in featuresToShowArray'))
	}
	
	
	this.findProfileByName = function(name) {
		var profiles =  element.all(by.repeater('profile in profiles'))
		
		return profiles.
		filter(function(elem, index) {
			  return elem.element(by.binding('profile.name')).getText().then(function(text) {
			    return text == name;
			  });
			}).
			first();
	}
	
	
	this.deleteProfile = function(profile) {
		scrollAndClick(this.getProfileDeleteButton(profile))
		browser.sleep(500)

		// click on YES button
		var button = element(by.buttonText('Yes'))
		button.click();
	}
	
	this.createProfile = function(name) {
		scrollAndClick(this.addButton);
		browser.sleep(500)
		
		var dialog = new EditProfileDialog();
		dialog.setName(name)
		dialog.apply();
		
		return this.findProfileByName(name);
	}
	
	this.getMatrixHeaderText = function(profile, column) {
		return this.getProfileRolesColumnHeaders(profile).get(column).getText();
	}
	
	this.getFeatureName = function(profile, row) {		
		return this.getFeatureRows(profile).get(row).element(by.binding('featureNode.feature.name')).getText();
	}
	
	this.getVersion = function(profile, row, column) {
		return this.getFeatureRows(profile).get(row).all(by.repeater('role in getSortedProfileRoles(profile)')).get(column).getText()
	}

	this.getWriteableVersion = function(profile, row, column) {
		return this.getFeatureRows(profile).get(row).all(by.repeater('role in getSortedProfileRoles(profile)')).get(column).$('option:checked').getText()
	}


	this.setVersion = function(profile, row, column, value) {
		this.getFeatureRows(profile).get(row).all(by.repeater('role in getSortedProfileRoles(profile)')).get(column).element(by.cssContainingText('option', value)).click()
	}
	

};

module.exports = ProfilesPage;