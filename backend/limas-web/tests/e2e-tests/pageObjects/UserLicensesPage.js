var EditUserDialog = require('./EditUserDialog.js');
var CreateUserLicenseDialog = require('./CreateUserLicenseDialog.js');

/** @constructor */
var UserLicensesPage = function() {
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}	
	
	// filters:
	this.userStateFilter = element(by.id('userStateFilter'))
	this.profilesFilter = element(by.id('profilesFilter'))
	this.firstNameFilter = element(by.model('firstNameFilter'))
	this.secondNameFilter = element(by.model('secondNameFilter'))
	this.eMailFilter = element(by.model('eMailFilter'))
	this.companyFilter = element(by.model('companyFilter'))
	this.contactPersonFilter = element(by.model('contactPersonFilter'))
	this.localFilter = element(by.model('localFilter'))
	this.expirationDateFilter = element(by.id('expirationDateFilter'))
	this.maintenanceDateFilter = element(by.id('maintenanceDateFilter'))
	
	
	
	
	// actions:
	this.presentationPanel = element(by.id('presentationPanel'))
	this.switchLicenseMatrixOrientationButton = element(by.id('toggleMatrixCheckbox'))
	this.showAllLicensesButton = element(by.id('showAllLicensesButton'))
	this.hideAllLicensesButton = element(by.id('addUserCtrlButton'))

    this.usersPanel = element(by.id('usersPanel'))
	this.addButton = element(by.id('addUserCtrlButton'))

    this.licensesPanel = element(by.id('licensesPanel'))
	this.selectAllButton = element(by.buttonText('Select all'))
	this.deselectAllButton = element(by.buttonText('Clear selections'))
	this.deleteSelectedUserLicensesButton = element(by.id('deleteSelectedUserLicensesButton'))
	
	this.prolongExpirationDateButton = element(by.id('prolongExpirationDateButton'))
	this.expirationDateInput = element(by.id('inputExpirationDate'))
	
	this.prolongExpirationDaysButton = element(by.id('prolongExpirationDaysButton'))
	this.expirationDaysInput = element(by.model('expirationDays'))
	
	this.synchronizeDatesCheckbox = element(by.model('synchronizeDates'))
	
	this.prolongMaintenanceDateButton = element(by.id('prolongMaintenanceDateButton'))
	this.maintenanceDateInput = element(by.model('inputMaintenanceDate'))
	
	this.prolongMaintenanceDaysButton = element(by.id('prolongMaintenanceDaysButton'))
	this.expirationDaysInput = element(by.model('expirationDays'))

    this.exportPanel = element(by.id('exportPanel'))
	this.sendSelectedUserLicensesPerMailButton = element(by.id('sendSelectedUserLicensesPerMailButton'))
	this.downloadSelectedUserLicenses = element(by.id('downloadSelectedUserLicenses'))
	
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/userLicenses');
	};
	
	this.openPanel = function(panel) {
		panel.all(by.tagName('a')).first().click();
		browser.sleep(500);
	}


	//  users:
	this.getUsers = function() {
		return element.all(by.repeater('user in users'))
	}
	
	this.getUserDeleteButton = function(user) {
		return user.element(by.id('userDeleteButton'))
	} 
	
	this.getUserEditButton = function(user) {
		return user.element(by.id('userEditButton'))
	} 
	
	this.getUser = function(index) {
		return element(by.repeater('user in users').row(index));
	}
	
	this.getUserByMail = function(mail) {
		var allUsers = element.all(by.repeater('user in users'));
		
		return allUsers.
			filter(function(elem, index) {
			  return elem.element(by.binding('user.email')).getText().then(function(text) {
			    return text == mail;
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
	
	
	this.getUserName = function(user) {
		return user.element(by.binding('user.firstName')).getText()
	}
	
	this.getUserCompany = function(user) {
		return user.element(by.binding('user.company')).getText()
	}
	
	this.getUserMail = function(user) {
		return user.element(by.binding('user.email')).getText()
	}
	
	this.getLicenseAddButton = function(user) {
		return user.element(by.id('addLicenseButton'));
	}
	
	this.deleteUser = function(user) {
		scrollAndClick(this.getUserDeleteButton(user))
		browser.sleep(500)
		
		// click on YES button
		var button = element(by.buttonText('Yes'))
		button.click();
	}
	
	this.createUser = function(suffix) {
		var dialog = new EditUserDialog();
		
		this.openPanel(this.usersPanel);
		this.addButton.click();
		browser.sleep(500)
		
		dialog.setText( dialog.firstNameInput, 	'TEST_FIRST_NAME_' 	+  suffix);
		dialog.setText( dialog.lastNameInput, 	'TEST_LAST_NAME_' 	+  suffix);
		dialog.setText( dialog.eMailInput,    	'TEST_MAIL_' 		+  suffix + '@mail.com');
		dialog.setText( dialog.contactInput, 	'TEST_CONTACT_' 	+  suffix);
		dialog.addHardwareId( 'TEST_HW_ID_0', 0);
		dialog.setText( dialog.companyInput, 	'TEST_COMPANY_' 	+  suffix);
		dialog.setText( dialog.contactInput, 	'TEST_CONTACT_' 	+  suffix);
	
		dialog.apply();
		
		return this.getUserByMail('TEST_MAIL_' 		+  suffix + '@mail.com');
	}
	
	this.createDefaultLicense = function(user) {
		var dialog = new CreateUserLicenseDialog();

		// show all licenses
		this.openPanel(this.presentationPanel);
		this.showAllLicensesButton.click();
		browser.sleep(500)

		scrollAndClick(this.getLicenseAddButton(user));
		browser.sleep(500)

		dialog.next(); // hd id
		dialog.next(); // profile
		dialog.next(); // role
		dialog.next(); // expiration dates
		dialog.complete(); // summary
		browser.sleep(500)
		
		user = this.getUserByMail(this.getUserMail(user));
		return user;
	}
	
	
	
	
	this.getLicense = function(user, index) {
		user.all(by.repeater('profileForLicenses in getAssignedProfiles(user)')).get(index)
	}
	
	this.getLicenseExpirationDate = function(user, row, column) {
		return user.all(by.repeater('hwid in user.hardwareIds')).get(row + 1).all(by.repeater('profileForLicenses in getAssignedProfiles(user)')).get(column).element(by.id('expirationDate')).getText()
	}
	this.getLicenseMaintenanceDate = function(user, row, column) {
		return user.all(by.repeater('hwid in user.hardwareIds')).get(row + 1).all(by.repeater('profileForLicenses in getAssignedProfiles(user)')).get(column).element(by.id('maintenanceDate')).getText()
	}
	
	this.clickSynchronizeDatesCheckbox = function() {
		element(by.id('synchronizeDatesCheckbox')).element(by.css('.check')).click();
	}
	
	this.clickLicense = function(user, row, column) {
		scrollAndClick(user.all(by.repeater('hwid in user.hardwareIds')).get(row + 1).all(by.repeater('profileForLicenses in getAssignedProfiles(user)')).get(column).element(by.binding('license.profileRole.name')));
	}
		
	
};

module.exports = UserLicensesPage;