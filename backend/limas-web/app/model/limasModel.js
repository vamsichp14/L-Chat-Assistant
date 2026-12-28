
function Credentials (userName, password) {
  this.userName = userName,
  this.password = password;
};


function SystemUser(id, systemUserRole, userName, firstName, lastName, email, company, password, groups, profiles, enabled) {
	this.id = id;
	this.systemUserRole = systemUserRole;
	this.userName = userName;
	this.firstName = firstName;
	this.lastName = lastName;
	this.email = email;
	this.company = company;
	this.password = password;
	this.groups = groups;
	this.profiles = profiles;
	this.enabled = enabled;
}

function UserGroup(id, name, comment, numberOfUsers, parent, children, enabled) {
	this.id = id;
	this.name = name;
	this.comment = comment;
	this.numberOfUsers = numberOfUsers;
	this.children = children;
	this.parent = parent;
	this.enabled = enabled;
	this.floatingLicenseConfigs = [];
}

function HardwareID(id, hardwareId, details) {
	this.id = id;
	this.hardwareId = hardwareId;
	this.details = details;
}

function User(id, group, userName, firstName, lastName, password, email, company, contact,local, enabled, hardwareIds, licenses, gdprConsent, deliveryNote) {
	this.id = id;
	this.userName = userName;
	this.firstName = firstName;
	this.lastName = lastName;
	this.password = password;
	this.email = email;
	this.company = company;
	this.contact = contact;
	this.local = local;
	this.group = group;
	this.hardwareIds = hardwareIds;
	this.licenses = licenses;
	this.enabled = enabled;
	this.gdprConsent = gdprConsent;
	this.deliveryNote = deliveryNote;
}

function License(id, hardwareId, user, expirationDate, maintenanceDate, productProfile, profileRole) {
	this.id = id;
	this.hardwareId = hardwareId;
	this.user = user;
	this.productProfile = productProfile;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;
	this.profileRole = profileRole;
}

function StandardLicenseConfiguration(id, enabled, expirationDate, maintenanceDate, customerConfig, customer, productProfile, profileRole, numberOfLicenses, numberOfOccupiedLicenses, createdDate,modifiedDate,systemUser) {
	this.id = id;	
	this.enabled = enabled;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;
	this.customerConfig = customerConfig;
	this.customer = customer;
	this.productProfile = productProfile;
	this.profileRole = profileRole;	
	this.numberOfLicenses = numberOfLicenses;	
	this.createdDate = createdDate;
	this.modifiedDate = modifiedDate;
	this.systemUser = systemUser;
}

function FloatingLicenseConfiguration(id, group, enabled, expirationDate, maintenanceDate, productProfile, profileRole, numberOfLicenses, numberOfOccupiedLicenses, maxCheckoutTimeInHours, availableForCheckout, floatingLicenseCheckoutConfigs,createdDate,modifiedDate,systemUser) {
	this.id = id;
	this.group = group;
	this.enabled = enabled;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;
	this.productProfile = productProfile;
	this.profileRole = profileRole;
	
	
	this.numberOfLicenses = numberOfLicenses;
	this.numberOfOccupiedLicenses = numberOfOccupiedLicenses;
	this.maxCheckoutTimeInHours = maxCheckoutTimeInHours;
	this.availableForCheckout = availableForCheckout;

	this.floatingLicenses = [];
	this.floatingLicenseCheckoutConfigs = floatingLicenseCheckoutConfigs;
	this.createdDate = createdDate;
	this.modifiedDate = modifiedDate;
	this.systemUser = systemUser;
}

function FloatingLicenseCheckoutConfiguration(id, checkoutTime) {
	this.id = id;
	this.checkoutTime = checkoutTime;
}

function FloatingLicense(hardwareId, expirationDate) {
	this.hardwareId = hardwareId;
	this.expirationDate = expirationDate;
}	

function GdprUpdate(email, gdprConsentStatus, comments, gdprOperation) {
	this.email = email;
	this.gdprConsentStatus = gdprConsentStatus;
	this.comments = comments;
	this.gdprOperation = gdprOperation;
}

function LicenseRequest(id, userName, firstName, lastName, password, receivedOn, email, company, contact,local, hardwareId, featureName, featureVersion, reasonofRequest, orderNumber, otherRequestComments, gdprConsentStatus) {
	this.id = id;
	this.receivedOn = receivedOn;
	this.userName = userName;
	this.password = password;
	this.firstName = firstName;
	this.lastName = lastName;
	this.email = email;
	this.company = company;
	this.contact = contact;
	this.local = local;
	this.hardwareId  = hardwareId;
	this.featureName = featureName;
	this.featureVersion = featureVersion;
	this.systemUser = null;
	this.processedOn = Date.today().getTime();
	this.enabled = true;
	this.reasonofRequest = reasonofRequest;
	this.otherRequestComments = otherRequestComments;
	this.orderNumber = orderNumber;
	this.gdprConsentStatus = gdprConsentStatus;

	if(!receivedOn)
		this.receivedOn = Date.today().getTime();
}

