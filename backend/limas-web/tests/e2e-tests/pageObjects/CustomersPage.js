var CreateFloatingLicenseDialog = require('./CreateFloatingLicenseDialog.js');
var AddCustomerDialog = require('./AddCustomerDialog.js');



/** @constructor */
var CustomersPage = function() {
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}	
	
	// filters:
	this.profilesFilter = element(by.id('customersProfilesFilter'))
	this.customerNameFilter = element(by.model('customerNameFilter'))
	
	
	// actions:
	this.addCustomerButton = element(by.id('addCustomerButton'))
	
	this.selectAllButton = element(by.buttonText('Select all'))
	this.deselectAllButton = element(by.buttonText('Deselect all'))
	this.deleteSelectedFloatingLicensesButton = element(by.id('deleteSelectedFloatingLicensesButton'))
	
	this.prolongExpirationDateButton = element(by.id('prolongExpirationDateButton'))
	this.expirationDateInput = element(by.model('expirationDate'))
	
	this.prolongExpirationDaysButton = element(by.id('prolongExpirationDaysButton'))
	this.expirationDaysInput = element(by.model('expirationDays'))
	
	this.synchronizeDatesCheckbox = element(by.model('synchronizeDates'))
	
	this.prolongMaintenanceDateButton = element(by.id('prolongMaintenanceDateButton'))
	this.expirationDateInput = element(by.model('expirationDate'))
	
	this.prolongMaintenanceDaysButton = element(by.id('prolongMaintenanceDaysButton'))
	this.expirationDaysInput = element(by.model('expirationDays'))
	
	this.numberOfLicensesButton = element(by.id('numberOfLicensesButton'))
	this.numberOfLicensesInput = element(by.model('numberOfLicenses'))
	
	this.maxCheckoutTimeButton = element(by.id('maxCheckoutTimeButton'))
	this.maxCheckoutTimeInput = element(by.model('maxCheckoutTime'))

	
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/floatingLicenses');
	};
	
	// system users:
	this.getCustomers = function() {
		return element.all(by.repeater('customer in customers'))
	}
	
	
	this.getCustomer = function(index) {
		return element(by.repeater('customer in customers').row(index));
	}
	
	this.getCustomerByName = function(name) {
		var allUsers = element.all(by.repeater('customer in customers'));
		
		return allUsers.
			filter(function(elem, index) {
			  return elem.element(by.binding('customer.name')).getText().then(function(text) {
			    return text == name;
			  });
			}).
			first()
	}
	
	this.getMainSection = function(customer) {
		return customer.all(by.css('.list-group-item')).get(0)
	}
	
	this.getDeleteCustomerButton =  function(customer) {
		return customer.element(by.id('deleteCustomerButton'))
	}
	
	this.deleteCustomer = function(customer) {
		this.getDeleteCustomerButton(customer).click();
		//click on YES button
		var button = element(by.buttonText('Yes'))
		expect(button.isPresent()).toBe(true)
		button.click();
		
	}
	
	this.createCustomer = function(name) {
		this.addCustomerButton.click();
		browser.sleep(500);
		var dialog = new AddCustomerDialog();
		
		dialog.nameInput.sendKeys(name);
		dialog.groupInput.sendKeys(name + '_GROUP');
		dialog.hardwareIdInput.sendKeys(name + 'HW_ID');
		dialog.systemUserNameInput.sendKeys(name + 'USER');
		dialog.password.sendKeys('$1TestCustomer_' + name);
		dialog.passwordRepeat.sendKeys('$1TestCustomer_' + name);
		dialog.apply();
		
		return this.getCustomerByName(name);
	}
	
	
	this.getEditCustomerButton =  function(customer) { 
		return customer.element(by.id('editCustomerButton'))
	}
	this.getCreateServerLicenseButton =  function(customer) { 
		return customer.element(by.id('createServerLicenseButton'))
	}
	
	
	this.getLicenseSection = function(customer) {
		return customer.all(by.css('.list-group-item')).get(1)
	}
	
	
	this.getCustomerName = function(customer) {
		return customer.element(by.binding('customer.name')).getText()
	}
	
	this.getServerHardwareID = function(customer) {
		return customer.element(by.binding('customer.serverHardwareID')).getText()
	}
	
	this.getSystemUserName = function(customer) {
		return customer.element(by.binding('customer.systemuser.userName')).getText()
	}
	
//	this.getGroupName = function(customer) {
//		return customer.element(by.id('customerGroupName')).getText()
//	}
	
	
	this.getGroupName = function(customer) {
		return customer.element(by.binding('customer.userGroup.name')).getText()
	}
	
	this.getGroup = function(customer) {
		return customer.element(by.id('customerGroup')).getText()
	}
	
	this.getLicenseAddButton = function(customer) {
		return customer.element(by.id('addCustomerFloatingLicenseButton'));
	}
	
	this.clickLicense = function(userGroup, index) {
		scrollAndClick(userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).get(index));
	}
	
	this.deleteFloatingLicense = function(customer) {
		scrollAndClick(this.deleteSelectedFloatingLicensesButton)
		browser.sleep(500)
		scrollAndClick(element(by.id('confirmActionCtrlFL')).element(by.buttonText('Apply')))
		browser.sleep(500)
	}
	
	this.createDefaultFloatingLicense = function(customer) {
		var dialog = new CreateFloatingLicenseDialog();
		scrollAndClick(this.getLicenseAddButton(customer));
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
	
};

module.exports = CustomersPage;