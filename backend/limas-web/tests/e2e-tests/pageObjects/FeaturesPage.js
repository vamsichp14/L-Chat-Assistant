var EditFeatureDialog = require('./EditFeatureDialog.js');
	var EditFeatureVersionDialog = require('./EditFeatureVersionDialog.js');

	
	
	
/** @constructor */
var FeaturesPage = function() {

	// make the element visible and click it
	function scrollAndClick(elem) {
		
		browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
		browser.sleep(200)
		elem.click();
		
	}	
	
	// filters:
	this.featureFilter = element(by.model('featureFilter'))
	this.updateFilter = element(by.id('updateFilterId'))

	
	// actions:
	this.addButton = element(by.id('addFeaturesButton'))
	
	this.get = function() {
		browser.get('http://localhost:8000/app/#/features');
	};
	
	// features:
	this.getFeatures = function() {
		return element.all(by.repeater('node in features'))
	}
	
	this.getMainSection = function(feature) {
		return feature.all(by.css('.list-group-item')).get(0)
	}
	
	this.getVersionsSection = function(feature) {
		return feature.all(by.css('.list-group-item')).get(1)
	}
	
	this.getChildrenSection = function(feature) {
		return feature.all(by.css('.list-group-item')).get(2)
	}
	
	this.getFeatureEditButton = function(feature) {
		return feature.element(by.id('editFeatureButton'));
	}
	
	this.getFeatureDeleteButton = function(feature) {
		return feature.element(by.id('deleteFeatureButton'));
	}
	
	this.getFeatureName = function(feature) {
		return feature.element(by.binding('node.name')).getText()
	}
	
	this.getFeatureID = function(feature) {
		return feature.element(by.binding('node.stringId')).getText()
	}
	
	this.getVersionAddButton = function(feature) {
		return feature.element(by.id('addVersionButton'));
	}
	
//	this.getVersionDeleteButton = function(feature) {
//		return feature.element(by.id('deleteVersionButton'));
//	}
	
	this.getChildrenAddButton = function(feature) {
		return feature.element(by.id('addChildrenButton'));
	}
	
	this.getToggleChildrenButton = function(feature) {
		return feature.element(by.id('toggleChildrenButton'));
	}
	
	this.findFeatureByName = function(name) {
		var allRootFeatures =  element.all(by.repeater('node in features'))
		return allRootFeatures.
		filter(function(elem, index) {
			  return elem.element(by.binding('node.name')).getText().then(function(text) {
			    return text == name;
			  });
			}).
			first();
	}
	
	this.getVersions = function(feature) {
		return feature.all(by.repeater('version in node.featureVersion'))    
	}
	
	this.deleteFeature = function(feature) {
		scrollAndClick(this.getFeatureDeleteButton(feature))
		
		browser.sleep(500)
		// click on YES button
		var button = element(by.buttonText('Yes'))
		scrollAndClick(button);
	}
	
	this.createFeature = function(name) {
		this.addButton.click();
		browser.sleep(500)
		
		var dialog = new EditFeatureDialog();
		dialog.setName(name)
		dialog.setID('test.feature.com')
		dialog.apply();
		
		return this.findFeatureByName(name);
	}
	
	this.createVersion = function(feature, version) {
		var versionDialog = new EditFeatureVersionDialog();
		
		scrollAndClick(this.getVersionAddButton(feature))
		browser.sleep(500)
		
		versionDialog.setVersion(version)
		versionDialog.apply();
		
		return feature;
	}
	

};

module.exports = FeaturesPage;