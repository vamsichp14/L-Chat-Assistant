angular
		.module('limasApp')
		.directive(
				"singleSelect",
				function() {

					return {
						template: '<ng-dropdown-multiselect options="options" selected-model="selections" extra-settings="settings"></ng-dropdown-multiselect>',
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							options : "=options",
							selections : "=selections"
						},
						controller : ['$scope', '$log', function($scope, $log) {
							$scope.settings = {
									displayProp: 'name', 
									showCheckAll: false,
									showUncheckAll: false,
									closeOnSelect: true,
									closeOnDeselect: true, 
								    smartButtonMaxItems: 1,
									enableSearch: true,
								    smartButtonTextConverter: function(itemText, originalItem) {			        
								        return itemText;
								    },
								    buttonClasses: 'btn btn-info',
								    selectionLimit: 1
								};		
						}],
							
						link: function(scope, element, attrs) {
							var div = element.find('div')[0];
					        div.style.width = '100%';

							var div = element.find('div')[0];
					        div.style.width = '100%';
					        
					        var button = element.find('button')[0];
					        button.style.width = '100%';
					        button.style.overflow = 'hidden';
					        
					        var ul = element.find('ul')[0];
					        ul.style.overflow = 'auto';
					        ul.style.width = '100%';
					      }
					};

				});