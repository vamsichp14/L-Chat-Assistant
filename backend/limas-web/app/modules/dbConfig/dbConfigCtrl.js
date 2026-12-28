angular.module('limasApp').
	controller('dbConfigCtrl', ['$rootScope', '$scope', 'dialogs', 'ApplicationSettingsService', 'LoginService',
	    function ($rootScope, $scope, dialogs, ApplicationSettingsService, LoginService) {
		
	$scope.databaseSettings = new Database();
	$scope.databases = Databases;
	
	$scope.applyDbSettings = function() {
		ApplicationSettingsService.uploadDbSettings($scope.databaseSettings, function(result){
			LoginService.getLimasState();
			
		}, function(errorMessage) {
			dialogs.error('Failed to upload database settings', getServerErrorMessage(errorMessage))
		});
	}
	
//	$scope.testDbConnection = function() {
//		// Firstly, we create the ADODB object.
//		var objConnection = new ActiveXObject("adodb.connection");
//		
//		// Then, set the options we want for the connection.
//		var strConn = "Driver={MySQL};Server=localhost;Database=limas; User=root;Password=;";
//
//		// Then we open the connection with the options specified.
//		objConnection.Open(strConn);
//		
//		// Once the connection has been opened, we use the ADODB.Recordset object to execute a query and retrieve results from SQL.
//		var rs = new ActiveXObject("ADODB.Recordset");
//		var strQuery = "SELECT * FROM users WHERE username = 'user1'";
//		rs.Open(strQuery,objConnection);
//
//		//Once the query has been executed, the results will be stored in the recordset.
//		//We are now able to view the results using the standard recordset functions.
//		rs.MoveFirst
//		while(!rs.eof) {
//			//Do your thing here
//			rs.movenext;
//		}
//		
//		
//	}


}])