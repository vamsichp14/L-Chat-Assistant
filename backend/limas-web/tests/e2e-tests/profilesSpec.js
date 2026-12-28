describe('Profiles page', function() {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var FeaturesPage = require('./pageObjects/featuresPage.js');
	var ProfilesPage = require('./pageObjects/profilesPage.js');
	var EditFeatureDialog = require('./pageObjects/EditFeatureDialog.js');
	var EditFeatureVersionDialog = require('./pageObjects/EditFeatureVersionDialog.js');
	var ProfilesPage = require('./pageObjects/ProfilesPage.js');
	var EditProfileDialog = require('./pageObjects/EditProfileDialog.js');
	
	var loginPage = undefined;
	var profilesPage = undefined;
	
	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		browser.sleep(300)
		
	}
	
	beforeEach(function() {
		
		loginPage = new LoginPage()
		profilesPage = new ProfilesPage();
		navBarPage = new NavBarPage();

		profilesPage.get()
		loginPage.loginAsAdmin()
		
	});	

	afterEach(function() {
		browser.sleep(500);
		loginPage.logout();
	});	
	
	it('should present filters', function() {
		expect(profilesPage.profileFilter.isPresent()).toBe(true);
		expect(profilesPage.featureFilter.isPresent()).toBe(true);
	
		
	});

	it('should present actions', function() {
		expect(profilesPage.addButton.isPresent()).toBe(true);
	});
	
	it('should present profiles', function() {
		expect(profilesPage.getProfiles().count()).toBeGreaterThan(0)
		
		var profile = profilesPage.getProfiles().first();
		
		// check main section
		expect(profilesPage.getMainSection(profile).getTagName()).toBe('div')
		
		expect(profilesPage.getProfileName(profile)).not.toBe('')
		
		expect(profilesPage.getProfileEditButton(profile).isPresent()).toBe(true)
		expect(profilesPage.getProfileDeleteButton(profile).isPresent()).toBe(true)
		
		// check features & roles
		expect(profilesPage.getFeaturesAndRolesSection(profile).getTagName()).toBe('div')
		expect(profilesPage.getFeaturesAndRolesEditButton(profile).isPresent()).toBe(true)
		
	});
	
	it('should open a dialog to create a new profile', function() {
		var dialog = new EditProfileDialog();
		
		scrollAndClick(profilesPage.addButton);
		browser.sleep(500)
		
		// we expect that a editProfileUserDialog has popped up:
//		expect(dialog.header.getText()).toBe('Create Feature') // NOTE: in the tests, the header is not presented. don't know why...
		expect(dialog.nameInput.isPresent()).toBe(true)
		expect(dialog.applyButton.isPresent()).toBe(true)
		expect(dialog.cancelButton.isPresent()).toBe(true)

		dialog.cancel();
		
		
	})
	
	it('should create a new profile', function() {
		var dialog = new EditProfileDialog();
		
		profilesPage.getProfiles().count().then(function(numProfiles) {
			profilesPage.addButton.click();
			browser.sleep(500)
			
			dialog.setName('TEST PROFILE ' + numProfiles)
			dialog.apply();
			
			expect(profilesPage.getProfiles().count()).toBe(numProfiles + 1)
			
			var newProfile = profilesPage.findProfileByName('TEST PROFILE ' + numProfiles);
			expect(newProfile).not.toBe(null)
			expect(newProfile).not.toBe(undefined)
			

			// tidy up:
			profilesPage.deleteProfile(newProfile)
			
		})
	})
	
	it('should delete a profile', function() {
		var dialog = new EditProfileDialog();
		
		profilesPage.getProfiles().count().then(function(numProfiles) {

			var newProfile = profilesPage.createProfile('TEST PROFILE ' + numProfiles);
			browser.sleep(500)

			// delete profile:
			expect(profilesPage.getProfileDeleteButton(newProfile).getTagName()).toBe('button')
			profilesPage.getProfileDeleteButton(newProfile).click()
			
			// click on YES button
			var button = element(by.buttonText('Yes'))
			expect(button.isPresent()).toBe(true)
			button.click();
			
			expect(profilesPage.getProfiles().count()).toBe(numProfiles)
		})		
	});

	it('should create a profile with one feature and one role', function() {
		
		featuresPage = new FeaturesPage();
		
		profilesPage.getProfiles().count().then(function(numProfiles) {
			
			// switch to features page:
			navBarPage.featuresNav.click()
			
			featuresPage.getFeatures().count().then(function(numFeatures) {
				
				var dialog = new EditProfileDialog();
				featuresPage = new FeaturesPage();
				
				// create feature with version:
				var feature = featuresPage.createFeature('TEST_FEATURE_' + numFeatures);
				featuresPage.createVersion(feature, '1.0.0');
				
				// switch to profiles page:
				navBarPage.profilesNav.click()
				
				// create profile:
				var profile = profilesPage.createProfile('TEST PROFILE ' + numProfiles);
				
				// create feature & role
				scrollAndClick(profilesPage.getProfileEditButton(profile))
				dialog.createRole('ROLE_A', 100, 0);
				dialog.createFeature('TEST_FEATURE_' + numFeatures, 0);
				dialog.apply();
				
				

				// ensure that the role and feature is presented with an empty version
				expect(profilesPage.getMatrixHeaderText(profile, 0)).toBe('ROLE_A');
				expect(profilesPage.getFeatureRows(profile).count()).toBe(1)
				expect(profilesPage.getFeatureName(profile, 0)).toBe('TEST_FEATURE_' + numFeatures);
				expect(profilesPage.getVersion(profile, 0, 0)).toBe('disabled');				
				
				// tidy up:
				profilesPage.deleteProfile(profile)
				
				navBarPage.featuresNav.click()
				featuresPage.deleteFeature(feature);
			});
			
		})
		
	});

		
	it('should modify the version for a feature', function() {
		
		featuresPage = new FeaturesPage();
		
		profilesPage.getProfiles().count().then(function(numProfiles) {
			
			// switch to features page:
			navBarPage.featuresNav.click()
			
			featuresPage.getFeatures().count().then(function(numFeatures) {
				
				var dialog = new EditProfileDialog();
				featuresPage = new FeaturesPage();
				
				// create feature with version:
				var feature = featuresPage.createFeature('TEST_FEATURE_' + numFeatures);
				featuresPage.createVersion(feature, '1.0.0');
				
				// switch to profiles page:
				navBarPage.profilesNav.click()
				
				// create profile:
				var profile = profilesPage.createProfile('TEST PROFILE ' + numProfiles);
				
				// create feature & role
				scrollAndClick(profilesPage.getProfileEditButton(profile))
				dialog.createRole('ROLE_A', 100, 0);
				dialog.createFeature('TEST_FEATURE_' + numFeatures, 0);
				dialog.apply();
				
				scrollAndClick(profilesPage.getFeaturesAndRolesEditButton(profile));
				profilesPage.setVersion(profile, 0, 0, '1.0.0');
				profilesPage.getFeaturesAndRolesSaveButton(profile).click();
				

				browser.sleep(5000)
				expect(profilesPage.getVersion(profile, 0, 0)).toBe('1.0.0');	
				
				// tidy up:
				profilesPage.deleteProfile(profile)
				
				navBarPage.featuresNav.click()
				featuresPage.deleteFeature(feature);
			});
			
		})
		
	});	

	it('should modify the profile by adding a new role', function() {
		
		featuresPage = new FeaturesPage();
		
		profilesPage.getProfiles().count().then(function(numProfiles) {
			
			// switch to features page:
			navBarPage.featuresNav.click()
			
			featuresPage.getFeatures().count().then(function(numFeatures) {
				
				var dialog = new EditProfileDialog();
				featuresPage = new FeaturesPage();
				
				// create feature with version:
				var feature = featuresPage.createFeature('TEST_FEATURE_' + numFeatures);
				featuresPage.createVersion(feature, '1.0.0');
				
				// switch to profiles page:
				navBarPage.profilesNav.click()
				
				// create profile:
				var profile = profilesPage.createProfile('TEST PROFILE ' + numProfiles);
				
				// create feature & role
				scrollAndClick(profilesPage.getProfileEditButton(profile))
				dialog.createRole('ROLE_A', 100, 0);
				dialog.createFeature('TEST_FEATURE_' + numFeatures, 0);
				dialog.apply();
				
				// add new role
				scrollAndClick(profilesPage.getProfileEditButton(profile))
				dialog.createRole('ROLE_B', 50, 1);
				dialog.apply();
				
				// ensure that the role and feature is presented with an empty version
				expect(profilesPage.getMatrixHeaderText(profile, 1)).toBe('ROLE_B');
				expect(profilesPage.getFeatureRows(profile).count()).toBe(1)
				expect(profilesPage.getFeatureName(profile, 0)).toBe('TEST_FEATURE_' + numFeatures);
				expect(profilesPage.getVersion(profile, 0, 0)).toBe('disabled');	
				expect(profilesPage.getVersion(profile, 0, 1)).toBe('disabled');
				
				// tidy up:
				profilesPage.deleteProfile(profile)
				
				navBarPage.featuresNav.click()
				featuresPage.deleteFeature(feature);
			});
			
		})
		
	});			
	
});