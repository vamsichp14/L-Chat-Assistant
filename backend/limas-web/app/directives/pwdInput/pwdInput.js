angular
		.module('limasApp')
		.directive(
				"pwdInput",
				function() {

					return {
						templateUrl : "directives/pwdInput/pwdInputTemplate.html",
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							password : "=password",
							pwError : "=pwError",
							pwEdited : "=pwEdited",
							form :  "=form"
						},
						controller : ['$scope', '$rootScope',  function($scope, $rootScope) {
							$scope.pwdCriteria = $rootScope.CONFIG.PASSWORD_REGEX;
							$scope.pwMatchError = false;
							$scope.pwCriteriaError = false;
							$scope.pwRepeat = $scope.password;
							$scope.readableCriteria = $rootScope.CONFIG.HUMAN_READABLE_PASSWORD_REGEX;
							
							$scope.$watch('password', function() {
								
								  if(!$scope.form || !$scope.form["inputeditPassword"])
									return;

									// password is initialized:
									if (!$scope.pwEdited && $scope.password != '') {
									  $scope.pwRepeat = $scope.password; 
								  }

									// password is edited:
								  if (!$scope.pwEdited && $scope.password != '' && $scope.password != 'default') {
									  $scope.pwEdited = true;
								  }

									// validation:
								  if(!$scope.password  || $scope.password != 'default' && !$scope.password.match($rootScope.CONFIG.PASSWORD_REGEX)){
								      $scope.pwCriteriaError = true;
								      $scope.form["inputeditPassword"].$invalid = true;
									}
								  else {
								  	  $scope.pwCriteriaError = false;
								      $scope.form["inputeditPassword"].$invalid = false;
									}
								   
								  if ($scope.password !== $scope.pwRepeat) {
								      $scope.pwMatchError = true;
								      $scope.form["inputeditPassword"].$invalid = true;
								      $scope.form["inputeditPasswordRepeat"].$invalid = true;
								   }
								   else {
								      $scope.pwMatchError = false;
								      $scope.form["inputeditPassword"].$invalid = false;
								      $scope.form["inputeditPasswordRepeat"].$invalid = false;
								    }
								  	
								  	$scope.pwError = $scope.pwMatchError || $scope.pwCriteriaError;
								  	
								  });
							$scope.$watch('pwRepeat', function() {
								  if(!$scope.form || !$scope.form["inputeditPassword"])
									return;
								
								  if (!$scope.pwEdited && $scope.password == '') {
									  return;
								  }
								    if ($scope.password !== $scope.pwRepeat) {
								      $scope.pwMatchError = true;
								      $scope.form["inputeditPassword"].$invalid = true;
								      $scope.form["inputeditPasswordRepeat"].$invalid = true;
								    }
								    else {
								      $scope.pwMatchError = false;
								      $scope.form["inputeditPassword"].$invalid = false;
								      $scope.form["inputeditPasswordRepeat"].$invalid = false;
								    }
								    
								    $scope.pwError = $scope.pwMatchError || $scope.pwCriteriaError;
								    
								  });
							
						}]
					};

				});