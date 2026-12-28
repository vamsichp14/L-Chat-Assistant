angular
		.module('limasApp')
		.directive(
				"profilesMultiSelect",
				function() {

					return {
						template: '<ng-dropdown-multiselect options="profiles" selected-model="selections" extra-settings="profilesSettings" translation-texts="profilesText" data-toggle="tooltip" data-placement="bottom" title="{{getAllProfiles()}}"></ng-dropdown-multiselect>',
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							selections : "=selections",
							equalwidth : "@equalwidth"
						},
						controller : ['$scope', '$log', 'ProfileService' , function($scope, $log, ProfileService) {

							$scope.profiles = [];
							ProfileService.getProfiles(function(profiles){
								$scope.profiles = profiles.sort(function(a,b){
									return (a.name > b.name ? 1 : -1);
								})
							});
							$scope.profilesText = {buttonDefaultText: 'Profiles'};
							$scope.profilesSettings = {
									displayProp: 'name', 
									idProp: 'id',
									enableSearch: true,
								    smartButtonMaxItems: 1,
								    smartButtonTextConverter: function(itemText, originalItem) {			        
								        return itemText;
								    },
								    buttonClasses: 'btn btn-info',
								    scrollable: true
								};
							
							$scope.getAllProfiles = function() {
								
								if (!$scope.selections || $scope.selections == 0)
									return 'No profile selected'
								else if (Object.prototype.toString.call( $scope.selections ) === '[object Array]')
									return $scope.selections.map(function(profile){ 
										return $scope.profiles.find(function(p){
											return p.id == profile.id}).name})
											.join(', ')
								else
									return $scope.profiles.find(function(p){
										return p.id == $scope.selections.id}).name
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
							if (scope.equalwidth == "true")
								ul.style.width = '100%';
								
					      }
					};

				});