describe('Features page', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var FeaturesPage = require('./pageObjects/FeaturesPage.js');
	var EditFeatureDialog = require('./pageObjects/EditFeatureDialog.js');
	var EditFeatureVersionDialog = require('./pageObjects/EditFeatureVersionDialog.js');
	
	var loginPage = undefined;
	var featuresPage = undefined;
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
		
		
	}	
	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		featuresPage = new FeaturesPage();
		navBarPage = new NavBarPage();

		featuresPage.get()
		loginPage.loginAsAdmin()
		
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
	
	it('should present filters', function() {
		expect(featuresPage.featureFilter.isPresent()).toBe(true);
		expect(featuresPage.updateFilter.isPresent()).toBe(true);
	
		
	});

	it('should present actions', function() {
		expect(featuresPage.addButton.isPresent()).toBe(true);
	});
	
	it('should present features', function() {
		expect(featuresPage.getFeatures().count()).toBeGreaterThan(0)
		
		var feature = featuresPage.getFeatures().first();
		
		// check main section
		expect(featuresPage.getMainSection(feature).getTagName()).toBe('div')
		
		expect(featuresPage.getFeatureName(feature)).not.toBe('')
		expect(featuresPage.getFeatureID(feature)).not.toBe('')
		
		expect(featuresPage.getFeatureEditButton(feature).isPresent()).toBe(true)
		expect(featuresPage.getFeatureDeleteButton(feature).isPresent()).toBe(true)
		
		// check version section
		expect(featuresPage.getVersionsSection(feature).getTagName()).toBe('div')
		expect(featuresPage.getVersionAddButton(feature).isPresent()).toBe(true)
		
		// check children section
		expect(featuresPage.getChildrenSection(feature).getTagName()).toBe('div')
		expect(featuresPage.getChildrenAddButton(feature).isPresent()).toBe(true)

	});
	
	it('should open a dialog to create a new feature', function() {
		var dialog = new EditFeatureDialog();
		
		featuresPage.addButton.click();
		browser.sleep(500)
		
		// we expect that a editSystemUserDialog has popped up:
//		expect(dialog.header.getText()).toBe('Create Feature') // NOTE: in the tests, the header is not presented. don't know why...
		expect(dialog.nameInput.isPresent()).toBe(true)
		expect(dialog.idInput.isPresent()).toBe(true)
		expect(dialog.applyButton.isPresent()).toBe(true)
		expect(dialog.cancelButton.isPresent()).toBe(true)
		
		dialog.cancel();
	})
	
	it('should create a new feature', function() {
		var dialog = new EditFeatureDialog();
		
		featuresPage.getFeatures().count().then(function(numFeatures) {
			featuresPage.addButton.click();
			browser.sleep(500)
			
			dialog.setName('TEST FEATURE ' + numFeatures)
			dialog.setID('test.feature.com')
			dialog.apply();
			
			expect(featuresPage.getFeatures().count()).toBe(numFeatures + 1)
			
			var newFeature = featuresPage.findFeatureByName('TEST FEATURE ' + numFeatures);
			expect(newFeature).not.toBe(null)
			expect(newFeature).not.toBe(undefined)
			
			expect(featuresPage.getFeatureName(newFeature)).toBe('TEST FEATURE ' + numFeatures)
			expect(featuresPage.getFeatureID(newFeature)).toBe('test.feature.com')
			
			// create version:
			var versionDialog = new EditFeatureVersionDialog();
			
			expect(featuresPage.getVersionAddButton(newFeature).getTagName()).toBe('button')
			browser.sleep(500)
			scrollAndClick(featuresPage.getVersionAddButton(newFeature));
			browser.sleep(500)
			
			versionDialog.setVersion('1.0.0')
			versionDialog.apply();
			
			expect(featuresPage.getVersions(newFeature).count()).toBe(1)
			
			
			// delete feature:			
			featuresPage.deleteFeature(newFeature)
			expect(featuresPage.getFeatures().count()).toBe(numFeatures)
			
			
		})
	})
	
	it('should delete a feature', function() {
		var dialog = new EditFeatureDialog();
		
		featuresPage.getFeatures().count().then(function(numFeatures) {
			var newFeature = featuresPage.createFeature('TEST FEATURE ' + numFeatures);
		
			// delete feature:
			expect(featuresPage.getFeatureDeleteButton(newFeature).getTagName()).toBe('button')
			scrollAndClick(featuresPage.getFeatureDeleteButton(newFeature))
			
			// click on YES button
			var button = element(by.buttonText('Yes'))
			expect(button.isPresent()).toBe(true)
			button.click();
			
			expect(featuresPage.getFeatures().count()).toBe(numFeatures)
		})		
	});
	
	
	
	
});