function Feature(id, stringId, name, featureVersion, accessLevel, children, parent) {
	this.id = id;
	this.stringId = stringId;
	this.name = name;
	this.featureVersion = featureVersion;
	this.AccessLevel = AccessLevel,
	this.children = children;
	this.parent = parent;
}

function Version(id, featureId, featureVersion, updateFileReference, dataUpdate, systemUser, updateComment) {
	this.id = id;
	this.featureId = featureId;
	this.featureVersion = featureVersion;
	this.updateFileReference = updateFileReference;
	this.dataUpdate = dataUpdate;
	this.systemUser = systemUser;
	this.updateComment = updateComment;
}

function AccessLevel(id, featureId, accessLevelName, accessLevelId) {
	this.id = id;
	this.featureId = featureId;
	this.accessLevelName = accessLevelName;
	this.accessLevelId = accessLevelId;
}

function Profile(id, name, profileRoles, features, profileAuthorizations, assignedUserCount, assignedLicenseCount, assignedFloatingLicenseCount, licensePingbackTime, pingbackTimeEnabled) {
	this.id = id;
	this.name = name,
	this.profileRoles = profileRoles;
	this.features = features; // root features
	this.profileAuthorizations = profileAuthorizations;
	this.assignedUserCount = assignedUserCount;
	this.assignedLicenseCount = assignedLicenseCount;
	this.licensePingbackTime = licensePingbackTime;
	this.pingbackTimeEnabled = pingbackTimeEnabled;
}

function LicensePingBackTime(id, pingbackTime, productProfileId){
	this.id = id;
	this.pingbackTime = pingbackTime;
	this.productProfileId = productProfileId;
}

function Role(id, name, value, productProfileId) {
	this.id = id;
	this.name = name;
	this.value = value;
	this.productProfileId = productProfileId;
}

function ProfileAuthorization(featureId, featureVersionId, profileRoleId, productProfileId, accessLevelId) {
	this.featureId = featureId;
	this.featureVersionId = featureVersionId;
	this.profileRoleId = profileRoleId;
	this.productProfileId = productProfileId;
	this.accessLevelId = accessLevelId;
}

function UsageStatus(noProfiles, noUserLicenses, noFloatingLicenses) {
	this.noProfiles = noProfiles;
	this.noUserLicenses = noUserLicenses;
	this.noFloatingLicenses = noFloatingLicenses;
}

function ReportFloatingLicenseConfigDTO(group,productProfile,profileRole,feature,featureVersion,systemUser,createdDate,modifiedDate,
		expirationDate,maintenanceDate,availableForCheckout) {
	this.group = group;
	this.productProfile = productProfile;
	this.profileRole = profileRole;
	this.feature = feature;
	this.featureVersion = featureVersion;
	this.systemUser = systemUser;
	this.createdDate = createdDate;
	this.modifiedDate = modifiedDate;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;
	this.availableForCheckout = availableForCheckout;	
}

function ReportStandardLicenseDTO(email, hardwareId,group,productProfile,profileRole,feature,featureVersion,systemUser,createdDate,modifiedDate,
		expirationDate,maintenanceDate) {
	this.email = email;	
	this.hardwareId = hardwareId;
	this.group = group;
	this.productProfile = productProfile;
	this.profileRole = profileRole;
	this.feature = feature;
	this.featureVersion = featureVersion;
	this.systemUser = systemUser;
	this.createdDate = createdDate;
	this.modifiedDate = modifiedDate;
	this.expirationDate = expirationDate;
	this.maintenanceDate = maintenanceDate;	
}

function ReportDeletedLicenseDTO(email, hardwareId,expirationDate,deletionDate) {
	this.email = email;	
	this.hardwareId = hardwareId;
	this.expirationDate = expirationDate;
	this.deletionDate = deletionDate;	
}

function ReportDeletedConfigDTO(createdBy, deletedBy, expirationDate, groupName){
	this.createdBy = createdBy;
	this.deletedBy = deletedBy;
	this.expirationDate = expirationDate;
	this.groupName = groupName;
}

function ReportDeletedFloatingLicenseDTO(email, hardwareId,expirationDate,deletionDate){
	this.email = email;	
	this.hardwareId = hardwareId;
	this.expirationDate = expirationDate;
	this.deletionDate = deletionDate;		
}


