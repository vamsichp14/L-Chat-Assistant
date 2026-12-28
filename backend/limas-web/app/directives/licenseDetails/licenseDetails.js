angular
		.module('limasApp')
		.

		directive(
				"licenseDetails",
				function() {

					return {
						templateUrl : "directives/licenseDetails/licenseDetailsTemplate.html",
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							license : "=license",
							treeData : "=treeData"
						},
						controller : [ '$scope', 'ProfileService','FeatureService', function($scope, ProfileService,FeatureService) {
						       
							$scope.isEdit = false;
							$scope.toggleEditState = function() {
								$scope.isEdit = !$scope.isEdit;
							}
							
							$scope.treeData = [];
							
					       	createTreeData($scope.license);

							function getAccessLevels(feature) {
								if (feature.parent)
									return getAccessLevels(feature.parent)
								else
									return feature.accessLevel
							}							   
							
					        function createFeatureTreeData(feature, profile, role ) {

								var childrenTreeData = [];
								feature.children.forEach(function(childFeature) {						
									childrenTreeData.push( createFeatureTreeData(childFeature, profile, role) );					
								}, childrenTreeData);
												
								var treeData =  {Feature : feature.name, children : childrenTreeData};
								
								// find profile authorization for the passed feature and role
								// -> role & feature id have to match:
								var profileAuthorizations = profile.profileAuthorizations.filter( 
										function(pa) {return pa.featureId == feature.id &&  pa.profileRoleId == role.id; } 
									);
								
								if (profileAuthorizations.length > 0) {
									// find feature version which matches the profileAuthorization
									var featureVersion = feature.featureVersion.find(function(version){return version.id == profileAuthorizations[0].featureVersionId});

									// find access level which matches the profileAuthorization
									var accessLevel = getAccessLevels(feature).find(function(accessLevel){return accessLevel.id == profileAuthorizations[0].accessLevelId});

									var value = 'disabled';

									if (featureVersion)
										value = 'v' + featureVersion.featureVersion;
									
									if (accessLevel) {
										if (featureVersion)
											value = value + ', access level ' + accessLevel.accessLevelName;
										else 
											value = accessLevel.accessLevelName;
									} 	

									treeData[role.name]	= value;
								}
								else {
									treeData[role.name] = 'disabled'
								}
									
								
								return treeData;
					        }
					        
					        function createTreeData(license) {
					        	$scope.treeData = [];
					        	if (!license)
					        		return;

					        	license.productProfile.features.forEach( function(feature) {
					        			$scope.treeData.push(createFeatureTreeData(feature, license.productProfile, license.profileRole));
					        	});
					        }
					        
							
						}]
					};

				});