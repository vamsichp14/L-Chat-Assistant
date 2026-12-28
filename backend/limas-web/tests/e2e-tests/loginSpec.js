describe('Login page', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var loginPage = undefined;
	
	beforeEach(function() {
		loginPage = new LoginPage()
		loginPage.get()
	});

	it('should present the login dialog', function() {
		expect(browser.getTitle()).toBe('LIMAS 2.0 - license manager')
	});

	
	it('should authenticate a user', function() {
		loginPage.setName('user')
		loginPage.setPassword('password')
		loginPage.login()
		
		expect(browser.getLocationAbsUrl()).toBe('/profiles');

		loginPage.logout()
	});
	
	it('should inform the user about a failed authentication - wrong password', function() {
		loginPage.setName('user')
		loginPage.setPassword('wrong_password')
		loginPage.login()
		
		// url has not changed
		expect(browser.getLocationAbsUrl()).toBe('');
		
		// expect a dialog to be presented:
		var errorDialogHeader = element(by.css('.modal-title .ng-binding'))  //element(by.tagName('h4')) 
		expect(errorDialogHeader.isPresent()).toBe(true)
		expect(errorDialogHeader.getText()).toBe("Failed to authenticate user with user name 'user'")
	});
	

	it('should inform the user about a failed authentication - wrong user name', function() {
		loginPage.setName('wrong_user')
		loginPage.setPassword('password')
		loginPage.login()
		
		// url has not changed
		expect(browser.getLocationAbsUrl()).toBe('');
		
		// expect a dialog to be presented:
		var errorDialogHeader = element(by.css('.modal-title .ng-binding'))  //element(by.tagName('h4')) 
		expect(errorDialogHeader.isPresent()).toBe(true)
		expect(errorDialogHeader.getText()).toBe("Failed to authenticate user with user name 'wrong_user'")
	});
	
});