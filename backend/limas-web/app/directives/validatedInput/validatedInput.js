angular
		.module('limasApp').
		

		directive(
				"validatedInput",
				function() {
					
					return {
						templateUrl : "directives/validatedInput/validatedInputTemplate.html",
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							modelElement : "=modelElement",
						    form : "=form",
						    disable : "=disable",
						    id: "@id",
						    type: "@type",
						    label: "@label",
						    minlength: "@minlength",
						    maxlength: "@maxlength",
						    pattern: "@pattern",

						    hasfocus: "@hasfocus",
						   	value:"@value",					    

						},
						controller : ['$scope', function($scope) {

							var ctrlName = 'input' + $scope.id;
							
							
							$scope.getErrorMessage = function() {
							
								if (!$scope.form)
									return;
								
								var result = "";
								
								var ctrl = $scope.form[ctrlName];
								if (ctrl.$invalid) {
									for (var error in ctrl.$error) {
										
										switch(error) {
									    case 'required':
									    	result += "Mandatory field";
									        break;
									    case 'minlength':
									    	result += "Input too short";
									        break;
									    case 'maxlength':
									    	result += "Input too long";
									        break;
									    case 'pattern':
									    	result += "Invalid Input, "+$scope.value; 
									        break;

									    default:
									        
									    }
										
									}
									
									result += "\n";
								}
								
								return result;
								
							}
							
						}]
					};

				});