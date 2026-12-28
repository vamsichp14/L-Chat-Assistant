/** @constructor */
var NavBarPage = function() {
	this.profilesNav 		= element(by.id('profiles')) 
	this.featuresNav 		= element(by.id('features'))
	this.systemUsersNav 		= element(by.id('systemUsers'))
	this.userGroupsNav 		= element(by.id('userGroups'))
	this.serverLicensingNav 	= element(by.id('serverLicensing'))
	this.dashbaordNav 		= element(by.id('dashbaord')) 
	this.userLicensesNav 	= element(by.id('userLicenses')) 
	this.floatingLicensesNav = element(by.id('floatingLicenses'))	
	
	this.settingsDropDown = element(by.id('settingsDropDown'))
	this.logoutMenuItem = element(by.id('logoutButtonId')) 
	this.userSettingsMenuItem = element(by.id('userSettingsMenuItem'))
	this.applicationSettingsMenuItem = element(by.id('applicationSettingsMenuItem')) 
	
	var userSettingsDialog = element(by.id('userSettingsCtrl'))
	
	this.get = function() {
		browser.get('http://localhost:8000/app');
	};
	
	this.openSettingsDropDown = function() {
		this.settingsDropDown.click();
	}
	
	this.logout = function() {
		this.logoutMenuItem.click();
	}
	
	this.openUserSettingsDialog = function () {
		this.userSettingsMenuItem.click();
	}
	
	this.openApplicationSettingsDialog = function () {
		this.applicationSettingsMenuItem.click();
	}

	
};

module.exports = NavBarPage;