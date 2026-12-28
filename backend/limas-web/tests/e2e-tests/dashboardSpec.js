describe('Dashboard page', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var NewLicenseDialog = require('./pageObjects/NewLicenseDialog.js');
	var DashboardPage = require('./pageObjects/DashboardPage.js');
	
	var loginPage = undefined;
	var dashboardPage = undefined;
	
	var numberOfRequests;
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		
	}	

	beforeEach(function() {
		
		loginPage = new LoginPage()
		dashboardPage = new DashboardPage();
		navBarPage = new NavBarPage();

		dashboardPage.get()
		loginPage.loginAsSuperuser()
		browser.sleep(500);

		// increas items per page to allow counting
		dashboardPage.clickLicenseRequestHistoryCheckbox();
		dashboardPage.itemsPerRequestPage.clear().sendKeys(50);
		dashboardPage.itemsPerRequestHistoryPage.clear().sendKeys(50);

		dashboardPage.getRequests().count().then(function(result) {
			numberOfRequests = result
		})
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
	
	
	it('should present a list of requests', function() {
		
		expect(dashboardPage.getRequests().count()).toBeGreaterThan(0);
		
		dashboardPage.getRequests().then(function(requests){
			requests.forEach(function(request) {
				expect(request.getText()).not.toBe('');	
			})
		})
		
		
	});
		
	it('should allow to delete a request', function() {

		dashboardPage.getProcessedRequests().count().then(function(numOfProcessRequests) {

			expect(dashboardPage.getRequests().count()).toBeGreaterThan(0);
			
			// ensure that a delete button exists for the request
			expect(dashboardPage.getDeleteRequestButton(0).isPresent());
			dashboardPage.getDeleteRequestButton(0).click();

			browser.sleep(1000)
			expect(dashboardPage.getProcessedRequests().count()).toBe(numOfProcessRequests + 1);
			expect(dashboardPage.getRequests().count()).toBe(numberOfRequests - 1);
		
		});

	});
		
	it('should allow to process a request', function() {

		dashboardPage.getProcessedRequests().count().then(function(numOfProcessRequests) {

			var dialog = new NewLicenseDialog();
			
			dashboardPage.getProcessRequestButton(0).click();
			browser.sleep(500)
			
			expect(dialog.header.getText()).toContain('New license request for Hardware ID')
			dialog.next(); // user data

			dialog.selectDefaultGroup(); // user group
			dialog.next(); 

			dialog.addProfileButton.click(); // profile configuration
			dialog.next(); 
			browser.sleep(1000)
			dialog.complete(); // summary
			
			browser.sleep(1000)
			expect(dashboardPage.getProcessedRequests().count()).toBe(numOfProcessRequests + 1);
		});

	});
		
	
});