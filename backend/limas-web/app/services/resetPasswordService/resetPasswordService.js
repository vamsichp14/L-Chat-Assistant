angular.module('limasApp').
  
factory('ResetPasswordService', ['$rootScope', '$cookies', '$http', '$resource', '$log', '$timeout', '$interval', '$location', 'dialogs', 'Idle', 'SystemUserService', 'LimasVMService', 'UserGroupService', 'GlobalSettingsService',
    function($rootScope, $cookies, $http, $resource, $log, $timeout, $interval, $location, dialogs, Idle, SystemUserService, LimasVMService, UserGroupService, GlobalSettingsService) {
	
	var resetPasswordResource = $resource($rootScope.CONFIG.BACKEND_URL + 'password/update', {}, {save: {method: 'POST'}});
	
	return {
	
	submitPassword : function submitResetPassword(resetPasswordDto,successCallback, failureCallback){
		// set credentials for 'hidden default admin'
		$http.defaults.headers.common.Authorization = 'Basic c2VkZmd3ZWZwb2kzbGRvd2U6ZTZiODM5ZGMxMTZmYTQzYjk0OWQwODMwNWYxMjMyOGIzYjg3MWQzZmY5YzIzYjIyZmRmYzFjYTkyNTNjNDczNQ==';
		LimasVMService.addObject(resetPasswordDto,"update password ",resetPasswordResource, '',successCallback,failureCallback,false)
		
	}
	
	};
}]);