function ReportFloatingLicenseDTO(email,hardwareId,productProfile,profileRole,feature,featureVersion,expirationDate,createdDate){
	this.email = email;
	this.hardwareId = hardwareId;
	this.productProfile = productProfile;
	this.profileRole = profileRole;
	this.feature = feature;
	this.featureVersion = featureVersion;
	this.expirationDate = expirationDate;
	this.createdDate = createdDate;
}

/**
 * Application settings
 */
function ApplicationSettings( database, update, email, keys, defaultLogin, reports, gdpr) { 
	this.database = database;
	this.updateConfig = update;
	this.emailConfig = email;
	this.keyPairs = keys;
	this.defaultLoginConfig = defaultLogin;
	this.reportsConfig = reports;
	this.gdprConfig = gdpr;
}


var Databases = [
	    {id: 0, value: "MySQL"},
	    {id: 1, value: "Oracle"},
	    {id: 2, value: "Microsoft SQL 2008"}
	];

function Database(type, hostname, port, dbName, loginName, password) {
	this.type = type;
	this.hostname = hostname;
	this.port = port;
	this.dbName = dbName;
	this.loginName = loginName;
	this.password = password;
}


function Update(directory, dataSubDirectory, applicationSubDirectory, squirrelUpdateServer, repositoryType) {
	this.directory = directory;
	this.dataSubDirectory = dataSubDirectory;
	this.applicationSubDirectory = applicationSubDirectory;
	this.squirrelUpdateServer = squirrelUpdateServer;
	this.repositoryType = repositoryType;
}

function EMail (smtpServer, smtpServerPort, smtpServerAuthentication, smtpServerSslTls, smtpAccountName, smtpAccountPassword, senderAdress) {
	this.smtpServer = smtpServer;
	this.smtpServerPort = smtpServerPort;
	this.smtpServerAuthentication = smtpServerAuthentication;
	this.smtpServerSslTls = smtpServerSslTls;
	this.smtpAccountName = smtpAccountName;
	this.smtpAccountPassword = smtpAccountPassword;
	this.senderAdress = senderAdress;
}

function KeyPair (name, publicKey, privateKey, active) {
	this.name = name;
	this.publicKey = publicKey;
	this.privateKey = privateKey;
	this.active = active;
}

function DefaultLogin(enabled, name, password) {
	this.enabled = enabled;
	this.name = name;
	this.password = password;
}

function ReportsConfig(id, systemUserAuthorized) {
	this.id = id;
	this.systemUserAuthorized = systemUserAuthorized;
}

function GdprConfig(id, gdprComplianceRequired) {
	this.id = id;
	this.gdprComplianceRequired = gdprComplianceRequired;
	this.gdprLicense = gdprLicense;
}

function GdprConsent(id, status, comments){
	this.id = id; 
	this.status = status;
	this.comments = comments;
}
var LIMASStates = {
		'UNKNOWN' : 0,
		'DB_UNCONFIGURED' : 1,
		'SERVER_NOT_LICENSED' : 2,
		'SERVER_LICENSED' : 3,		
		'USER_LOGGED_IN' : 4		
}

/**
 * Server Licensing
 */
function Customer(name, serverHardwareId, userGroup, standardLicenseConfigs, systemUserId, isStandard, isHybrid, isFullLicense, isManipulated) {
	this.id = undefined;
	this.name = name;
	this.serverHardwareId = serverHardwareId;

	this.userGroups = userGroup;
	this.standardLicenseConfigs = standardLicenseConfigs;
	this.systemUserId = systemUserId;	
	
	this.isStandard = isStandard;
	this.isHybrid = isHybrid;
	this.isFullLicense = isFullLicense;
	this.isManipulated = isManipulated;
}


/**
 * Helper functions
 */
function generateUUID() {
    var d = new Date().getTime();
    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d/16);
        return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
    return uuid;
};

