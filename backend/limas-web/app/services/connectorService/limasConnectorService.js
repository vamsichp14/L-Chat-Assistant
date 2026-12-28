angular.module('limasApp').
factory('LimasConncetorService', ['$log', '$rootScope', '$resource', 'LimasVMService', function($log, $rootScope, $resource, LimasVMService){
	var limasConnectorResource = $resource($rootScope.CONFIG.BACKEND_URL + 'connector/rolemgmt/', {}, {update: {method: 'PUT'}});

	return {
		updateUserProfileRoleMapping: function (updatableUserConfigs, successCallBack, errorCallback) {
			LimasVMService.updateObject(updatableUserConfigs, updatableUserConfigs, '', limasConnectorResource, function(result) {
				if(successCallBack)
					successCallBack(result);
			}, errorCallback)
		},
		
		getConnectorSyncEnableStatus: function (successCallBack, errorCallback) {
			LimasVMService.getObject("Conector sync flag", $rootScope.CONFIG.BACKEND_URL + 'connector/status/', function(result){
				if(successCallBack)
					successCallBack(result);
			}, errorCallback)
		}
	};
}]);