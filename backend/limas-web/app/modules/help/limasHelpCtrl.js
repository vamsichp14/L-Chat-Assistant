/**
 * 
 */
angular.module('limasApp').


	controller('limasHelpCtrl', ['$scope', '$rootScope', '$location', '$log',
	    function ($scope, $rootScope, $location, $log) {

	
		/**
		 * Returns the help file based on the current location:
		 */
		 $scope.getContextSensitiveHelpFile = function () { 
			 var path = $location.path();
		     return 'modules/help/' + path.substring(1) + '.html';
		    };

		
	}]);