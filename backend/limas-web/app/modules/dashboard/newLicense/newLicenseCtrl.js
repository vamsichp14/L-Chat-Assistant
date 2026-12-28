/**
 * 
 */
angular.module('dashboard').


controller('newLicenseCtrl', ['$scope', '$rootScope', 'dialogs', 'LicenseRequestService', 'ProfileService', 'UserGroupService', 'GlobalSettingsService', 'UserService',
    function($scope, $rootScope, dialogs, LicenseRequestService, ProfileService, UserGroupService, GlobalSettingsService, UserService) {

        $scope.minDate = GlobalSettingsService.minDate;

        $scope.isFileImport = false;
        $scope.request = {};
        $scope.usergroupfilter = null;

        $scope.user = undefined;
        $scope.userExists = false;
        $scope.configuredProfileSettings = [];

        // validation:
        $scope.errorStatus = true;
        $scope.$watch('selectedProfile', function() {
            $scope.errorStatus = !isEverythingFilledOut();

            // set selectedRole:
            if ($scope.selectedProfile && $scope.selectedProfile.profileRoles && $scope.selectedProfile.profileRoles.length > 0 && $scope.selectedProfile.licensePingbackTime != null) {
                $scope.selectedRole = $scope.selectedProfile.profileRoles[0];
                $scope.selectedExpiration = Date.today().add($scope.selectedProfile.licensePingbackTime.pingbackTime).days();
                $scope.selectedExpiration.setHours(11, 59, 59, 0);
                $scope.selectedMaintenance = Date.today().add($scope.selectedProfile.licensePingbackTime.pingbackTime).days();
                $scope.selectedMaintenance.setHours(11, 59, 59, 0);
            } else {
                if ($scope.selectedProfile === undefined || $scope.selectedProfile == null) {
                    $scope.selectedRole = null;
                } else {
                    $scope.selectedRole = $scope.selectedProfile.profileRoles[0];
                }
                $scope.selectedExpiration = Date.today().add($rootScope.CONFIG.DEFAULT_EXPIRATION_DATE).days();
                $scope.selectedExpiration.setHours(11, 59, 59, 0);
                $scope.selectedMaintenance = Date.today().add($rootScope.CONFIG.DEFAULT_MAINTENANCE_DATE).days();
                $scope.selectedMaintenance.setHours(11, 59, 59, 0);
            }
        });
        $scope.$watch('selectedRole', function() {
            $scope.errorStatus = !isEverythingFilledOut();
        });
        $scope.$watch('selectedExpiration', function() {
            $scope.errorStatus = !isEverythingFilledOut();
        });
        $scope.$watch('selectedMaintenance', function() {
            $scope.errorStatus = !isEverythingFilledOut();
        });

        function isEverythingFilledOut() {
            if ($scope.selectedProfile == null ||
                $scope.selectedRole == null ||
                $scope.selectedExpiration == null ||
                $scope.selectedMaintenance == null)
                return false;
            else
                return true;
        }

        $scope.userExists = function() {
            return $scope.user != null;
        }

        $scope.setRequestID = function(requestId) {

            $scope.selectedUserGroup = UserGroupService.getUserGroups()[0];
            $scope.configuredProfileSettings = [];
            $scope.request = undefined;

            $scope.$apply(function() {

                // if requestId is not set, configure the dialog to import a request from file
                if (typeof requestId == 'undefined') {
                    $scope.isFileImport = true;
                } else {
                    $scope.isFileImport = false;
                    LicenseRequestService.getLicenseRequestById(requestId,
                        function(request) {
                            $scope.request = jQuery.extend(false, {}, request);
                            init();
                        },
                        function(errorMessage) {
                            dialogs.error('Failed to get license request with id ' + requestId + ' from server!', getServerErrorMessage(errorMessage));
                        });
                }


            });
        };

        function createExistingProfileSettings(user, hardwareId) {
            var result = [];

            user.licenses.
            forEach(function(license) {

                result.push({
                    productProfile: license.productProfile,
                    profileRole: license.profileRole,
                    expirationDate: license.expirationDate,
                    maintenanceDate: license.maintenanceDate,
                    hardwareId: license.hardwareId
                });

            });

            return result;

        }

        function init() {
            // copy list of profiles
            $scope.profiles = [];

            UserService.getUserByMail($scope.request.email, function(user) {
                    $scope.user = user;
                    $scope.userExists = true;
                    $scope.selectedUserGroup = UserGroupService.getUserGroupForId(user.group.id);

                    var assignedProfiles = UserService.getAssignedProfilesForHwIds(user, [$scope.request.hardwareId]);
                    var result = ProfileService.getListOfAvailableProfiles(assignedProfiles, false)
                    $scope.profiles = result.profiles;
                    $scope.selectedProfile = result.selectedProfile;
                    $scope.selectedRole = result.selectedRole;

                    $scope.existingProfileSettings = createExistingProfileSettings(user, $scope.request.hardwareId);


                },
                function(errorCode) { // user not found!
                    $scope.user = null
                    $scope.userExists = false;
                    $scope.selectedUserGroup = undefined;

                    var result = ProfileService.getListOfAvailableProfiles([], false)
                    $scope.profiles = result.profiles;
                    $scope.selectedProfile = result.selectedProfile;
                    $scope.selectedRole = result.selectedRole;

                    $scope.existingProfileSettings = [];

                });
        }

        $scope.createNewLicense = function() {

            LicenseRequestService.createNewLicenses($scope.user, $scope.request, $scope.selectedUserGroup, $scope.configuredProfileSettings, function(result) {

                $rootScope.$broadcast('requests:edit');

            }, function(errorMessage) {
                if (errorMessage.status == 403) {
                    dialogs.error('Standard license count exceeded for requested profile!', getServerErrorMessage(errorMessage));
                } else {
                    dialogs.error('Failed to create license', getServerErrorMessage(errorMessage));
                }
            });

        };

        $scope.addProfileSetting = function() {
            if ($scope.selectedProfile != null) {
                $scope.configuredProfileSettings.push({ productProfile: $scope.selectedProfile, profileRole: $scope.selectedRole, expirationDate: $scope.selectedExpiration, maintenanceDate: $scope.selectedMaintenance });

                // update list of profiles:
                for (var i = 0; i < $scope.profiles.length; i++) {
                    if ($scope.profiles[i].id === $scope.selectedProfile.id) {
                        $scope.profiles.splice(i, 1);
                        break;
                    }
                }
                if ($scope.profiles.length > 0) {
                    $scope.selectedProfile = $scope.profiles[0];

                    if ($scope.selectedProfile.profileRoles.length > 0)
                        $scope.selectedRole = $scope.selectedProfile.profileRoles[0];
                    else
                        $scope.selectedRole = null;

                } else {
                    $scope.selectedProfile = null;
                    $scope.selectedRole = null;
                }
            }
        }

        $scope.deleteProfileSetting = function(profileSetting) {

            for (var i = 0; i < $scope.configuredProfileSettings.length; i++) {
                if ($scope.configuredProfileSettings[i].productProfile.id === profileSetting.productProfile.id) {
                    $scope.configuredProfileSettings.splice(i, 1);
                    $scope.configuredProfileSettings.remove(profileSetting);
                }
            }

            // update list of profiles:
            $scope.profiles.push(profileSetting.productProfile);
            if ($scope.selectedProfile == null) {
                $scope.selectedProfile = $scope.profiles[0];
                if ($scope.selectedProfile.profileRoles.length > 0)
                    $scope.selectedRole = $scope.selectedProfile.profileRoles[0];
                else
                    $scope.selectedRole = null;
            }


        }

        $scope.parseDate = function(date) {
            return date.toString('yyyy-MM-dd');
        }

        /**
         * Import license request
         */
        $scope.setSelectedFile = function(event) {
            if (event.target.files.length == 0)
                return;

            var file = event.target.files[0];
            $scope.$apply(function() {
                $scope.selectedFile = file;
            });
        };

        $scope.selectedFile = null;

        function processRequestFromFile(data) {
            if (data == null || typeof data.RegistrationRequest == 'undefined') {
                dialogs.error('Error', 'Unable to read license request from file.');
                return;
            }

            $scope.$apply(function() {


                var featureName = undefined;
                var featureVersion = undefined;

                var reasonofRequest = 0;
                var orderNumber = "";
                var otherRequestComments = "";

                if (data.RegistrationRequest._reasonofRequest) {
                    reasonofRequest = data.RegistrationRequest._reasonofRequest;
                    if (reasonofRequest == 1) {
                        orderNumber = data.RegistrationRequest._orderNumber;
                    } else if (reasonofRequest == 4) {
                        otherRequestComments = data.RegistrationRequest._otherRequestComments;
                    }
                }

                // we only support requests with 1 feature:
                if (data.RegistrationRequest.features) {
                    featureName = data.RegistrationRequest.features._name;
                    featureVersion = data.RegistrationRequest.features.availableVersions;
                } else if (!data.RegistrationRequest.features || data.RegistrationRequest.featureslength > 0) {
                    featureName = data.RegistrationRequest.features_[0]._name;
                    //featureVersion = data.RegistrationRequest.features_[0]._id;
                } else {
                    dialogs.error('Abort import', 'No feature specified in the license file!');
                    return;
                }

                // check if email and hardwareID is present in the file. otherwise abort
                if (!data.RegistrationRequest._email) {
                    dialogs.error('Abort import', 'No email specified in the license file!');
                    return;
                }
                if (!data.RegistrationRequest._locale) {
                    dialogs.error('Abort import', 'No locale ID specified in the license file!');
                    return;
                }
                if (data.RegistrationRequest._gdprConsentStatus == undefined) {
                    data.RegistrationRequest._gdprConsentStatus = "PENDING"
                }

                // id, userName, firstName, lastName, password, receivedOn, email, company, contact,local, hardwareId, featureName, featureVersion
                $scope.request = new LicenseRequest(undefined,
                    undefined,
                    decodeURIComponent(escape(data.RegistrationRequest._firstname)),
                    decodeURIComponent(escape(data.RegistrationRequest._lastname)),
                    decodeURIComponent(escape(data.RegistrationRequest._password)),
                    new Date().now,
                    data.RegistrationRequest._email,
                    decodeURIComponent(escape(data.RegistrationRequest._company)),
                    decodeURIComponent(escape(data.RegistrationRequest._contactpserson)),
                    data.RegistrationRequest._locale,
                    decodeURIComponent(escape(data.RegistrationRequest._hardwareid)),
                    featureName,
                    featureVersion,
                    reasonofRequest,
                    orderNumber,
                    otherRequestComments, decodeURIComponent(escape(data.RegistrationRequest._gdprConsentStatus)));

                // in case sone fields are missing in the file, notify the user:
                /*if ( !data.RegistrationRequest._firstname ||
                	!data.RegistrationRequest._lastname ||
                	!data.RegistrationRequest._password ||
                	!data.RegistrationRequest._company ||
                	!data.RegistrationRequest._contactpserson ||
                	!data.RegistrationRequest._locale ||
                	!data.RegistrationRequest._hardwareid
                 )
                dialogs.notify('Info','Some optional settings are missing in the license file');
                */
            });

            init();
        }


        function processRequestFromNewFile(data) {
            if (data == null || typeof data.RegistrationRequest == 'undefined') {
                dialogs.error('Error', 'Unable to read license request from file.');
                return;
            }

            $scope.$apply(function() {

                var featureName = undefined;
                var featureVersion = undefined;
                var reasonofRequest = 0;
                var orderNumber = "";
                var otherRequestComments = "";

                if (data.RegistrationRequest.reasonofRequest) {
                    reasonofRequest = data.RegistrationRequest.reasonofRequest;
                    if (reasonofRequest == 1) {
                        orderNumber = data.RegistrationRequest.orderNumber;
                    } else if (reasonofRequest == 4) {
                        otherRequestComments = data.RegistrationRequest.otherRequestComments;
                    }
                }

                // we only support requests with 1 feature:
                if (data.RegistrationRequest.featureName) {
                    featureName = data.RegistrationRequest.featureName;
                    featureVersion = data.RegistrationRequest.featureVersion
                } else {
                    dialogs.error('Abort import', 'No feature specified in the license file!');
                    return;
                }

                // check if email and hardwareID is present in the file. otherwise abort
                if (!data.RegistrationRequest.email) {
                    dialogs.error('Abort import', 'No email specified in the license file!');
                    return;
                }
                if (!data.RegistrationRequest.hardwareId) {
                    dialogs.error('Abort import', 'No hardware ID specified in the license file!');
                    return;
                }


                // id, userName, firstName, lastName, password, receivedOn, email, company, contact,local, hardwareId, featureName, featureVersion
                $scope.request = new LicenseRequest(undefined,
                    undefined,
                    decodeURIComponent(escape(data.RegistrationRequest.firstName)),
                    decodeURIComponent(escape(data.RegistrationRequest.lastName)),
                    decodeURIComponent(escape(data.RegistrationRequest.password)),
                    new Date().now,
                    decodeURIComponent(escape(data.RegistrationRequest.email)),
                    decodeURIComponent(escape(data.RegistrationRequest.company)),
                    decodeURIComponent(escape(data.RegistrationRequest.contactPerson)),
                    data.RegistrationRequest.locale,
                    decodeURIComponent(escape(data.RegistrationRequest.hardwareId)),
                    featureName,
                    featureVersion, reasonofRequest, orderNumber, otherRequestComments,
                    data.RegistrationRequest.gdprConsentStatus);

                // in case sone fields are missing in the file, notify the user:
                /*if ( !data.RegistrationRequest._firstname ||
                	!data.RegistrationRequest._lastname ||
                	!data.RegistrationRequest._password ||
                	!data.RegistrationRequest._company ||
                	!data.RegistrationRequest._contactpserson ||
                	!data.RegistrationRequest._locale ||
                	!data.RegistrationRequest._hardwareid
                 )
                dialogs.notify('Info','Some optional settings are missing in the license file');
                */
            });

            init();
        }

        /**
         * Converts an array buffer to a string
         *
         */
        function arrayBufferToString(buf, callback) {
            var bb = new Blob([new Uint8Array(buf)]);
            var f = new FileReader();
            f.onload = function(e) {
                callback(e.target.result);
            };
            f.readAsText(bb);
        }

        $scope.import = function() {
            try {

                if (FileReader.prototype.readAsBinaryString) {
                    r = new FileReader();
                    r.onloadend = function(e) {
                        var data = null;
                        try {
                            if (typeof JSON.parse(e.target.result) == "object") {
                                data = JSON.parse('{"RegistrationRequest":' + e.target.result + '}');
                                processRequestFromNewFile(data);
                            } else {
                                var x2js = new X2JS();
                                data = x2js.xml_str2json(e.target.result);
                                processRequestFromFile(data);
                            }
                        } catch (err) {
                            var x2js = new X2JS();
                            data = x2js.xml_str2json(e.target.result);
                            processRequestFromFile(data);
                        }
                    };
                    r.readAsBinaryString($scope.selectedFile);
                } else {
                    r = new FileReader();
                    r.onloadend = function(e) {

                        var uint8Arr = new Uint8Array(e.target.result);
                        var str = String.fromCharCode.apply(null, uint8Arr);

                        var x2js = new X2JS();
                        var data = x2js.xml_str2json(str);

                        processRequestFromFile(data);
                    };

                    r.readAsArrayBuffer($scope.selectedFile);
                }

            } catch (e) {
                dialogs.error('Error', 'Unable to read license request from file.');
                return;
            }

        };


        $scope.getUserDetailStyle = function(property) {
            if (!$scope.user || !$scope.request || $scope.user[property] == $scope.request[property])
                return { 'color': 'white' };
            else
                return { 'color': '#D7DF00' };

        }

        $scope.overtakeProperty = function(property) {
            if (property == 'gdprConsentStatus') {
                $scope.user.gdprConsent.status = $scope.request[property];
            } else if (property == 'orderNumber') {
                var deliveryNote = $scope.user['deliveryNote'];
                var reqestNumber = $scope.request[property];
                var isExists = false;
                var deliveryNote = deliveryNote.split(",");
                for (var i = 0; i < deliveryNote.length; i++) {
                    if (deliveryNote[i].trim().toUpperCase() === reqestNumber.toUpperCase()) {
                        isExists = true;
                        break;
                    }
                }
                if (!isExists) {
                    $scope.user['deliveryNote'] = deliveryNote + ", " + reqestNumber;
                }
            } else {
                $scope.user[property] = $scope.request[property];
            }
        }

        /**
         * Verification
         * 
         */
        $scope.stepVerifications = [verifyStep1, verifyStep2, verifyStep3, verifyStep4];
        $scope.curentVerification = null;
        $scope.hasErrors = function() {
            if ($scope.curentVerification == null)
                return false;

            return !$scope.curentVerification();
        }

        $scope.setStep = function(step) {
            $scope.step = step;
            $scope.$apply(function() {
                $scope.curentVerification = $scope.stepVerifications[step - 1];
            });
        }

        function verifyStep1() {
            if ($scope.request == null || !$scope.request.email || $scope.request.email.length == 0)
                return false;

            return true;
        }

        function verifyStep2() {
            return $scope.selectedUserGroup;
        }

        function verifyStep3() {
            return $scope.configuredProfileSettings.length > 0;
        }

        function verifyStep4() {
            return $scope.configuredProfileSettings.length > 0;
        }


    }
]);