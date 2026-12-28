angular.module('userLicenses').
controller('updateConnectorUserDetailsCtrl', ['$scope', '$rootScope', '$log', 'dialogs', 'UserService', 'LimasConncetorService',
	function ($scope, $rootScope, $log, dialogs, UserService, LimasConncetorService) {
	$scope.user = '';
	$scope.setUserId = function() {
		var userId = $scope.userSelection.id;
		UserService.getUserByID(userId, function(user) {
			prepareUserUpdateObject(user);
		}, 
		function(errorMessage) {
			dialogs.error('Failed to get user from server',  getServerErrorMessage(errorMessage));
		});
	};

	$scope.setSelectedRole = function(updatableProfile, role) {
		$scope.user.profiles.forEach(function(profile, key) {
			if(profile.profileName == updatableProfile.profileName){
				profile.profileRole = role;
				profile.changes=true;
			}
		});
	}

	$scope.applySettings = function() {
		// save updated user object to connect and on return success update the same to LIMAS server
			updatableUser = {email: $scope.user.email, profileRoleMappingDtos: $scope.user.profiles};
		console.log(updatableUser);
		 if(updatableUser.profileRoleMappingDtos.length > 0){
			$('#updateConnectorUserDetailsCtrl').modal("toggle");
			LimasConncetorService.updateUserProfileRoleMapping(updatableUser, function(result) {
				console.log(result);
				$scope.profileRoleModified=false;
				$scope.users.forEach(function(oldUser, key){
					if(oldUser.email == result.email){
						oldUser.licenses = result.licenses;
					}
				});
			}, function(errorCode) {
				dialogs.error('Failed to update user profile roles.' + getServerErrorMessage(errorCode));
			});
		 }else{
			//dialogs.error('Overwrite is not selected');
		 }
	}

	function prepareUserUpdateObject(user) {
		userProfiles = [];
		user.licenses.forEach(function(license, key) {
			profileRoles = [];
			license.productProfile.profileRoles.forEach(function(profileRole, key) {
				profileRoles.push(profileRole.name);
			});
			var isExists = false;
			if(userProfiles.length != 0){
				userProfiles.forEach(function(existingProfile, key) {
					if(existingProfile.profileName == license.productProfile.name) {
						isExists = true;
					}
				});
			} 
			if(!isExists) {
				profile = {
						profileName:license.productProfile.name, 
						profileRole:license.profileRole.name,
						profileRoles:profileRoles,
						isOverwrite:true
				};
				userProfiles.push(profile);
			}
		});
		$scope.user = {name:user.firstName+ " " + user.lastName, email:user.email, profiles: userProfiles};
	}
}]);