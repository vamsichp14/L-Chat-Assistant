describe('ProfilesMultiSelect directive', function() {

	  var container, scope;
	  var profileServiceMock = {};

	  beforeEach(function () {
		  profileServiceMock.getProfiles = function(callback){
			  callback( [createProfileWithGivenName('ProfileA'), createProfileWithGivenName('ProfileB')] )
		  };
	    module('limasApp', function ($provide) {
	      $provide.value('ProfileService', profileServiceMock);
	    });
	    inject(function ($rootScope, $compile) {
	      scope = $rootScope.$new();
	      scope.selectedProfiles = [];
	      
	      // controller for this directive uses the stubbed service
	      // to determine if a button should be shown
	      container = $('<profiles-multi-select selections="selectedProfiles"/>');
	      $compile(container)(scope);
	      scope.$digest();
	    });
	  });

	  afterEach(function () {
	    container.remove();
	  });

	  it('show a button with text Profiles', function () {
		
		var button = container.find("button");

		expect(button.length).toBe(1);
	    expect(button.text().indexOf('Profiles') != -1).toBe(true);
	  });
	  
	  it('should contains 2 profiles', function () {
			var listElemens = container.find("[role='menuitem']");
			
		    expect(listElemens.length).toBe(3); // note: one item is available by default!
		    expect(listElemens[0].text.indexOf('ProfileA') != -1).toBe(true);
		    expect(listElemens[1].text.indexOf('ProfileB') != -1).toBe(true);
		  });
	  
	  it('should refelct a user selection in the selection object', function () {
			var listElemens = container.find("[role='menuitem']");
			var button = container.find("button");

//			console.log('List elements: '  + JSON.stringify(listElemens));
			
			expect(scope.selectedProfiles.length).toBe(0);

			// select profile
			listElemens.triggerHandler("click");
		    expect(button.text().indexOf('ProfileA') != -1).toBe(true);
			
		    expect(scope.selectedProfiles.length).toBe(1);
		    expect(scope.selectedProfiles[0].id).toBe('id_ProfileA');
		    
		    // deselect profile
			listElemens.triggerHandler("click");
			
		    expect(scope.selectedProfiles.length).toBe(0);

		  });
	  
	  
 
});