/**
 * 
 */
angular.module('userLicenses').

config(['$routeProvider', function($routeProvider) {
    $routeProvider.when('/userLicenses/:expiringDateParam?:maintenanceDateParam?:includeSubgroupUsers?', {
        templateUrl: 'modules/userLicenses/userLicenses.html',
        controller: 'userLicensesCtrl'
    });
}])

.controller('userLicensesCtrl', ['$controller', '$http', '$window', '$locale', '$log', '$rootScope', '$scope', '$routeParams', 'dialogs', 'GlobalSettingsService', 'ProfileService', 'UserService', 'UserGroupService', 'LicensingBackendService', 'ApplicationSettingsService', 'LimasConncetorService',
    function($controller, $http, $window, $locale, $log, $rootScope, $scope, $routeParams, dialogs, GlobalSettingsService, ProfileService, UserService, UserGroupService, LicensingBackendService, ApplicationSettingsService, LimasConncetorService) {

        // instantiate base controller
        $controller('licensesBaseCtrl', {
            $log: $log,
            $window: $window,
            $scope: $scope,
            $routeParams: $routeParams,
            dialogs: dialogs,
            GlobalSettingsService: GlobalSettingsService,
            ProfileService: ProfileService,
            UserGroupService: UserGroupService
        });

        $scope.service = UserService;
        $scope.selectionService = new SelectionService(UserService.selectedLicenses);
        $scope.getAllLicenses = function(successCallback) {
            GlobalSettingsService.getSettings().userGroupWidth = "100%"
            getUserPage(0, -1, function(result) {
                successCallback(result.content.map(function(user) { return user.licenses }).flatten())
            });

        }

        $scope.selectedLicenses = UserService.selectedLicenses;
        $scope.selectedLicenses.clear();
        $scope.users = [];

        $scope.orderPredicate = function(user) {
            return user.firstName + user.firstName.lastName + user.id;
        }


        // check mail server settings:
        $scope.mailServerSettingsOk = false;
        ApplicationSettingsService.mailServerSettingsOK(function(result) {
            $scope.mailServerSettingsOk = result;
        });

        $scope.isConnectorSyncEnabled = false;
        LimasConncetorService.getConnectorSyncEnableStatus(function(result) {
            $scope.isConnectorSyncEnabled = result.status;
        }, function(errorCode) {
            dialogs.error('Failed to get connector sync flag from server.' + getServerErrorMessage(errorCode));
        });

        /**
         * Get users
         */
        $scope.updateEntities = function() {

            getUserPage($scope.currentPage - 1, $scope.globalSettings.numberOfItemsPerPage, function(result) {
                $scope.users = result.content;
                $scope.numberOfUsers = result.totalElements;

                $scope.userSelections = [];
                $scope.users.forEach(function(user) {
                    $scope.userSelections.push({ id: user.id, name: user.email })
                });
                // set filter information for licenses:
                // set a 'virtual' isFiltered flag in each license
                $scope.users.map(function(u) { return u.licenses }).flatten().forEach(function(license) {
                    license.isFiltered = !checkLicenseFilter(license, $scope.profilesFilter, $scope.selectedHardwareIdsList, $scope.expirationDateFilter, $scope.maintenanceDateFilter);
                })
            });
        }

        function getUserPage(page, numItemsPerPage, successCalback, errorCallback) {
            if (!$scope.globalSettings.activeUserGroup)
                return;

            // check filter settings
            var filter;
            if ($scope.filterApplied == true) {
                if ($scope.userStateFilter.id != 0 ||
                    $scope.firstNameFilter != "" || $scope.secondNameFilter != "" ||
                    $scope.eMailFilter != "" || $scope.companyFilter != "" ||
                    $scope.contactPersonFilter != "" || $scope.localFilter != "" ||
                    $scope.deliveryNoteFilter != "" ||
                    $scope.expirationDateFilter != null || $scope.maintenanceDateFilter != null ||
                    $scope.profilesFilter.length > 0 || $scope.selectedHardwareIdsList.length != null) {

                    var exDate = ""
                    if ($scope.expirationDateFilter != null)
                        exDate = $scope.expirationDateFilter.toString('MMMM d, yyyy')

                    var mDate = ''
                    if ($scope.maintenanceDateFilter != null)
                        mDate = $scope.maintenanceDateFilter.toString('MMMM d, yyyy')

                    filter = new UserFilter(
                        $scope.userStateFilter.id,
                        $scope.firstNameFilter,
                        $scope.secondNameFilter,
                        $scope.eMailFilter,
                        $scope.companyFilter,
                        $scope.contactPersonFilter,
                        $scope.localFilter,
                        $scope.deliveryNoteFilter,
                        exDate,
                        mDate,
                        $scope.profilesFilter.map(function(p) { return p.id }),
                        $scope.selectedHardwareIdsList.map(function(h) { return h.id }))
                }
            }

            // get user page
            if (!$scope.globalSettings.includeSubgroupUsers) {
                UserService.getUsersInUserGroup($scope.globalSettings.activeUserGroup, filter, page, numItemsPerPage,
                    successCalback, errorCallback);
            } else {
                UserService.getUsersInUserGroupTree($scope.globalSettings.activeUserGroup, filter, page, numItemsPerPage,
                    successCalback, errorCallback);
            }
        }


        /**
         * FILTERS
         */
        // hardware dropdown set up
        $scope.userHardwareIdText = { buttonDefaultText: "Hardware ID's" };
        $scope.selectedHardwareIdsList = [];
        $scope.userHardwareIds = [];
        $scope.userHardwareIdSettings = {
            displayProp: 'name',
            idProp: 'name',
            enableSearch: true,
            smartButtonMaxItems: 1,
            smartButtonTextConverter: function(itemText, originalItem) {
                return itemText;
            },
            buttonClasses: 'btn btn-info',
            scrollable: true,
            scrollableHeight: '200px'
        };



        /**
         * FILTERS
         */
        // hardware dropdown set up
        $scope.userHardwareIdText = { buttonDefaultText: "Hardware ID's" };
        $scope.selectedHardwareIdsList = [];
        $scope.userHardwareIds = [];
        $scope.userHardwareIdSettings = {
            displayProp: 'name',
            idProp: 'name',
            enableSearch: true,
            smartButtonMaxItems: 1,
            smartButtonTextConverter: function(itemText, originalItem) {
                return itemText;
            },
            buttonClasses: 'btn btn-info',
            scrollable: true,
            scrollableHeight: '200px'
        };


        // function used to fill the hardwareId dropdown menu.
        $scope.$watch('searchUserHardwareIdFilter', function(event) {
            if ($scope.searchUserHardwareIdFilter !== undefined) {
                fillUserHardwareIds();
            }
        });


        function fillUserHardwareIds() {
            var userHardwareIdarray = [];
            $scope.userHardwareIds = [];
            var searchHardwareIdString = $scope.searchUserHardwareIdFilter;

            if (searchHardwareIdString.length >= 3) {

                UserService.getSearchHardwareIdsList(searchHardwareIdString, function(retrievedhardwareIds) {
                    retrievedhardwareIds.forEach(function(child) {
                        userHardwareIdarray.push({ "name": child.hardwareIdString })
                    });

                    $scope.userHardwareIds = userHardwareIdarray;
                });

            }

        }

        /**
         * user selection option for profile role update in connector
         */
        $scope.userSelection = { id: 0, name: '' };
        $scope.clearUserSelection = function() {
            $scope.userSelection = { id: 0, name: '' };
        }

        $scope.userStateFilters = [{ id: 0, name: 'All users' }, { id: 1, name: 'Enabled users' }, { id: 2, name: 'Disabled users' }];

        $scope.firstNameFilter = '';
        $scope.secondNameFilter = '';
        $scope.eMailFilter = '';
        $scope.companyFilter = '';
        $scope.contactPersonFilter = '';
        $scope.localFilter = '';
        $scope.deliveryNoteFilter = '';
        $scope.userStateFilter = { id: 0, name: 'All users' };


        // reset filter settings:
        $scope.clearFilter = function() {

            // user filter
            $scope.selectedHardwareIdsList = [];
            $scope.userHardwareIds = [];
            $scope.searchUserHardwareIdFilter = '';
            $scope.firstNameFilter = '';
            $scope.secondNameFilter = '';
            $scope.eMailFilter = '';
            $scope.companyFilter = '';
            $scope.contactPersonFilter = '';
            $scope.localFilter = '';
            $scope.deliveryNoteFilter = '';
            $scope.userStateFilter = { id: 0, name: 'All users' };

            $scope.clearLicenseFilter();

        }

        $scope.getNumOfNonFilteredLicenses = function(user) {
            return user.licenses.filter(function(license) { return !isLicenseFiltered(license); }).length;
        }


        /**
         * Checks if a user has at least one license which can be shown
         * according to the current filter settings
         */
        $scope.hasLicense = function(user, profile, hardwareID) {

            var license = UserService.findLicense(user, profile.id, hardwareID.hardwareId);
            if (license == null)
                return false;

            return !isLicenseFiltered(license);

        }

        /**
         * Checks if a license can be shown according to the current filter
         * settings
         */
        function isLicenseFiltered(license) {

            return license.isFiltered;
        }

        /**
         * END FILTERS
         */

        /**
         * Accessors
         */

        $scope.getLicense = function(user, profile, hardwareId) {
            return UserService.findLicense(user, profile.id, hardwareId.hardwareId);
        }

        $scope.getAssignedProfiles = function(user) {
            return UserService.getAssignedProfiles(user);
        }

        $scope.getUserGroup = function(user) {
                return UserGroupService.getPath(user.group).map(function(group) { return group.name });
            }
            /**
             * END Accessors
             */

        /**
         * Observe user editing to update the list of users
         */
        $rootScope.$on('users:edit', function(event, args) {
            if (typeof $scope.globalSettings === 'undefined')
                return;

            $scope.updateEntities();
        });



        /**
         * USER EDITING
         */
        $scope.deleteUser = function(user) {

            var dlg = dialogs.confirm("Delete user", "Confirm to delete user '" + user.firstName + " " + user.lastName + "'")
            dlg.result.then(function(btn) {
                UserService.deleteUser(user,
                    function() { $scope.updateEntities() },
                    function(errorMessage) { dialogs.error("Failed to delete user", getServerErrorMessage(errorMessage)) });

            });

        }


        /**
         * Activate/deactivate the user
         */
        $scope.toggleUserActiveState = function(user) { UserService.updateActiveState(user, !user.enabled); }

        /**
         * If at least one license of the user is not selected, select all. If
         * all licenses are selected, deselect all
         */
        $scope.toggleSelectUser = function(user) {
            toggleLicenseSelection(user, function(license) { return true });

        }

        /**
         * If at least one license of the user's profile is not selected, select
         * all. If all licenses are selected, deselect all
         */
        $scope.toggleSelectProfiles = function(user, profile) {
            toggleLicenseSelection(user, function(license) {
                return license.productProfile.id == profile.id
            });
        }

        /**
         * If at least one license of the user's hardware ID is not selected,
         * select all. If all licenses are selected, deselect all
         */
        $scope.toggleSelectHardwareID = function(user, hardwareId) {
            toggleLicenseSelection(user, function(license) { return license.hardwareId.hardwareId == hardwareId.hardwareId });
        }

        /**
         * Higher oder function for license selections based on a filter
         * criteria
         * 
         * @param user
         * @param filter
         */
        function toggleLicenseSelection(user, filter) {
            var hasUnselectedLicenses = user.licenses.filter(filter).
            some(function(license) { return !$scope.selectedLicenses.has(license.id); });

            user.licenses.filter(function(license) { return !license.isFiltered }).filter(filter).forEach(function(license) {

                if (!hasUnselectedLicenses)
                    $scope.selectedLicenses.delete(license.id);
                else
                    $scope.selectedLicenses.set(license.id, license);
            });
        }


        /**
         * toggle license matrix
         */
        $scope.matrixUrl = "modules/userLicenses/licenseMatrix.html";
        $scope.profilesOnTop = true;
        $scope.toggleMatrix = function() {
            $scope.profilesOnTop = !$scope.profilesOnTop;
            if ($scope.profilesOnTop)
                $scope.matrixUrl = "modules/userLicenses/licenseMatrix.html";
            else
                $scope.matrixUrl = "modules/userLicenses/licenseMatrix_hwid.html";
        }





        /**
         * Returns license style classes according to its state
         */
        $scope.getLicenseClass = function(license) {
            if (!license)
                return '';

            if ($scope.selectedLicenses.has(license.id))
                return 'license license_selected';
            else {

                if (UserService.isLicenseExpired(license))
                    return 'license license_expired';
                else
                    return 'license license_unselected';

            }
        }


        /**
         * New licenses button
         */
        $scope.canAddLicenses = function(user) {

            var result = false;
            var numberOfProfilesWithAtLeastOneRole = ProfileService.getProfiles().filter(function(profile) { return profile.profileRoles.length > 0 }).length;

            user.hardwareIds.forEach(function(hardwareId) {
                if (UserService.getAssignedProfilesForHwIds(user, [hardwareId.hardwareId]).length < numberOfProfilesWithAtLeastOneRole)
                    result = true;
            })

            return result;
        }


        /**
         * Send mail button
         */
        $scope.sendMailForSelectedLicenses = function() {

            UserService.sendMailForSelectedLicenses();
        }

        $scope.downloadNewLicense = function(user) {
            $log.info("inside download new license scope ")
            UserService.downloadNewLicense(user, function(errorCode) {
                dialogs.error("Failed to download license", 'Detailed message: ' + JSON.stringify(errorCode))
            });
        }
        $scope.downloadLicense = function(user) {
            $log.info("inside download license scope ")
            UserService.downloadLicense(user, function(errorCode) {
                dialogs.error("Failed to download license", 'Detailed message: ' + JSON.stringify(errorCode))
            });
        }

        $scope.emailLicense = function(user) {
            UserService.emailLicense(user, function(result) {
                    dialogs.notify('Successfully sent mail', 'License was sent successfully to ' + user.email);
                },
                function(errorCode) {
                    dialogs.error("Failed to send license per mail", 'Detailed message: ' + JSON.stringify(errorCode))
                });
        }



        /**
         * User Licenses show/hide
         */

        $scope.setShowLicenses = function(state) {

            if (state == false)
                UserService.showedLicenses.clear()
            else
                $scope.users.forEach(function(user) { UserService.showedLicenses.add(user.id) })
        }

        $scope.showLicenses = function(userId) {
            return UserService.showedLicenses.has(userId);
        }

        $scope.toggleShowLicenses = function(userId) {
            if (UserService.showedLicenses.has(userId))
                UserService.showedLicenses.delete(userId)
            else
                UserService.showedLicenses.add(userId)
        }


        $scope.selectedUserList = [];
        $scope.selectUser = function(user, e) {
            if (GlobalSettingsService.getSettings().userGroupWidth != 'max-content') {
                GlobalSettingsService.getSettings().userGroupWidth = "max-content";
                console.log('set width');
            }
            $('#collapseUsers').collapse('show')
            $('#collapsePresentation').collapse('hide');
            $('#collapseLicenses').collapse('hide');
            if (e.target.checked) {
                $scope.selectedUserList.push(user);
            } else {
                $scope.selectedUserList.forEach(function(item, i) {
                    if (item.id == user.id) {
                        console.log(user.id, i);
                        $scope.selectedUserList.splice(i, 1);
                        if (!$scope.selectedUserList.length) {
                            console.log($scope.userGroups);
                            $scope.userGroups = '';
                        }
                    }
                })
            }
            console.log($scope.selectedUserList);
        }

        // Multiple users userGroup update 
        $scope.userGroups = null;
        $scope.bulkUpdate = function() {
            var reqData = {
                users: $scope.selectedUserList,
                group: $scope.userGroups
            }
            UserService.updategroup(reqData, null, function(errorMessage) { console.log(errorMessage); });
        }

        // set user group dropdwon width 
        $scope.setUserGroupDropdownWidth = function() {
                GlobalSettingsService.getSettings().userGroupWidth = '100%';
            }
            /**
             * Pagination
             */
        $scope.currentPage = 1
        $scope.maxSize = 5

        $scope.pageChanged = function() {

            $log.log('Page changed to: ' + $scope.currentPage);
            $scope.updateEntities();
        };


        $scope.$watch('globalSettings.numberOfItemsPerPage', function() {
            $scope.updateEntities();
        })


    }
])