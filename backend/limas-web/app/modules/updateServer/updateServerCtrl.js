angular.module('limasApp').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/updateServer', {
	    templateUrl: 'modules/updateServer/updateServer.html',
	    controller: 'updateServerCtrl'
	  });
	}]).

	controller('updateServerCtrl', ['$rootScope', '$scope', '$resource', '$log', 'dialogs',
	    function ($rootScope, $scope,$resource, $log, dialogs) {
		
	$scope.downloadUrl = null;
	
	$scope.getUpdates = function() {
	
		$resource($rootScope.CONFIG.BACKEND_URL + 'update-management').save({
    		email : "swathi.prasad@test.com",
    		featureId : $scope.featureId,
    		featureVersion : $scope.featureVersion,
    		hardwareId : "1234567",
    	}, function(result) {
 			$log.info('Software updates: successfully retrieved the updates!' + JSON.stringify(result));
 			$scope.downloadUrl = result.data;
 			$scope.downloadUrl = $scope.downloadUrl.replace(/"/g, "");
 		},
		function(errorMessage) {
 			$log.error('Software updates: failed to retrieve updates from remote server!' + JSON.stringify(errorMessage));
 			dialogs.error('Failed to retrieve updates from remote server!', JSON.stringify(errorMessage));
		});
		
	}
	

}])