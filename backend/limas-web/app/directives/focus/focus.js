// Sets the focus on the element in scope
angular.

module('limasApp').

directive('focus',

	function($timeout) {
	
	return {
	
		scope : {
		 trigger : '@focus'
		 },
		
		 link : function(scope, element) {
		 
			 scope.$watch('trigger', function(value) {
			  
			  if (value === "true") {
			   $timeout(function() {
				   element[0].focus();
			   });
			  }
			 });
		   }
		
		  };
	
	 }
	
	); 