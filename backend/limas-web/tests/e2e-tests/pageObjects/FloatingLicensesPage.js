var CreateFloatingLicenseDialog = require('./CreateFloatingLicenseDialog.js');

/** @constructor */
var FloatingLicensesPage = function() {
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}	
	
	// filters:
	this.profilesFilter = element(by.id('profilesFilter'))
	this.nameFilter = element(by.model('nameFilter'))
	this.expirationDateFilter = element(by.id('expirationDateFilter'))
	this.maintenanceDateFilter = element(by.id('maintenanceDateFilter'))
	this.userGroupFilter = element(by.id('userGroupFilter'))
	
	
	// actions:
	this.presentationPanel = element(by.id('presentationPanel'))
	this.switchLicenseMatrixOrientationButton = element(by.id('toggleMatrixCheckbox'))

	this.licensesPanel = element(by.id('licensesPanel'))
	this.selectAllButton = element(by.buttonText('Select all'))
	this.deselectAllButton = element(by.buttonText('Clear selections'))
	this.deleteSelectedUserLicensesButton = element(by.id('deleteSelectedFloatingLicensesButton'))
	
	this.prolongExpirationDateButton = element(by.id('prolongExpirationDateButton'))
	this.expirationDateInput = element(by.id('inputExpirationDate'))
	
	this.prolongExpirationDaysButton = element(by.id('prolongExpirationDaysButton'))
	this.expirationDaysInput = element(by.model('expirationDays'))
	
	this.synchronizeDatesCheckbox = element(by.model('synchronizeDates'))
	
	this.prolongMaintenanceDateButton = element(by.id('prolongMaintenanceDateButton'))
	this.maintenanceDateInput = element(by.id('inputMaintenanceDate'))
	
	this.prolongMaintenanceDaysButton = element(by.id('prolongMaintenanceDaysButton'))
	this.maintenanceDaysInput = element(by.model('maintenanceDays'))
	
	this.numberOfLicensesButton = element(by.id('numberOfLicensesButton'))
	this.numberOfLicensesInput = element(by.model('numberOfLicenses'))
	
	this.maxCheckoutTimeButton = element(by.id('maxCheckoutTimeButton'))
	this.maxCheckoutTimeInput = element(by.model('maxCheckoutTime'))

	
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/floatingLicenses');
	};
	
	this.openPanel = function(panel) {
		panel.all(by.tagName('a')).first().click();
		browser.sleep(500);
	};

	this.getUserGroups = function() {
		return element.all(by.repeater('userGroup in userGroups '))
	}
	
	
	this.getUserGroup = function(index) {
		return element(by.repeater('userGroup in userGroups').row(index));
	}
	
	this.getUserGroupByName = function(name) {
		var allUsers = element.all(by.repeater('userGroup in userGroups'));
		
		return allUsers.
			filter(function(elem, index) {
			  return elem.element(by.binding('userGroup.name')).getText().then(function(text) {
			    return text == name;
			  });
			}).
			first()
	}
	
	this.getMainSection = function(user) {
		return user.all(by.css('.list-group-item')).get(0)
	}
	
	this.getLicenseSection = function(user) {
		return user.all(by.css('.list-group-item')).get(1)
	}
	
	
	this.getGroupName = function(user) {
		return user.element(by.binding('userGroup.name')).getText()
	}
	
	this.getNumberOfUsersInGroup = function(user) {
		return user.element(by.binding('userGroup.numberOfUsers')).getText()
	}
	
	this.getNumberOfChildGroups = function(user) {
		return user.element(by.binding('userGroup.children.length')).getText()
	}
	
	this.getLicenseAddButton = function(user) {
		return user.element(by.id('addFloatingLicenseButton'));
	}
	
	this.clickLicense = function(userGroup, index) {
		scrollAndClick(userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).get(index));
	}
	
	this.deleteFloatingLicense = function(userGroup) {

		scrollAndClick(this.deleteSelectedUserLicensesButton)
		browser.sleep(500)
		scrollAndClick(element(by.id('confirmActionCtrlFL')).element(by.buttonText('Apply')))
		browser.sleep(500)
	}
	
	this.createDefaultFloatingLicense = function(userGroup) {
		var dialog = new CreateFloatingLicenseDialog();
		scrollAndClick(this.getLicenseAddButton(userGroup));
		browser.sleep(500)
		
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.complete();
	}
	
	this.getFloatingLicense = function(userGroup, index) {
		userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).get(index)
	}
	
	this.getFloatingLicenseExpirationDate = function(userGroup, index) {
		return userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).get(index).element(by.id('expirationDate')).getText()
	}
	this.getFloatingLicenseMaintenanceDate = function(userGroup, index) {
		return userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).get(index).element(by.id('maintenanceDate')).getText()
	}
	
	this.clickSynchronizeDatesCheckbox = function() {
		element(by.id('synchronizeDatesCheckbox')).element(by.css('.check')).click();
	}

	this.setDate = function(dateInput, date) {
		dateInput.element(by.tagName('input')).clear().sendKeys(date);
	}
	
};

module.exports = FloatingLicensesPage;