function getServerErrorMessage(errorMessage) {
	if (errorMessage.status == -1)
		return 'Server does not respond.';

	var constraintViolationMessage = 'org.hibernate.exception.ConstraintViolationException'
	var concurrentAccessViolationMessage = 'org.springframework.orm.ObjectOptimisticLockingFailureException'

	if (errorMessage.messageFromWebUI) {
		return "<strong>" + errorMessage.messageFromWebUI + "</strong>"
	}


	if (errorMessage.data && errorMessage.data.message) {

		if (errorMessage.data.message === 'GRP-100')
			return "<strong>Group cannot be deleted if there are Users assigned to it!</strong>"
		else if (errorMessage.data.exception == 'com.kpit.limas.exception.LimasException')
			return errorMessage.data.message.substring('com.kpit.limas.exception.LimasException: com.kpit.limas.exception.LimasException: '.length )  			

		if (JSON.stringify(errorMessage.data.message).indexOf(constraintViolationMessage) > -1)
			return "<strong>Duplicate values are not permitted!</strong>"

		if (JSON.stringify(errorMessage.data.message).indexOf(concurrentAccessViolationMessage) > -1)
			return "<strong>Failed to update data! Data was probably modified by another user in parallel.</strong>" +
				"<br><br>Please refresh your browser to get the latest data from server."
		if (errorMessage.data.message === 'GRP-101')
				return "<strong>Group cannot be deleted if there are  Floating License Config(s) is/are assigned to it!</strong>"

		if (errorMessage.data.message === 'PRL-100')
					return "<strong>Role cannot be deleted as license are associated to this role!</strong>"
					
		if (errorMessage.data.message === 'PRL-101')
					return "<strong>Role cannot be deleted as Floating license configs are associated to this role!</strong>"
					
		if (errorMessage.data.message === 'PRL-102')
		 			return "<strong>Role cannot be deleted as Floating license are associated to this role!</strong>"		
	}
	


	var returnMessage = "<div style=\"word-wrap: break-word;\"><strong>Server responded with status " +  errorMessage.status;
	if (errorMessage.statusText)
		returnMessage += " ("+ errorMessage.statusText + ")</strong>" + 
						 "<br><br>Please refresh your browser to synchronize with the server.";

	if (errorMessage.data) {
		if (errorMessage.data.message)
			returnMessage += "<br><br><strong>Description:</strong><br>"	+ JSON.stringify(errorMessage.data.message)
		if (errorMessage.data.exception)
			returnMessage += "<br><br><strong>Exception:</strong><br>"	+ JSON.stringify(errorMessage.data.exception)
		if (errorMessage.data.path)
			returnMessage += "<br><br><strong>Path:</strong><br>"	+ JSON.stringify(errorMessage.data.path)

	}
	
	/* EXCLUDE DETAILS	
	if (errorMessage.config) {
		
		returnMessage += "<br><br><strong>Details:</strong><br>"  
							+ JSON.stringify(errorMessage.config)
	}*/

	returnMessage += "</div>"

	return returnMessage;
}

function dateToString(date) {
	return  new Date(date).toString('yyyy-MM-dd')
}

function dateToUtcString(date) {
	return  new Date(date).toISOString().substr(0, 10)
}

function dateToUtcDateTimeString(date) {
	return  new Date(date).toISOString().substr(0, 19)
}

/**
 * Returns true if the object shall not be filtered
 */
function checkWordFilter(object, property, filter) {
	if (filter == null)
		return true;

	if (object[property].toLowerCase().indexOf(filter) < 0)
		return false;

	return true
}

/**
 * Returns true if the license shall not be filtered
 */
function checkProfileFilter(license, profilesFilter) {
	if (!profilesFilter || profilesFilter.length == 0)
		return true;
	
	return  profilesFilter.some(function(profile){return profile.id == license.productProfile.id;});
}

/**
 * Returns true if the object shall not be filtered
 */
function checkDateFilter(object, property, filter) {
	if (filter == null)
		return true

	var objectDate = new Date(object[property]).setHours(0,0,0,0)	
		
	if (objectDate > filter.setHours(0,0,0,0)	)
		return false
		
	return true
}

/**
 * Returns true if the license shall not be filtered
 */
function  checkLicenseFilter(license, profilesFilter, selectedHardwareIds, expirationDateFilter, maintenanceDateFilter) {
	// check if the profile is filtered:
	if (!checkProfileFilter(license, profilesFilter))
		return false;
	
	if (!checkDateFilter(license, 'expirationDate', expirationDateFilter)  )
		return false;
	
	if (!checkDateFilter(license, 'maintenanceDate', maintenanceDateFilter)  )
		return false;
	
	return true;
}



function SelectionService(selections) {
	
	this.selections = selections;
}

SelectionService.prototype.selectAll = function(entities) {
	
//	var ff = this.filterFunction;
	var selections = this.selections;
	
	selections.clear()

	entities.forEach(function(entity) { 
		
		// check if the entity is currently filtered out
//		if (ff(entity))
//			return;
		
//		if (selections.has(entity.id)) 
//			return; // if license is already selected: continue

		selections.set(entity.id, entity);
	});			
};

SelectionService.prototype.deselectAll = function() {this.selections.clear();};

function PasswordResetDto (email, password) {
	  this.email = email,
	  this.password = password;
};


