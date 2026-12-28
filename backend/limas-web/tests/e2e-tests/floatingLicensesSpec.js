describe('Floating Licenses page', function() {
	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var FloatingLicensesPage = require('./pageObjects/FloatingLicensesPage.js');
	var CreateFloatingLicenseDialog = require('./pageObjects/CreateFloatingLicenseDialog.js');
	
	
	
	var loginPage = undefined;
	var floatingLicensesPage = undefined;

	var numUserGroups = 0;
	
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)

	}	


	function connect() {
		loginPage.logout();
		browser.sleep(500);
		loginPage.loginAsSuperuser()

	}
	
	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		floatingLicensesPage = new FloatingLicensesPage();
		navBarPage = new NavBarPage();

		floatingLicensesPage.get()
		loginPage.loginAsSuperuser()
		
		floatingLicensesPage.getUserGroups().count().then(function(num) {
			numUserGroups = num;
		})

		
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
	

	it('should present filters', function() {
		expect(floatingLicensesPage.expirationDateFilter.isPresent()).toBe(true);
		expect(floatingLicensesPage.maintenanceDateFilter.isPresent()).toBe(true);
		expect(floatingLicensesPage.nameFilter.isPresent()).toBe(true);
		expect(floatingLicensesPage.userGroupFilter.isPresent()).toBe(true);

	});



	it('should present actions', function() {


		floatingLicensesPage.openPanel(floatingLicensesPage.presentationPanel);
		expect(floatingLicensesPage.switchLicenseMatrixOrientationButton.isPresent()).toBe(true);

		floatingLicensesPage.openPanel(floatingLicensesPage.licensesPanel);
		expect(floatingLicensesPage.selectAllButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.deselectAllButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.deleteSelectedUserLicensesButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.prolongExpirationDateButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.expirationDateInput.isPresent()).toBe(true);
		expect(floatingLicensesPage.prolongExpirationDaysButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.expirationDaysInput.isPresent()).toBe(true);
		expect(floatingLicensesPage.synchronizeDatesCheckbox.isPresent()).toBe(true);
		expect(floatingLicensesPage.prolongMaintenanceDateButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.maintenanceDateInput.isPresent()).toBe(true);
		expect(floatingLicensesPage.prolongMaintenanceDaysButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.maintenanceDaysInput.isPresent()).toBe(true);
		expect(floatingLicensesPage.numberOfLicensesButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.numberOfLicensesInput.isPresent()).toBe(true);
		expect(floatingLicensesPage.maxCheckoutTimeButton.isPresent()).toBe(true);
		expect(floatingLicensesPage.maxCheckoutTimeInput.isPresent()).toBe(true);
		
		
		
	});




	it('should create a floating license with default settings', function() {
		var userGroup = floatingLicensesPage.getUserGroup(0);
		
		var dialog = new CreateFloatingLicenseDialog();
		scrollAndClick(floatingLicensesPage.getLicenseAddButton(userGroup));
		browser.sleep(500)
		
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.next();
		dialog.complete();
		
		// reconnect:
		connect();
		
		// we expect that one license was created for the one hardware ID of the user:
		expect( userGroup.all(by.repeater('floatingLicenseForHeader in getFloatingLicenses(userGroup)')).count()).toBe(1)
		expect( userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).count()).toBe(1)
		
		// delete floating license
		browser.sleep(500)
		floatingLicensesPage.clickLicense(userGroup, 0);
		floatingLicensesPage.deleteFloatingLicense(userGroup);
		
		expect( userGroup.all(by.repeater('floatingLicenseForHeader in getFloatingLicenses(userGroup)')).count()).toBe(0)
		expect( userGroup.all(by.repeater('floatingLicense in getFloatingLicenses(userGroup)')).count()).toBe(0)
	
	});

	
		
	it('should prolong expiration date together with maintenance date by default', function() {
		var userGroup = floatingLicensesPage.getUserGroup(0);
		floatingLicensesPage.createDefaultFloatingLicense(userGroup);
		
		floatingLicensesPage.getFloatingLicenseExpirationDate(userGroup, 0).then(function(expirationDate){
			floatingLicensesPage.getFloatingLicenseMaintenanceDate(userGroup, 0).then(function(maintenanceDate){
				
				// prolong expiration date:
				floatingLicensesPage.clickLicense(userGroup, 0);

				floatingLicensesPage.expirationDaysInput.sendKeys(30);
				floatingLicensesPage.prolongExpirationDaysButton.click();
				
				expect(floatingLicensesPage.getFloatingLicenseExpirationDate(userGroup, 0)).toBeGreaterThan(expirationDate)
				expect(floatingLicensesPage.getFloatingLicenseMaintenanceDate(userGroup, 0)).toBeGreaterThan(maintenanceDate)
				
				floatingLicensesPage.deleteFloatingLicense(userGroup);
				
				
			})
		})
		
	});	



	it('should set expiration date without maintenance date', function() {
		var userGroup = floatingLicensesPage.getUserGroup(0);
		floatingLicensesPage.createDefaultFloatingLicense(userGroup);
		
		// set expiration date:
		floatingLicensesPage.clickLicense(userGroup, 0);
		floatingLicensesPage.setDate(  floatingLicensesPage.expirationDateInput, 'May 11, 2017');
		floatingLicensesPage.prolongExpirationDateButton.click();
		
				
		expect(floatingLicensesPage.getFloatingLicenseExpirationDate(userGroup, 0)).toBe('2017-05-11')
		expect(floatingLicensesPage.getFloatingLicenseMaintenanceDate(userGroup, 0)).toBe('2017-05-11')
		
		// set expiration date - second time: only expiration date
		floatingLicensesPage.clickSynchronizeDatesCheckbox();
		
		floatingLicensesPage.setDate(  floatingLicensesPage.expirationDateInput, 'Jun 11, 2017');
		floatingLicensesPage.prolongExpirationDateButton.click();

		connect();

		floatingLicensesPage.clickLicense(userGroup, 0);
		expect(floatingLicensesPage.getFloatingLicenseExpirationDate(userGroup, 0)).toBe('2017-06-11')
		expect(floatingLicensesPage.getFloatingLicenseMaintenanceDate(userGroup, 0)).toBe('2017-05-11')
		
		floatingLicensesPage.deleteFloatingLicense(userGroup);
				

	});			
	
	it('should present floating licenses', function() {
		var userGroup = floatingLicensesPage.getUserGroup(0);
		floatingLicensesPage.createDefaultFloatingLicense(userGroup);
		
		// check main section
		expect(floatingLicensesPage.getMainSection(userGroup).getTagName()).toBe('div')
		
		expect(floatingLicensesPage.getGroupName(userGroup)).not.toBe('')
		
		// check license section
		expect(floatingLicensesPage.getLicenseSection(userGroup).getTagName()).toBe('div')
		expect(floatingLicensesPage.getLicenseAddButton(userGroup).isPresent()).toBe(true)

		floatingLicensesPage.clickLicense(userGroup, 0);
		floatingLicensesPage.deleteFloatingLicense(userGroup);
		
	});
	

	
	
	
});