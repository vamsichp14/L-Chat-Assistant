describe('Customers page', function() {
	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var CustomersPage = require('./pageObjects/CustomersPage.js');
	var CreateFloatingLicenseDialog = require('./pageObjects/CreateFloatingLicenseDialog.js');
	var AddCustomerDialog = require('./pageObjects/AddCustomerDialog.js');
	
	
	
	var loginPage = undefined;
	var customersPage = undefined;

	var numCustomers = 0;
	
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
		
		
	}	
	
	function connect() {
		customersPage.get()
		loginPage.loginAsAdmin()
		
		// fixme workaround until backend is properly integrated
		navBarPage.profilesNav.click()
		navBarPage.serverLicensingNav.click()		
	}
	
	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		customersPage = new CustomersPage();
		navBarPage = new NavBarPage();

		connect();
		
		customersPage.getCustomers().count().then(function(num) {
			numCustomers = num;
		})

		
	});	
	
	it('should present filters', function() {
		expect(customersPage.profilesFilter.isPresent()).toBe(true);
		expect(customersPage.customerNameFilter.isPresent()).toBe(true);		
	});

	it('should present actions', function() {
		expect(customersPage.addCustomerButton.isPresent()).toBe(true);
		expect(customersPage.selectAllButton.isPresent()).toBe(true);
		expect(customersPage.deselectAllButton.isPresent()).toBe(true);
		expect(customersPage.deleteSelectedFloatingLicensesButton.isPresent()).toBe(true);
		expect(customersPage.prolongExpirationDateButton.isPresent()).toBe(true);
		expect(customersPage.expirationDateInput.isPresent()).toBe(true);
		expect(customersPage.prolongExpirationDaysButton.isPresent()).toBe(true);
		expect(customersPage.expirationDaysInput.isPresent()).toBe(true);
		expect(customersPage.synchronizeDatesCheckbox.isPresent()).toBe(true);
		expect(customersPage.prolongMaintenanceDateButton.isPresent()).toBe(true);
		expect(customersPage.expirationDateInput.isPresent()).toBe(true);
		expect(customersPage.prolongMaintenanceDaysButton.isPresent()).toBe(true);
		expect(customersPage.expirationDaysInput.isPresent()).toBe(true);
		expect(customersPage.numberOfLicensesButton.isPresent()).toBe(true);
		expect(customersPage.numberOfLicensesInput.isPresent()).toBe(true);
		expect(customersPage.maxCheckoutTimeButton.isPresent()).toBe(true);
		expect(customersPage.maxCheckoutTimeInput.isPresent()).toBe(true);
		
		
		
	});
	
	it('should present customers', function() {
		var customer = customersPage.getCustomer(0);
		
		// check main section
		expect(customersPage.getMainSection(customer).getTagName()).toBe('div')
		
		expect(customersPage.getCustomerName(customer)).not.toBe('')
		expect(customersPage.getServerHardwareID(customer)).not.toBe('')
		expect(customersPage.getSystemUserName(customer)).not.toBe('')
		
		// check group section
		
		expect(customersPage.getLicenseSection(customer).getTagName()).toBe('div')
		expect(customersPage.getGroupName(customer)).toContain('User group')
		expect(customersPage.getLicenseAddButton(customer).isPresent()).toBe(true)
		
	});

	
	it('should create a customer', function() {
		customersPage.addCustomerButton.click();
		browser.sleep(500);
		var dialog = new AddCustomerDialog();
		
		dialog.nameInput.sendKeys('TEST_CUSTOMER_' + numCustomers);
		dialog.groupInput.sendKeys('TEST_CUSTOMER_GROUP');
		dialog.hardwareIdInput.sendKeys('TEST_CUSTOMER_HW_ID');
		dialog.systemUserNameInput.sendKeys('TEST_CUSTOMER_USER');
		dialog.password.sendKeys('$TestCustomer01');
		dialog.passwordRepeat.sendKeys('$TestCustomer01');

		dialog.apply();
		
		browser.sleep(500);
		
		expect(customersPage.getCustomers().count()).toBe(numCustomers + 1)
		
		var newcustomer = customersPage.getCustomerByName('TEST_CUSTOMER_' + numCustomers);
		
		expect(customersPage.getGroupName(newcustomer)).toContain('TEST_CUSTOMER_GROUP')
		expect(customersPage.getServerHardwareID(newcustomer)).toBe('TEST_CUSTOMER_HW_ID')
		expect(customersPage.getCustomerName(newcustomer)).toBe('TEST_CUSTOMER_' + numCustomers)
		expect(customersPage.getSystemUserName(newcustomer)).toBe('TEST_CUSTOMER_USER')
		
		customersPage.deleteCustomer(newcustomer);
	})
	
	it('should create a floating license with default settings', function() {
		var customer = customersPage.createCustomer('TEST_CUSTOMER_' + numCustomers);
		expect(customersPage.getCustomerName(customer)).toBe('TEST_CUSTOMER_' + numCustomers)
		
		var dialog = new CreateFloatingLicenseDialog();
		scrollAndClick(customersPage.getLicenseAddButton(customer));
		browser.sleep(500)
		
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.complete();
		
		browser.sleep(5000)
		
		// reconnect:
		connect();
		
		// we expect that one license was created for the one hardware ID of the user:
		expect( customer.all(by.repeater('floatingLicenseForHeader in getFloatingLicenses(customer)')).count()).toBe(1)
		expect( customer.all(by.repeater('floatingLicense in getFloatingLicenses(customer)')).count()).toBe(1)
		
		browser.sleep(500)
		customersPage.clickLicense(customer, 0);
		
		browser.sleep(5000)
		customersPage.deleteFloatingLicense(customer);
		
		expect( customer.all(by.repeater('floatingLicenseForHeader in getFloatingLicenses(customer)')).count()).toBe(0)
		expect( customer.all(by.repeater('floatingLicense in getFloatingLicenses(customer)')).count()).toBe(0)
		
		customersPage.deleteCustomer(customer);
	
	});
	
	it('should prolong expiration date together with maintenance date by default', function() {
		var customer = customersPage.getUserGroup(0);
		customersPage.createDefaultFloatingLicense(customer);
		
		customersPage.getFloatingLicenseExpirationDate(customer, 0).then(function(expirationDate){
			customersPage.getFloatingLicenseMaintenanceDate(customer, 0).then(function(maintenanceDate){
				
				// prolong expiration date:
				customersPage.clickLicense(customer, 0);
				customersPage.expirationDaysInput.sendKeys(30);
				customersPage.prolongExpirationDaysButton.click();
				
				expect(customersPage.getFloatingLicenseExpirationDate(customer, 0)).toBeGreaterThan(expirationDate)
				expect(customersPage.getFloatingLicenseMaintenanceDate(customer, 0)).toBeGreaterThan(maintenanceDate)
				
				customersPage.clickLicense(customer, 0);
				customersPage.deleteFloatingLicense(customer);
				
				
			})
		})
		
	it('should set expiration date together with maintenance date', function() {
		var customer = customersPage.getUserGroup(0);
		customersPage.createDefaultFloatingLicense(customer);
		
				
		// set expiration date:
		customersPage.clickLicense(customer, 0);
		customersPage.expirationDateInput.sendKeys('05.11.2017');
		customersPage.prolongExpirationDateButton.click();
		
		
		
		expect(customersPage.getFloatingLicenseExpirationDate(customer, 0)).toBe('2017-05-11')
		expect(customersPage.getFloatingLicenseMaintenanceDate(customer, 0)).toBe('2017-05-11')
		
		// set expiration date - second time: only expiration date
		customersPage.clickSynchronizeDatesCheckbox();
		
		customersPage.expirationDateInput.sendKeys('06.11.2017');
		customersPage.prolongExpirationDateButton.click();
		
		connect();
		
		expect(customersPage.getFloatingLicenseExpirationDate(customer, 0)).toBe('2017-06-11')
		expect(customersPage.getFloatingLicenseMaintenanceDate(customer, 0)).toBe('2017-05-11')
		
		customersPage.clickLicense(customer, 0);
		customersPage.deleteFloatingLicense(customer);
				

	});			
	

	
	
	
});