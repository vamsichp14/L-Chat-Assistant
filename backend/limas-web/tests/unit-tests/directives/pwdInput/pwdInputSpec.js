describe('pwdInput directive', function() {

	var $rootScope;
	var $compile;
	
	beforeEach(module('templates'));
	beforeEach(module('limasApp'));
	
	beforeEach(function () {
	    inject(function (_$rootScope_, _$compile_) {
	    	$rootScope = _$rootScope_;
	    	$compile   = _$compile_;
	    });
	});


	it('should show initialze with the initial pwd', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();
		  
		  var inputs = element.find("input");
		  expect(inputs.length).toBe(2);
		  expect(inputs[0].value).toBe('$MyPassword1');
		  expect(inputs[1].value).toBe('$MyPassword1');

	  });
	  

	it('should initially have no errors', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();
		  
		  var pwdCriteriaLabel = element.find("#pwCriteriaErrorDivID");
		  expect(pwdCriteriaLabel.length).not.toBe(0);
		  expect(pwdCriteriaLabel.hasClass('ng-hide')).toBe(true);

		  
		  var pwdMatchErrorLabel = element.find("#pwMatchErrorDivID");
		  expect(pwdMatchErrorLabel.length).not.toBe(0);
		  expect(pwdMatchErrorLabel.hasClass('ng-hide')).toBe(true);
		  
		  expect($scope.pwError).toBe(false);
	  });	  
	  
	it('should reflect any modifications in the scope variables', function () {
		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();

		  // modify pwd
		  var pwdInput = element.find("#inputeditPassword");
		  pwdInput.val('$MyPassword2');
		  pwdInput.trigger('input');

		  expect($scope.password).toBe('$MyPassword2');
		  expect($scope.pwEdited).toBe(true);
	  });
	  
	  
	  it('should show a pwd do not match error', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();

		  // modify pwd
		  var pwdInput = element.find("#inputeditPassword");
		  pwdInput.val('$MyPassword2');
		  pwdInput.trigger('input');
		  
		  // check labels
		  var pwdCriteriaLabel = element.find("#pwCriteriaErrorDivID");
		  expect(pwdCriteriaLabel.length).not.toBe(0);
		  expect(pwdCriteriaLabel.hasClass('ng-hide')).toBe(true);
		  
		  var pwdMatchErrorLabel = element.find("#pwMatchErrorDivID");
		  expect(pwdMatchErrorLabel.length).not.toBe(0);
		  expect(pwdMatchErrorLabel.hasClass('ng-hide')).toBe(false);

		  expect($scope.pwError).toBe(true);

	  });	  


	  it('should remove a pwd do not match error', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();

		  // modify repeat pwd
		  var pwdRepeatInput = element.find("#inputeditPasswordRepeat");
		  pwdRepeatInput.val('$MyPassword2');
		  pwdRepeatInput.trigger('input');

		  var pwdMatchErrorLabel = element.find("#pwMatchErrorDivID");
		  expect(pwdMatchErrorLabel.length).not.toBe(0);
		  expect(pwdMatchErrorLabel.hasClass('ng-hide')).toBe(false);

		  // modify pwd repeat
		  pwdRepeatInput.val('$MyPassword1');
		  pwdRepeatInput.trigger('input');

		  expect(pwdMatchErrorLabel.hasClass('ng-hide')).toBe(true);
		  expect($scope.pwError).toBe(false);
	  });	  
	  
	  
	  it('should show a pwd criteria not fullfilled error', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();

		  // modify pwd
		  var pwdInput = element.find("#inputeditPassword");
		  pwdInput.val('simple');
		  pwdInput.trigger('input');

		  expect($scope.password).toBe('simple');
		  
		  var pwdCriteriaLabel = element.find("#pwCriteriaErrorDivID");
		  expect(pwdCriteriaLabel.length).not.toBe(0);
		  expect(pwdCriteriaLabel.hasClass('ng-hide')).toBe(false);
		  
		  expect($scope.pwError).toBe(true);

		  
	  });	  
	  
	  it('should remove a pwd criteria not fullfilled error', function () {

		  var $scope = $rootScope.$new();
		  $scope.password = '$MyPassword1';
		  $scope.pwError = false;
		  $scope.pwEdited = false;
		  
		  var element = $compile('<form name="myform"><pwd-input password="password" pw-error="pwError" pw-edited="pwEdited" form="myform"></pwd-input></form>')($scope);
		  $rootScope.$digest();

		  // modify pwd
		  var pwdInput = element.find("#inputeditPassword");
		  pwdInput.val('simple');
		  pwdInput.trigger('input');

		  expect($scope.password).toBe('simple');
		  
		  var pwdCriteriaLabel = element.find("#pwCriteriaErrorDivID");
		  expect(pwdCriteriaLabel.length).not.toBe(0);
		  expect(pwdCriteriaLabel.hasClass('ng-hide')).toBe(false);

		  
		  pwdInput.val('$MyPassword1');
		  pwdInput.trigger('input');
		  
		  expect($scope.pwError).toBe(false);
		  expect(pwdCriteriaLabel.hasClass('ng-hide')).toBe(true);
		  
	  });	  	  
	  	  
 
});