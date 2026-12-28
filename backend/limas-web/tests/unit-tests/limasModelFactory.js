'use strict'

var createUserGroupWithGivenName = function (name) {
	return new UserGroup('id_' + name, name, '', 0, null, [], true);
}

var createSubUserGroupWithGivenName = function (name, parent) {
	var group = new UserGroup('id_' + name, name, '', 0, parent, [], true);
	parent.children.push(group)
	return group;
	
}

var createProfileWithGivenName = function (name) {
	return new Profile('id_' + name, name, [], [], [])
}


var createSystemUserWithGivenName = function(name) {
	return new SystemUser('id_' + name, {id:1, name: 'Administrator'}, name, '', '', '', '', '', [], [], true)
}

var createUserWithGivenName = function(name, group) {
	
	var user = new User('id_' + name, group, name, name + '_firstName', name + '_lastName', name + '_password', name + '_email', name + '_company', 
			name + '_contact',name + '_local', true, [], [])
	return user;
}


var createUserLicense = function(user, id, hardwareId, profile, roleId) {
	var license = new License(id, new HardwareID(hardwareId, hardwareId) , user, '', '', profile, roleId);
	user.licenses.push(license)
	
	return license;
}


var createFloatingLicense = function(id, userGroup, profile, role) {
	var license = new FloatingLicenseConfiguration(id, userGroup, true, '', '', profile, role, 0, 0, 0, false, null);
	return license;
}

var createFloatingLicenseCheckoutConfig = function(id, checkoutTime) {
	return new FloatingLicenseCheckoutConfiguration(id, checkoutTime);
}

var createFeatureWithGivenName = function (name) {
	return new Feature('id_' + name, 'stringId_' + name, name, [], [], null);
}

var createSubFeatureWithGivenName = function (name, parent) {
	var child =  new Feature('id_' + name, 'stringId_' + name, name, [], [], parent);
	parent.children.push(child)
	
	return child;
}

var createVersion = function(id, featureId, featureVersion) {
	return new Version(id, featureId, featureVersion, null, null)
}

var createLicenseRequestByName = function(name) {
	return new LicenseRequest(name + 'id', name + 'userName', name + 'firstName', name + 'lastName', name + 'password', '', name + 'email', name + 'company', name + 'contact',
			name + 'local', name + 'hardwareID', name + 'feature', name + 'featureVersion')
}







