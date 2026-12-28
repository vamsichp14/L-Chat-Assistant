describe('User Licenses page', function() {
	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var UserLicensesPage = require('./pageObjects/UserLicensesPage.js');
	var EditUserDialog = require('./pageObjects/EditUserDialog.js');
	var CreateUserLicenseDialog = require('./pageObjects/CreateUserLicenseDialog.js');
	
	var loginPage = undefined;
	var userLicensesPage = undefined;

	var numUsers = 0;
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}	


	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		userLicensesPage = new UserLicensesPage();
		navBarPage = new NavBarPage();

		userLicensesPage.get()
		loginPage.loginAsSuperuser()
		
		userLicensesPage.getUsers().count().then(function(num) {
			numUsers = num;
		})

		
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
	
	it('should present filters', function() {
		expect(userLicensesPage.firstNameFilter.isPresent()).toBe(true);
		expect(userLicensesPage.secondNameFilter.isPresent()).toBe(true);
		expect(userLicensesPage.companyFilter.isPresent()).toBe(true);
		expect(userLicensesPage.contactPersonFilter.isPresent()).toBe(true);
		expect(userLicensesPage.localFilter.isPresent()).toBe(true);
		expect(userLicensesPage.expirationDateFilter.isPresent()).toBe(true);
		expect(userLicensesPage.maintenanceDateFilter.isPresent()).toBe(true);
		expect(userLicensesPage.userStateFilter.isPresent()).toBe(true);
		expect(userLicensesPage.eMailFilter.isPresent()).toBe(true);

	});

	it('should present actions in an accordeon', function() {

		// by default, the presentation panel is visible
		expect(userLicensesPage.switchLicenseMatrixOrientationButton.isPresent()).toBe(true);
		expect(userLicensesPage.showAllLicensesButton.isPresent()).toBe(true);
		expect(userLicensesPage.hideAllLicensesButton.isPresent()).toBe(true);

		// open users panel:
		userLicensesPage.openPanel(userLicensesPage.usersPanel);
		expect(userLicensesPage.addButton.isPresent()).toBe(true);

		// open licenses panel
		userLicensesPage.openPanel(userLicensesPage.licensesPanel);
		expect(userLicensesPage.selectAllButton.isPresent()).toBe(true);
		expect(userLicensesPage.deselectAllButton.isPresent()).toBe(true);
		expect(userLicensesPage.deleteSelectedUserLicensesButton.isPresent()).toBe(true);
		expect(userLicensesPage.prolongExpirationDateButton.isPresent()).toBe(true);
		expect(userLicensesPage.expirationDateInput.isPresent()).toBe(true);
		expect(userLicensesPage.prolongExpirationDaysButton.isPresent()).toBe(true);
		expect(userLicensesPage.expirationDaysInput.isPresent()).toBe(true);
		expect(userLicensesPage.synchronizeDatesCheckbox.isPresent()).toBe(true);
		expect(userLicensesPage.prolongMaintenanceDateButton.isPresent()).toBe(true);
		expect(userLicensesPage.expirationDateInput.isPresent()).toBe(true);
		expect(userLicensesPage.prolongMaintenanceDaysButton.isPresent()).toBe(true);
		expect(userLicensesPage.expirationDaysInput.isPresent()).toBe(true);

		// open export panel
//		userLicensesPage.openPanel(userLicensesPage.exportPanel);
//		expect(userLicensesPage.sendSelectedUserLicensesPerMailButton.isPresent()).toBe(true);
//		expect(userLicensesPage.downloadSelectedUserLicenses.isPresent()).toBe(true);
		
		
	});



		
	it('should open a dialog to create a new user', function() {
		var dialog = new EditUserDialog();
		
		userLicensesPage.openPanel(userLicensesPage.usersPanel);
		browser.sleep(500)
		userLicensesPage.addButton.click();
		browser.sleep(500)
		
		// we expect that a EditUserDialog has popped up:
		expect(dialog.header.getText()).toBe('Create new user') // NOTE: in the tests, the header is not presented. don't know why...
		expect(dialog.firstNameInput.isPresent()).toBe(true)
		expect(dialog.lastNameInput.isPresent()).toBe(true)
		expect(dialog.eMailInput.isPresent()).toBe(true)
		expect(dialog.contactInput.isPresent()).toBe(true)
		expect(dialog.companyInput.isPresent()).toBe(true)
		expect(dialog.contactInput.isPresent()).toBe(true)
		expect(dialog.localInput.isPresent()).toBe(true)
		expect(dialog.userGroupSelection.isPresent()).toBe(true)
		
		expect(dialog.applyButton.isPresent()).toBe(true)
		expect(dialog.cancelButton.isPresent()).toBe(true)
		
		dialog.cancel();
	})
	

	it('should create a new user', function() {

		userLicensesPage.getUsers().count().then(function(numUsers) {
			var dialog = new EditUserDialog();
			
			userLicensesPage.openPanel(userLicensesPage.usersPanel);
			userLicensesPage.addButton.click();
			browser.sleep(500)
			
			dialog.setText( dialog.firstNameInput, 	'TEST_FIRST_NAME_' 	+  numUsers);
			dialog.setText( dialog.lastNameInput, 	'TEST_LAST_NAME_' 	+  numUsers);
			dialog.setText( dialog.eMailInput,    	'TEST_MAIL_' 		+  numUsers + '@mail.com');
			dialog.setText( dialog.contactInput, 	'TEST_CONTACT_' 	+  numUsers);
			dialog.addHardwareId( 'TEST_HW_ID_' 		+  numUsers, 0);
			dialog.setText( dialog.companyInput, 	'TEST_COMPANY_' 	+  numUsers);
			dialog.setText( dialog.contactInput, 	'TEST_CONTACT_' 	+  numUsers);
			
			dialog.apply();
			
			expect(userLicensesPage.getUsers().count()).toBe(numUsers + 1)
			
			var newUser = userLicensesPage.getUserByMail('TEST_MAIL_' +  numUsers + '@mail.com');
			expect(newUser).not.toBe(null)
			expect(newUser).not.toBe(undefined)
			expect(userLicensesPage.getUserMail(newUser)).toBe('TEST_MAIL_' +  numUsers + '@mail.com')
			expect(userLicensesPage.getUserCompany(newUser)).toBe('TEST_COMPANY_' +  numUsers)
			
			
			// delete user:			
			userLicensesPage.deleteUser(newUser)
			expect(userLicensesPage.getUsers().count()).toBe(numUsers)
			
		})
	})



		
	it('should delete a user', function() {
		userLicensesPage.getUsers().count().then(function(numUsers) {
			var newUser = userLicensesPage.createUser(numUsers);
		
			// delete user:
			scrollAndClick(userLicensesPage.getUserDeleteButton(newUser))
			
			// click on YES button
			var button = element(by.buttonText('Yes'))
			expect(button.isPresent()).toBe(true)
			button.click();
			
			expect(userLicensesPage.getUsers().count()).toBe(numUsers)
		})		
	});
	

	it('should modify a user', function() {
		userLicensesPage.getUsers().count().then(function(numUsers) {
			var newUser = userLicensesPage.createUser(numUsers);
		
			var dialog = new EditUserDialog();
			
			scrollAndClick(userLicensesPage.getUserEditButton(newUser));
			browser.sleep(500)
			
			dialog.setText( dialog.firstNameInput, 	'MODIFIED_FIRST_NAME');
			dialog.apply();
			
			var modifiedUser = userLicensesPage.getUserByMail('TEST_MAIL_' +  numUsers + '@mail.com');
			
			expect(userLicensesPage.getUserName(modifiedUser)).toBe('MODIFIED_FIRST_NAME' + ' ' + 'TEST_LAST_NAME_' 	+  numUsers)
			
			// delete user:
			userLicensesPage.deleteUser(modifiedUser)
		})		
	});
		

	
	it('should create a user license with default settings', function() {
		var newUser = userLicensesPage.createUser(numUsers);
		
		var dialog = new CreateUserLicenseDialog();
		
		// show all licenses
		userLicensesPage.openPanel(userLicensesPage.presentationPanel);
		userLicensesPage.showAllLicensesButton.click();
		browser.sleep(500)

		scrollAndClick(userLicensesPage.getLicenseAddButton(newUser));
		browser.sleep(500)
		
		dialog.next(); // hd id
		dialog.next(); // profile
		dialog.next(); // role
		dialog.next(); // expiration dates
		dialog.complete(); // summary
		browser.sleep(500)
		
		newUser = userLicensesPage.getUserByMail('TEST_MAIL_' +  numUsers + '@mail.com');
		
		// we expect that one license was created for the one hardware ID of the user:
		expect( newUser.all(by.repeater('profile in getAssignedProfiles(user)')).count()).toBe(1)
		expect( newUser.all(by.repeater('hwid in user.hardwareIds')).get(1).all(by.repeater('profileForLicenses in getAssignedProfiles(user)')).count()).toBe(1)
		
		browser.sleep(500)
		// delete user:
		userLicensesPage.deleteUser(newUser)
	
	});


	
	it('should prolong expiration date together with maintenance date by default', function() {
		var newUser = userLicensesPage.createUser(numUsers);
		userLicensesPage.createDefaultLicense(newUser);
		newUser = userLicensesPage.getUserByMail('TEST_MAIL_' +  numUsers + '@mail.com');
		
		userLicensesPage.getLicenseExpirationDate(newUser, 0, 0).then(function(expirationDate){
			userLicensesPage.getLicenseMaintenanceDate(newUser, 0, 0).then(function(maintenanceDate){
				
				// prolong expiration date:
				userLicensesPage.clickLicense(newUser, 0, 0);
				browser.sleep(500)
				userLicensesPage.expirationDaysInput.sendKeys(30);
				userLicensesPage.prolongExpirationDaysButton.click();
				browser.sleep(500)
				
				expect(userLicensesPage.getLicenseExpirationDate(newUser, 0, 0)).toBeGreaterThan(expirationDate)
				expect(userLicensesPage.getLicenseMaintenanceDate(newUser, 0, 0)).toBeGreaterThan(maintenanceDate)
				
				// delete user:
				userLicensesPage.deleteUser(newUser)
				
				
			})
		})
		
	});		
	
	it('should present users', function() {
		var user = userLicensesPage.createUser(numUsers);
		
		// show all licenses
		userLicensesPage.openPanel(userLicensesPage.presentationPanel);
		userLicensesPage.showAllLicensesButton.click();
		browser.sleep(500)

		// check main section
		expect(userLicensesPage.getMainSection(user).getTagName()).toBe('div')
		
		expect(userLicensesPage.getUserName(user)).not.toBe('')
		expect(userLicensesPage.getUserCompany(user)).not.toBe('')
		expect(userLicensesPage.getUserMail(user)).not.toBe('')
		
		expect(userLicensesPage.getUserEditButton(user).isPresent()).toBe(true)
		expect(userLicensesPage.getUserDeleteButton(user).isPresent()).toBe(true)
		
		// check license section
		expect(userLicensesPage.getLicenseSection(user).getTagName()).toBe('div')
		expect(userLicensesPage.getLicenseAddButton(user).isPresent()).toBe(true)
		
		// delete user:
		userLicensesPage.deleteUser(user)
	});
	

	
	
	
});