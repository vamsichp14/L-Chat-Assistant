/** @constructor */
var DashboardPage = function() {

	// pagination entries
	this.itemsPerRequestPage =  element(by.model('itemsPerRequestsPage'))
	this.itemsPerRequestHistoryPage =  element(by.model('itemsPerOldRequestsPage'))

	this.showLicenseRequestHistoryCheckbox = element(by.id('showLicenseRequestHistory'))

	
	// actions:
	this.importLicenseButton = element(by.id('importLicenseRequestButton'))
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/dashboard');
	};
	
	// requests:
	this.getRequests = function() {
		return element(by.id('newLicenseRequestsTable')).all(by.repeater('request in licenseRequestList'))
	}
	
	this.getDeleteRequestButton = function(index) {
		return element(by.repeater('request in licenseRequestList').row(index)).element(by.id('deleteRequestButton'))
	} 
	
	this.getProcessRequestButton = function(index) {
		return element(by.repeater('request in licenseRequestList').row(index)).element(by.id('processRequestButton'))
	} 
	
	this.getRequest = function(index) {
		return element(by.repeater('request in licenseRequestList').row(index));
	}
	
	this.getRequestByEMail = function(email) {
		var allUsers = element.all(by.repeater('request in licenseRequestList'));
		return allUsers.
			filter(function(elem, index) {
			  return elem.element(by.binding('request.email')).getText().then(function(text) {
			    return text == email;
			  });
			}).
			first()
	}


 this.clickLicenseRequestHistoryCheckbox = function() {
		this.showLicenseRequestHistoryCheckbox.element(by.css('.check')).click();
	}

	// request history
	this.getProcessedRequests = function() {
		return element(by.id('oldLicenseRequestsTable')).all(by.repeater('historicRequest in licenseRequestList'))
	}
	
};

module.exports = DashboardPage;