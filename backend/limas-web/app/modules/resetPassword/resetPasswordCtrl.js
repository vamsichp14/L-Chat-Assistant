
angular.module('resetPassword').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/resetPassword', {
	    templateUrl: 'modules/resetPassword/resetPassword.html',
	    controller: 'resetPasswordCtrl'
	  });
	}]).controller('resetPasswordCtrl', ['$scope', '$location', 'ResetPasswordService',
		function ($scope, $location, ResetPasswordService) {
		
		$scope.newPassword='';
		$scope.confirmPassword='';
		$scope.isRequestSucessful=false;
		$scope.isRequestError=false;
		$scope.isError = false;
		$scope.encodedEmail= $location.search()!=undefined ? $location.search().email : '';
		$scope.passwordResetDto = new PasswordResetDto('', '');
		$scope.passwordResetDto.email = $scope.encodedEmail!=undefined ? atob($scope.encodedEmail): '';
		$scope.isError = ( $location.search()!=undefined && $location.search().isError =="true") ? true : false ;
		
		$scope.submitPassword = function(password){
			$scope.passwordResetDto.password = encodePassword(password);
			ResetPasswordService.submitPassword($scope.passwordResetDto, function(isRequestSucessful) {
				$scope.isRequestSucessful=isRequestSucessful;
			}, function(errorMessage){
				$scope.isRequestError=true;
				$scope.isRequestSucessful=false;
			});
		}
		
		function encodePassword(password){
			return btoa(password);
		}
		
		$scope.isShowResetPsswordBody = function isShowResetPsswordBody(){
			return !($scope.isRequestSucessful || $scope.isRequestError || $scope.isError);
		}
}]);
