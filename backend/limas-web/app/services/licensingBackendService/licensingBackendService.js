angular.module('limasApp').

factory('LicensingBackendService', ['$log', '$rootScope', '$resource', '$http', '$timeout', 'Upload', 'LimasVMService', 'ApplicationSettingsService',
    function($log, $rootScope, $resource, $http, $timeout, Upload, LimasVMService, ApplicationSettingsService) {

        function getRootFeature(feature) {
            if (feature.parent == null)
                return feature;

            return getRootFeature(feature.parent);

        }


        return {

            emailLicense: function(user, successCallback, errorCallback) {
                LimasVMService.getObject('Send user license mail', $rootScope.CONFIG.BACKEND_URL + 'license/enc/i/' + encodeURIComponent(user.email) + '/send', successCallback, errorCallback)
            },


            downloadNewLicense: function(user, successCallback, errorCallback) {
                $log.info("in downloadNew " + $rootScope.CONFIG);
                LimasVMService.getObjectForDownload('Download user license', $rootScope.CONFIG.BACKEND_URL + 'license/enc/i/' + encodeURIComponent(user.email), function(result) {
                    $log.info('after get object call!');
                    if (successCallback) {
                        successCallback(result.license);
                    }
                }, errorCallback)

            },
            downloadLicense: function(user, successCallback, errorCallback) {
                $log.info("in licenscing backend service function ");
                console.log(user);
                LimasVMService.getObjectForDownload("Download user license", $rootScope.CONFIG.LICENSING_BACKEND_URL + "getLicense?userId=" + encodeURIComponent(user.email), function(result) {
                    $log.info('after get object call!');
                    if (successCallback) {
                        successCallback(result.license);
                    }
                }, errorCallback)
            },
            deleteUpdateFile: function(feature, version, loggedInUser, successCallback, errorCallback) {
                // notify server to delete update file

                var rootFeature = getRootFeature(feature);

                var resource = undefined;
                var productId = rootFeature.stringId;
                var featureId = feature.stringId;
                var versionString = version.featureVersion;
                var backendURL = $rootScope.CONFIG.BACKEND_URL + $rootScope.CONFIG.SQUIRREL_DELETE_MANAGEMENT;
                var adapterURL = $rootScope.CONFIG.LICENSING_BACKEND_URL + $rootScope.CONFIG.FILE_UPLOAD_DELETE;

                //FIXME: need to be refactored to remove code duplication
                ApplicationSettingsService.getApplicationSettings(function(settings) {
                    if (settings != null && settings.updateConfig != null &&
                        settings.updateConfig.squirrelUpdateServer) {
                        // initialize resource
                        if (feature.parent == null) { // application update
                            resource = $resource(backendURL + 'application' + '/' + productId + '/' + null + '/' + versionString + '/' + loggedInUser);
                        } else {
                            resource = $resource(backendURL + 'data' + '/' + productId + '/' + featureId + '/' + versionString + '/' + loggedInUser);

                        }
                        // execute:
                        return resource.delete({}, function(result) {
                                var status = result.status;

                                if (successCallback)
                                    successCallback(status);

                            },
                            function(errorMessage) {
                                if (successCallback)
                                    successCallback();

                                $log.error('LicensingBackendService: failed to delete update file for version ' + versionString + ' from backend!' + JSON.stringify(errorMessage));

                                if (errorCallback)
                                    errorCallback(errorMessage);
                            });
                    } else {
                        // initialize resource
                        if (feature.parent == null) { // application update
                            resource = $resource(adapterURL, {
                                type: 'application',
                                productId: productId,
                                featureId: null,
                                version: versionString,
                                loggedInUser: loggedInUser
                            });
                        } else {
                            resource = $resource(adapterURL, {
                                type: 'data',
                                productId: productId,
                                featureId: featureId,
                                version: versionString,
                                loggedInUser: loggedInUser
                            });

                        }
                        // execute:
                        return resource.delete({}, function(result) {
                                var status = result.status;

                                if (successCallback)
                                    successCallback(status);

                            },
                            function(errorMessage) {
                                if (successCallback)
                                    successCallback();

                                $log.error('LicensingBackendService: failed to delete update file for version ' + versionString + ' from backend!' + JSON.stringify(errorMessage));

                                if (errorCallback)
                                    errorCallback(errorMessage);
                            });
                    }
                });
            },

            /**
             * Download update package from server. Should work only for data updates.
             */
            downloadUpdateFile: function(feature, version, successCallback, errorCallback) {
                var rootFeature = getRootFeature(feature);

                var productId = rootFeature.stringId;
                var featureId = feature.stringId;
                var versionString = version.featureVersion;

                var requestUrl = $rootScope.CONFIG.LICENSING_BACKEND_URL + $rootScope.CONFIG.FILE_UPLOAD_DOWNLOAD;
                requestUrl += "?productId=" + productId;
                requestUrl += "&featureId=" + featureId;
                requestUrl += "&version=" + versionString;

                var fileName = featureId + "_" + versionString + ".jar";

                // execute:
                $http({
                    url: requestUrl,
                    method: 'GET',
                    params: {},
                    headers: {
                        'Content-type': 'application/octet-stream',
                    },
                    responseType: 'arraybuffer'
                }).success(function(data, status, headers, config) {
                    var file = new Blob([data], {
                        type: 'application/octet-stream'
                    });
                    var fileURL = URL.createObjectURL(file);
                    var a = document.createElement('a');
                    a.href = fileURL;
                    a.target = '_blank';
                    a.download = fileName;
                    document.body.appendChild(a);
                    a.click();
                }).error(function(data, status, headers, config) {
                    $log.error('LicensingBackendService: failed to download update file for version ' + versionString + ' from backend!');
                });
            },

            /**
             * Upload file to server using FormData
             */
            uploadUpdateFile: function(feature, version, file, loggedInUserName, errorMsg, successCallback, errorCallback) {

                var rootFeature = getRootFeature(feature);
                var formData = { file: file, type: "application", productId: rootFeature.stringId, version: version.featureVersion }

                if (feature.parent != null) {
                    formData.featureId = feature.stringId;
                    formData.type = "data";
                }

                ApplicationSettingsService.getApplicationSettings(function(settings) {
                    if (settings != null && settings.updateConfig != null &&
                        settings.updateConfig.squirrelUpdateServer) {
                        var stringJson = JSON.stringify({
                            "email": loggedInUserName,
                            "featureId": (feature.parent != null) ? feature.stringId : rootFeature.stringId,
                            "featureVersion": version.featureVersion,
                            "hardwareId": ""
                        });
                        var uploadType = (feature.parent != null) ? "data" : "application";
                        formData = { file: file, updateJsonString: stringJson, type: uploadType };

                        file.upload = Upload.upload({
                            url: $rootScope.CONFIG.BACKEND_URL + $rootScope.CONFIG.SQUIRREL_UPDATE_MANAGEMENT,
                            data: formData
                        });
                    } else {
                        file.upload = Upload.upload({
                            url: $rootScope.CONFIG.LICENSING_BACKEND_URL + $rootScope.CONFIG.FILE_UPLOAD,
                            data: formData
                        });
                    }
                    // upload file
                    file.upload.then(
                        // success
                        function(response) {
                            console.log(response.data);
                            $log.info('LicensingBackendService: file uploaded successfully!');
                            if (successCallback)
                                successCallback(response)
                        },
                        // error
                        function(response) {

                            if (response.status > 0) {

                                if (response.status == 405)
                                    errorMsg = 'Server responded with status 405. The format of the uploaded file seems to be incorrect!';
                                else
                                    errorMsg = 'Server responded with status ' + response.status + '.\n Details: ' + JSON.stringify(response.data);
                            } else
                                errorMsg = response.data

                            $log.error('LicensingBackendService: failed to upload file! ' + response);

                            if (errorCallback)
                                errorCallback(errorMsg)

                        },
                        // update
                        function(evt) {
                            // Math.min is to fix IE which reports 200% sometimes
                            file.progress = Math.min(100, parseInt(100.0 * evt.loaded / evt.total));
                        }
                    );
                }, function(errorMessage) {
                    //application settings are null
                });
            }




        };
    }
]);