angular.module('limasApp').
	controller('loginCtrl', ['$rootScope', '$scope', '$cookies', '$http', '$q', '$timeout', '$location', 'LoginService', 'dialogs',
	    function ($rootScope, $scope, $cookies, $http, $q, $timeout, $location, LoginService, dialogs) {

	  // observe url changes and assure that we always display the correct view according to the loggged in user 
	  $rootScope.$on('$locationChangeSuccess', function () {
	  	LoginService.ensureCorrectView();
	  });
		
	  $scope.credentials = new Credentials('', '');

	  $scope.getLimasState = function() {
		  LoginService.getLimasState();
	  }  
	    
      /**
       * Login using the given credentials as (email,password).
       */
      $scope.login = function(credentials) {
    	  
    	  LoginService.login(credentials, 
			function(systemUser){
				LoginService.ensureCorrectView();
			},
			function(errorMessage){
				
				if (errorMessage.status == -1)
					dialogs.error("Failed to authenticate user with user name '" + credentials.userName + "'" , 'Server does not respond.');
				else
					dialogs.error("Failed to authenticate user with user name '" + credentials.userName + "'" , errorMessage);
			});
    	  
    	 
      };
      
      
      /**
       * Invalidate the token on the server.
       */
      $scope.logout = function() {
    	  LoginService.logout();
    	  $scope.credentials.userName = '';
    	  $scope.credentials.password = '';
      };


	  $scope.isUserLogggedIn

}])