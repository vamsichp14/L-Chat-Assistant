describe('NavigationBar', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var UserSettingsDialog = require('./pageObjects/UserSettingsDialog.js');
	var ApplicationSettingsDialog = require('./pageObjects/ApplicationSettingsDialog.js');
	
	var loginPage = undefined;
	var navBarPage = undefined;
	
	beforeEach(function() {
		loginPage = new LoginPage()
		navBarPage = new NavBarPage();
		navBarPage.get()
	});

	it('should present the 5 administrator pages and hide the superuser pages', function() {
		loginPage.loginAsAdmin()
		

		expect(navBarPage.profilesNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.featuresNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.systemUsersNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.userGroupsNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.serverLicensingNav.getAttribute('class')).not.toContain('ng-hide');

		expect(navBarPage.dashbaordNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.userLicensesNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.floatingLicensesNav.getAttribute('class')).toContain('ng-hide');

		loginPage.logout();
	});

	it('should allow to navigate between the 5 admin pages', function() {
		loginPage.loginAsAdmin()

		navBarPage.featuresNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/features');

		navBarPage.systemUsersNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/systemUsers');

		navBarPage.userGroupsNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/userGroups');

		navBarPage.serverLicensingNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/serverLicensing');

		navBarPage.profilesNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/profiles');

		loginPage.logout();
		

	});
	
	it('should present the 3 superuser  pages and hide the administrator pages', function() {
		loginPage.loginAsSuperuser()

		expect(navBarPage.profilesNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.featuresNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.systemUsersNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.userGroupsNav.getAttribute('class')).toContain('ng-hide');
		expect(navBarPage.serverLicensingNav.getAttribute('class')).toContain('ng-hide');

		expect(navBarPage.dashbaordNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.userLicensesNav.getAttribute('class')).not.toContain('ng-hide');
		expect(navBarPage.floatingLicensesNav.getAttribute('class')).not.toContain('ng-hide');

		loginPage.logout();
	});

	it('should allow to navigate between the 3 superuser pages', function() {
		loginPage.loginAsSuperuser()
		
		// default: dashboard
		expect(browser.getLocationAbsUrl()).toBe('/dashboard');

		navBarPage.userLicensesNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/userLicenses');

		navBarPage.floatingLicensesNav.click()
		expect(browser.getLocationAbsUrl()).toBe('/floatingLicenses');

		loginPage.logout();

	});
	
	
	it('should allow to log out', function() {
		loginPage.loginAsSuperuser()
		navBarPage.logout();
		
		expect(loginPage.nameInput.isPresent()).toBe(true)
		expect(loginPage.passwordInput.isPresent()).toBe(true)
		expect(loginPage.logInButton.isPresent()).toBe(true)
		
		
	});	
	
	describe('when opended user settings dialog', function() {
	
		beforeEach(function() {
			loginPage.loginAsSuperuser()
			navBarPage.openSettingsDropDown();
			navBarPage.openUserSettingsDialog();
			browser.sleep(500)
		});	

		afterEach(function() {
			browser.sleep(500)
			loginPage.logout();
		});	
		
		it('should preselect all fields with the logged in user data', function() {
			
			var userSettingsDialog = new UserSettingsDialog()
			
			// ensure that the text inputs are preselected:
			expect(userSettingsDialog.nameInput.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.firstNameInput.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.lastNameInput.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.companyInput.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.eMailInput.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.password.getAttribute('value')).not.toBe('')
			expect(userSettingsDialog.passwordRepeat.getAttribute('value')).not.toBe('')
			
			// ensure that the apply button is enabled:
			expect(userSettingsDialog.applyButton.getAttribute('disabled')).toBe(null)

			userSettingsDialog.cancel();


		});
		
		it('should disable the apply button in case a wrong email is entered', function() {
			
			var userSettingsDialog = new UserSettingsDialog()
			
			userSettingsDialog.setText(userSettingsDialog.eMailInput, 'mail');

			expect(userSettingsDialog.applyButton.getAttribute('disabled')).toBe('true')

			userSettingsDialog.cancel();

		});		
		
		it('should disable the apply button in case passwords do not match', function() {
			
			var userSettingsDialog = new UserSettingsDialog()
			
			userSettingsDialog.setText(userSettingsDialog.password, 'password');
			userSettingsDialog.setText(userSettingsDialog.passwordRepeat, 'passwordRepeat');

			expect(userSettingsDialog.applyButton.getAttribute('disabled')).toBe('true')

			userSettingsDialog.cancel();

		});		
		
		it('should disable the apply button in case passwords is empty', function() {
			
			var userSettingsDialog = new UserSettingsDialog()
			
			userSettingsDialog.setText(userSettingsDialog.password, '');

			expect(userSettingsDialog.applyButton.getAttribute('disabled')).toBe('true')

			userSettingsDialog.cancel();

		});
		
		it('should apply new first name', function() {
			
			var userSettingsDialog = new UserSettingsDialog()
			modifyUserSettings(userSettingsDialog, userSettingsDialog.firstNameInput, 'new first name');

		});				

		it('should apply new last name', function() {
			var userSettingsDialog = new UserSettingsDialog()
			modifyUserSettings(userSettingsDialog, userSettingsDialog.lastNameInput, 'new last name');
		});				

		it('should apply new company', function() {
			var userSettingsDialog = new UserSettingsDialog()
			modifyUserSettings(userSettingsDialog, userSettingsDialog.companyInput, 'new company');
		});				
		
		it('should apply new email', function() {
			var userSettingsDialog = new UserSettingsDialog()
			modifyUserSettings(userSettingsDialog, userSettingsDialog.eMailInput, 'new_email@email.com');
		});	
		
	});	

/*	
	describe('when opended application settings dialog', function() {
	
		beforeEach(function() {
			loginPage.loginAsAdmin()
			navBarPage.openSettingsDropDown();
			navBarPage.openApplicationSettingsDialog();
			browser.sleep(500)
		});	
		
		it('should preselect all fields', function() {
			
			var applicationSettingsDialog = new ApplicationSettingsDialog()

			// check menu database
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuDatabase);
			
			expect(applicationSettingsDialog.databaseHostname.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.databasePort.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.databaseDBName.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.databaseLoginName.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.databasePassword.getAttribute('value')).not.toBe('')
		
			// check menu update
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuUpdate);
			
			expect(applicationSettingsDialog.updateDirectory.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.updateDataSubdirectory.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.updateDataSubdirectory.getAttribute('value')).not.toBe('')
			
			// check menu mail
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuEmail);
			
			expect(applicationSettingsDialog.emailSmtpServer.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.emailSmtpServerPort.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.emailSmtpServerauthentication.isSelected()).toBe(true)
			expect(applicationSettingsDialog.emailSmtpServerSslTls.isSelected()).toBe(false)
			expect(applicationSettingsDialog.emailSmtpAccountName.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.emailSmtpAccountPassword.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.emailSenderAdress.getAttribute('value')).not.toBe('')
			
			// check menu keys
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuKeys);
			
			expect(applicationSettingsDialog.getKeys().count()).toBeGreaterThan(0);
			
			var keyName = element(by.repeater('keyPair in applicationSettings.keys').row(0)).element(by.model('keyPair.name'));
			expect(keyName.getAttribute('value')).not.toBe('')
			var publicKey = element(by.repeater('keyPair in applicationSettings.keys').row(0)).element(by.model('keyPair.publicKey'));
			expect(publicKey.getAttribute('value')).not.toBe('')
			var privateKey = element(by.repeater('keyPair in applicationSettings.keys').row(0)).element(by.model('keyPair.privateKey'));
			expect(privateKey.getAttribute('value')).not.toBe('')
			
			
			
			// check menu login
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuLogin);
			
			
			expect(applicationSettingsDialog.defaultLoginEnabled.isSelected()).toBe(true)
			expect(applicationSettingsDialog.defaultLoginName.getAttribute('value')).not.toBe('')
			expect(applicationSettingsDialog.defaultLoginPassword.getAttribute('value')).not.toBe('')
			
		});	
		
		it('should disable the apply button in case required settings are missing', function() {
			var applicationSettingsDialog = new ApplicationSettingsDialog()

			// check menu database
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuDatabase);
			applicationSettingsDialog.setText(applicationSettingsDialog.databaseHostname, '');
			expect(applicationSettingsDialog.applyButton.getAttribute('disabled')).toBe('true')
			applicationSettingsDialog.setText(applicationSettingsDialog.databaseHostname, 'not_empty');
			
			
		});
		
		
		it('should apply new database settings', function() {
			var applicationSettingsDialog = new ApplicationSettingsDialog()

			modifyApplicationSettings(applicationSettingsDialog, applicationSettingsDialog.menuDatabase, applicationSettingsDialog.databaseHostname, 'new host name');
			
		});

		
		it('should add & delete a keys', function() {
			var applicationSettingsDialog = new ApplicationSettingsDialog()
			applicationSettingsDialog.selectSubmenu(applicationSettingsDialog.menuKeys);

			var numOfKeys =  applicationSettingsDialog.getKeys().count();
			
			// add key
			applicationSettingsDialog.createNewKeyPair();
			expect(applicationSettingsDialog.getKeys().count()).toBe(3)
			
			// delete key
			var deleteButton = element(by.repeater('keyPair in applicationSettings.keys').row(numOfKeys)).element(by.tagName('a'));
			deleteButton.click();
			

			
			expect(applicationSettingsDialog.getKeys().count()).toBe(2)
			
		});
		
		
		
		
		
	});
	
*/	
	function modifyUserSettings(userSettingsDialog, element, value) {
		var oldValue = element.getAttribute('value')
		
		userSettingsDialog.setText(element, value);
		userSettingsDialog.apply()
		browser.sleep(500)
		loginPage.logout();

		// reconnect:
		navBarPage.get()
		loginPage.loginAsSuperuser()
		navBarPage.openSettingsDropDown();
		navBarPage.openUserSettingsDialog();
		browser.sleep(500)
		
		// validate
		expect(element.getAttribute('value')).toBe(value)
		
		// reset modifications:
		userSettingsDialog.setText(element, oldValue);
		userSettingsDialog.apply()
	}
	
	
	function modifyApplicationSettings(applicationSettingsDialog, menu, element, value) {
		var oldValue = element.getAttribute('value')

		applicationSettingsDialog.selectSubmenu(menu);
		applicationSettingsDialog.setText(element, value);
		applicationSettingsDialog.apply()
		browser.sleep(500)
		loginPage.logout();

		// reconnect:
		navBarPage.get()
		loginPage.loginAsAdmin()
		navBarPage.openSettingsDropDown();
		navBarPage.openApplicationSettingsDialog();
		browser.sleep(500)
		
		// validate
		expect(element.getAttribute('value')).toBe(value)
		
		// reset modifications:
		applicationSettingsDialog.selectSubmenu(menu);
		applicationSettingsDialog.setText(element, oldValue);
		applicationSettingsDialog.apply()
	}	
	
	
});