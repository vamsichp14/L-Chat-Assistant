/**
 * 
 */
angular.module('userLicenses').


	controller('editUserCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'UserGroupService', 'ProfileService', 'GlobalSettingsService','sharedIDService', 'UserService',
	    function ($scope, $rootScope, $location, $log, dialogs, UserGroupService, ProfileService, GlobalSettingsService,sharedIDService, UserService) {

		$scope.userGroup = null;
		$scope.usergroupfilter = null;
		$scope.oldUserGroup = null;
		$scope.user = null;
		$scope.oldUser = null;
		$scope.userID = '';
		$scope.header = ''
		$scope.hardwareID = null

		$scope.languages = ['en', 'de'];

		$scope.gdprConsentStatuses = ['PENDING', 'ACCEPTED', 'EXEMPTED'];
		$scope.gdprComments = '';
		
		$scope.setUserID = function(userID) {
			
			if (userID) {
				 $scope.header = 'Edit user'
				 $scope.userID = userID;
				 $scope.hardwareID = null;
				 var uuidOfGroup = sharedIDService.getUUIDOfGroup(userID);
				 UserService.getUserByID(uuidOfGroup, function(user) {
					 
					 $scope.oldUser = user;
					 $scope.user = jQuery.extend(false, {}, $scope.oldUser);
					 					 
					 $scope.oldUserGroup = user.group;
					 $scope.userGroup = jQuery.extend(false, {}, $scope.oldUserGroup);

				 },
				 function(errorMessage) {
					 dialogs.error('Failed to request user from server', getServerErrorMessage(errorMessage))
				 });
				 
			}
			else {
				$scope.header = 'Create new user'
			    $scope.userID = null;
			    $scope.oldUser = null;
			    $scope.user = UserService.createUser();
			    $scope.oldUserGroup = null;
			    $scope.userGroup =  UserGroupService.getUserGroupForId( GlobalSettingsService.getSettings().activeUserGroup );

			}
			
		};

		function updateLicenseUserDetails(user, userGroup) {
			if (user.licenses && Array.isArray(user.licenses)) {
				user.licenses.forEach(function(license) {
					if (license.user) {
						license.user.lastName = user.lastName;
						license.user.company = user.company;
						license.user.contact = user.contact;
						license.user.deliveryNote = user.deliveryNote;
						license.user.email = user.email;
						license.user.firstName = user.firstName;
						license.user.lastName = user.lastName;
						license.user.local = user.local;
		
						// Update group details
						license.user.group.id = userGroup.id;
						license.user.group.name = userGroup.name;
						license.user.group.comment = userGroup.comment;
						license.user.group.numberOfUsers = userGroup.numberOfUsers;
						license.user.group.parent = userGroup.parent;
						license.user.group.children = userGroup.children;
						license.user.group.enabled = userGroup.enabled;
						license.user.group.floatingLicenseConfigs = userGroup.floatingLicenseConfigs;
		
						// Update hardware and GDPR
						license.user.hardwareIds = user.hardwareIds;
						license.user.gdprConsentStatuses = user.gdprConsentStatuses;
					}
				});
			}
		}
		
		$scope.applySettings = function() {
			
			if ($scope.userID != null) {
				updateLicenseUserDetails($scope.user, $scope.userGroup);
				UserService.updateUser($scope.userGroup, $scope.oldUser, $scope.user, null,
						 function(errorMessage) { dialogs.error('Failed to update user settings', getServerErrorMessage(errorMessage))});
			}
			else {
				
				UserService.addUser($scope.userGroup, $scope.user, function(result){
					var dataUserArray = [result]
					$scope.users.add(result);
                    sharedIDService.setSharedGroupData(dataUserArray);
				},
					function(errorMessage) { dialogs.error('Failed to create user', getServerErrorMessage(errorMessage))});
				        
				}
			
		}
		
		$scope.deleteHardwareId = function(hardwareId) {
			$scope.user.hardwareIds.remove(hardwareId);
		}
		
		$scope.addHardwareId = function() {
			$scope.user.hardwareIds.push(new HardwareID(undefined, $scope.hardwareID))
		}
		

	}]);