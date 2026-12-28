angular.module('limasApp').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/migration', {
	    templateUrl: 'modules/dbMigration/dbMigration.html',
	    controller: 'profilesCtrl'
	  });
	}]).

	controller('dbMigrationCtrl', ['$rootScope', '$scope', '$resource', '$log', 'dialogs',
	    function ($rootScope, $scope,$resource, $log, dialogs) {
		
	$scope.databaseSettings = new Database(0);
	$scope.databases = Databases;
	
	$scope.applyDbSettings = function() {
	
		// url: http://127.0.0.1:50110/limas/migrate?host=localhost&port=3306&type=0&dbname=brp&username=root&password=root
		
		$resource($rootScope.CONFIG.LICENSING_BACKEND_URL + 'migrate', {
    		host : $scope.databaseSettings.hostname,
    		port : $scope.databaseSettings.port,
    		type : $scope.databaseSettings.type,
    		dbname : $scope.databaseSettings.dbName,
    		username : $scope.databaseSettings.loginName ,
    		password : $scope.databaseSettings.password 
    	}).save({}, function(result) {
 			$log.info('DbMigration: successfully migrated database!' + JSON.stringify(result));
 			dialogs.notify('Successfully migrated database');
 		},
		function(errorMessage) {
 			$log.error('DbMigration: failed to send db connection to backend!' + JSON.stringify(errorMessage));
 			dialogs.error('Failed to migrate database!', JSON.stringify(errorMessage));
		});
		
	}
	

}])