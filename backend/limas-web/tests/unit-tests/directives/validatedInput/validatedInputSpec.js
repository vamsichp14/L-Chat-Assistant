describe('valiatedInput directive', function() {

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


	it('should initialze label name and initial value', function () {

		  var $scope = $rootScope.$new();
		  $scope.value = 'test';
		  
		  var element = $compile('<form name="myform"><validated-input id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var pwdCriteriaLabel = element.find("#labeleditValue");
		  expect(pwdCriteriaLabel.length).not.toBe(0);
		  expect(pwdCriteriaLabel.text).not.toBe('TestLabel');
		  
		  var input = element.find("#inputeditValue");
		  expect(input.val()).toBe('test');
		  
		  var errorLabel = element.find("#controlLabeleditValue");
		  expect(errorLabel.length).not.toBe(0);
		  expect(errorLabel.hasClass('ng-hide')).toBe(true);
		  
		  
	  });
	  

	it('should reflect changes in the scope', function () {

		  var $scope = $rootScope.$new();
		  $scope.value = 'test';
		  
		  var element = $compile('<form name="myform"><validated-input id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var input = element.find("#inputeditValue");
		  input.val('update');
		  input.trigger('input');
		  
		  expect( $scope.value).toBe('update');
		  
	  });
	
	it('should show a "mandatory field" error', function () {
		  var $scope = $rootScope.$new();
		  $scope.value = 'test';
		  
		  var element = $compile('<form name="myform"><validated-input id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var input = element.find("#inputeditValue");
		  input.val('');
		  input.trigger('input');
		  
		  var errorLabel = element.find("#controlLabeleditValue");
		  expect(errorLabel.length).not.toBe(0);
		  expect(errorLabel.hasClass('ng-hide')).toBe(false);
		  expect(errorLabel.text().indexOf('Mandatory field') >= 0).toBe(true);
	});
	
	
	it('should show a "input too short" error', function () {
		  var $scope = $rootScope.$new();
		  $scope.value = 'test';
		  
		  var element = $compile('<form name="myform"><validated-input minlength="3" id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var input = element.find("#inputeditValue");
		  input.val('te');
		  input.trigger('input');
		  
		  var errorLabel = element.find("#controlLabeleditValue");
		  expect(errorLabel.length).not.toBe(0);
		  expect(errorLabel.hasClass('ng-hide')).toBe(false);
		  expect(errorLabel.text().indexOf('Input too short') >= 0).toBe(true);
	});	

	it('should show a "input too long" error', function () {
		  var $scope = $rootScope.$new();
		  $scope.value = 'test';
		  
		  var element = $compile('<form name="myform"><validated-input maxlength="5" id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var input = element.find("#inputeditValue");
		  input.val('testinput');
		  input.trigger('input');
		  
		  var errorLabel = element.find("#controlLabeleditValue");
		  expect(errorLabel.length).not.toBe(0);
		  expect(errorLabel.hasClass('ng-hide')).toBe(false);
		  expect(errorLabel.text().indexOf('Input too long') >= 0).toBe(true);
	});	
	
	it('should show a "pattern not matched" error', function () {
		  var $scope = $rootScope.$new();
		  $scope.value = 'id_123';
		  
		  var element = $compile('<form name="myform"><validated-input pattern="/^id_[0-9]+$/" id="editValue" type="text" form="myform" model-element="value" label="TestLabel"/></form>')($scope);
		  $rootScope.$digest();
		  
		  var input = element.find("#inputeditValue");
		  input.val('abc');
		  input.trigger('input');
		  
		  var errorLabel = element.find("#controlLabeleditValue");
		  expect(errorLabel.length).not.toBe(0);
		  expect(errorLabel.hasClass('ng-hide')).toBe(false);
		  expect(errorLabel.text().indexOf('does not match') >= 0).toBe(true);
	});		
	
 
});