/** @constructor */
var ApplicationSettingsDialog = function() {
	
	this.menuDatabase = element(by.id('menuDatabase')) 
	this.menuUpdate = element(by.id('menuUpdate'))
	this.menuEmail = element(by.id('menuEmail'))
	this.menuKeys = element(by.id('menuKeys'))
	this.menuLogin = element(by.id('menuLogin'))

	// database entries:
	this.databaseHostname = element(by.id('inputdbhostname')) 
	this.databasePort = element(by.id('dbport'))
	this.databaseDBName = element(by.id('dbname'))
	this.databaseLoginName = element(by.id('dblogin'))
	this.databasePassword = element(by.id('dbpassword'))
	
	// update entries:
	this.updateDirectory = element(by.id('inputdirectory')) 
	this.updateDataSubdirectory = element(by.id('inputdataSubdirectory'))
	this.updateDataSubdirectory = element(by.id('inputapplicationSubdirectory'))

	// email entries:
	this.emailSmtpServer = element(by.id('inputsmtpServer'))
	this.emailSmtpServerPort = element(by.id('inputsmtpServerPort')) 
	this.emailSmtpServerauthentication = element(by.id('smtpServerauthentication'))
	this.emailSmtpServerSslTls = element(by.id('smtpServerSslTls'))
	this.emailSmtpAccountName = element(by.id('inputsmtpAccountName'))
	this.emailSmtpAccountPassword = element(by.id('inputsmtpAccountPassword'))
	this.emailSenderAdress = element(by.id('inputsenderAddress'))

	// keys entries:
	this.keys = element(by.repeater('keyPair in applicationSettings.keys'))
	
	// default login entries:
	this.defaultLoginEnabled = element(by.id('defaultLoginEnabled'))
	this.defaultLoginName = element(by.id('inputdefaultLoginName'))
	this.defaultLoginPassword = element(by.id('inputdefaultLoginPassword'))
	
	// buttons:
	this.cancelButton  = element(by.id('cancelButtonApplicSettings'))
	this.applyButton = element(by.id('applyButtonApplicSettings'))
	
	
	this.createNewKeyPair = function() {
		element(by.id('createNewKey')).click()
	}
	
	this.selectSubmenu = function(menuElement) {
		menuElement.click()
	}
	
	this.setText = function(element, text) {
		element.clear().sendKeys(text);
	}
	
	this.apply = function() {
		this.applyButton.click()
	}
	
	this.cancel = function() {
		this.cancelButton.click()
	}
	
	this.getKey = function(index, column) {
		return element(by.repeater('keyPair in applicationSettings.keys').row(index).column('keyPair.' + column))
	}
	
	this.getKeys = function() {
		return element.all(by.repeater('keyPair in applicationSettings.keys'))
	}

	
};

module.exports = ApplicationSettingsDialog;