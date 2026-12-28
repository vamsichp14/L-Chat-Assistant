/**
 * 
 */
angular.module('profiles').

	controller('profileTreeCtrl', ['$scope', '$rootScope',
	    function ($scope, $rootScope) {

		function FeatureNode(feature, level, isExpandable, expanded, show, rootFeatureID) {
			this.feature = feature;
			this.level = level;
			this.isExpandable = isExpandable;
			this.expanded = expanded;
			this.show = show;
			this.roles = new Map();
			this.rootFeatureID = rootFeatureID;
		}
		
		$rootScope.$on('profiles:edit', function(event, args) {
        	$scope.createFeatureNodeTable();
        });

		$scope.$watch('$parent.profile.features', function() {
			$scope.createFeatureNodeTable();
		});

		$scope.$watch('$parent.profile.profileRoles', function() {
			$scope.createFeatureNodeTable();
		});
		
		// default version and access levels
		var defaultVersion = new Version(-1, -1, 'disabled')
		var defaultAccessLevel = new AccessLevel(-1, -1, 'disabled', -1)

		// map with a list of feature node objects.
		// each feature node keeps a reference to a feature and a list of roles
		$scope.featuresToShow = new Map();
		
		// array representation of the featuresToShowMap -> used by UI
		$scope.featuresToShowArray = [];

		$scope.levelToExpand = 1;


		$scope.createFeatureNodeTable = function(updatedProfile) {
			
			$scope.featuresToShowArray = [];
			$scope.featuresToShow = new Map();
			
			var profile = undefined;
			if (updatedProfile)
				profile = updatedProfile;
			else
				profile = $scope.$parent.profile;
			
			if (!profile || !profile.features)
				return;
			
			// update feature nodes:
			// iterate over the profile's features and check whether we have a feature node
			// for that root feature
			profile.features.forEach(function(feature){
				if(!$scope.featuresToShow.has(feature.id)) {
					createFeatureNode(profile, $scope.featuresToShow, feature, 0, feature.id);

					// iterate over all feature nodes and check whether the feature is still present in
					// the profile:
					$scope.featuresToShow.forEach(function(featureNode){
						if(profile.features.map(function(feature){return feature.id}).indexOf(featureNode.rootFeatureID) < 0)
							$scope.featuresToShow.delete(featureNode.feature.id);
					})
					
					$scope.featuresToShowArray = [];
					$scope.featuresToShow.forEach(function(entry){
						$scope.featuresToShowArray.push(entry);
					})
				}
			});			
		}
		

		
		function createFeatureNode(profile, result, feature, level, rootFeatureID) {

			var featureNode =  new FeatureNode(feature, level, feature.children.length > 0, feature.children.length > 0 && level < $scope.levelToExpand-1, level < $scope.levelToExpand, rootFeatureID);
			
			profile.profileRoles.forEach(function(role){
				var profileAuthorization = profile.profileAuthorizations.find(function(fa){return fa.profileRoleId == role.id && fa.featureId == feature.id;});	
				featureNode.roles.set(role.id, profileAuthorization)
			});
			
			result.set(feature.id,featureNode);
			feature.children.forEach(function(subFeature){createFeatureNode(profile, result, subFeature, level + 1, rootFeatureID)});
		}
		
		// show/hide sub nodes:
		$scope.toggle = function(featureNode) {
			featureNode.expanded = !featureNode.expanded;
			
			// if node is expanded now, show subfeatures			
			if (featureNode.expanded) {
				featureNode.feature.children.forEach(function(subFeature){
					$scope.featuresToShow.get(subFeature.id).show = true;
				});
			}
			else {			
				// if node is collapsed now, hide all subfeatures down the tree
				hideSubfeatures(featureNode);				
			}
			
		}
		
		$scope.expandAll = function(featureNode) {
			
			$scope.featuresToShow.forEach(function(featureNode){
				featureNode.show = true;
				featureNode.expanded = true;
			})
		}

		$scope.collapseAll = function(featureNode) {
			
			$scope.featuresToShow.forEach(function(featureNode){
				
				featureNode.expanded = false;

				if (featureNode.feature.parent != null)
					featureNode.show = false;
			})
		}
		
		
		function hideSubfeatures(featureNodeParent) {
			featureNodeParent.feature.children.forEach(function(subFeature){
				var featureNode = $scope.featuresToShow.get(subFeature.id);
				featureNode.show = false;
				featureNode.expanded = false;
				
				// go down the tree:
				hideSubfeatures(featureNode);
				
			});
		}
		
		$scope.getProfileAuthorization = function(featureNode, roleID) {
			return featureNode.roles.get(roleID);
		}

		$scope.getProfileAuthorizationVersionName = function(featureNode, role) {
			var version = $scope.getProfileAuthorizationVersion(featureNode, role);
			if (version == "disabled")
				return version;
			else
				return 'v' + version

		}

		$scope.getProfileAuthorizationVersion = function(featureNode, role) {

			var profileAuthorization = $scope.getProfileAuthorization(featureNode, role.id);
			if (!profileAuthorization)
				return "disabled";   

			var versionId = profileAuthorization.featureVersionId;
			var version   = $scope.getEditFeatureVersions(featureNode, role).find(function(version){return version.id == versionId})
			if (version)
				return version.featureVersion;
			else
				return "disabled";   
		}
		
		$scope.getConfigurationAsString = function(featureNode, role) {
			var result = ''

			var version = $scope.getProfileAuthorizationVersion(featureNode, role);
			if (version == "disabled")
				return version;

			result = 'v' + version;

			var al = $scope.getProfileAuthorizationAccessLevel(featureNode, role);
			if (al != "disabled")
				return result + ', access level ' + al

			return result;

		}

		$scope.getProfileAuthorizationAccessLevel = function(featureNode, role) {

			var profileAuthorization = $scope.getProfileAuthorization(featureNode, role.id);
			if (!profileAuthorization)
				return "disabled";   

			var accessLevelId = profileAuthorization.accessLevelId;


			var accessLevel   = $scope.getEditAccessLevels(featureNode, role).find(function(accessLevel){return accessLevel.id == accessLevelId})
			if (accessLevel)
				return accessLevel.accessLevelName;
			else
				return "disabled";   
		}



		
		$scope.getFeatureVersions = function(featureNode, role) {
			return [defaultVersion].concat(featureNode.feature.featureVersion)
		}
		
		$scope.getEditFeatureVersions = function(featureNode, role) {
			
			var result = [defaultVersion];
			
			// if the parent node is set to disabled, this node must be disabled, too
			// -> limit versions to the default one
			if (featureNode.feature.parent) {
				var parentNode = $scope.featuresToShow.get(featureNode.feature.parent.id)
				
				var parentProfileAuthorization = parentNode.roles.get(role.id);
				if (parentProfileAuthorization.versionEdit == -1) {
					// ensure that the version is set in the profile authorization, too
					var profileAuthorization = featureNode.roles.get(role.id);
					profileAuthorization.versionEdit = -1;
					
					return result;
				}
					
				
			}
			
			return result.concat(featureNode.feature.featureVersion)
		}		

		function getAccessLevels(feature) {
			if (feature.parent)
				return getAccessLevels(feature.parent)
			else
				return feature.accessLevel
		}


		$scope.getEditAccessLevels = function(featureNode, role) {
			var accessLevels = getAccessLevels(featureNode.feature)
			return [defaultAccessLevel].concat(accessLevels)
		}

		/**
		 * If the version is set to disabled, disable the access level, too
		 */
		$scope.updateProfileAuthorization = function(profileAuthorization) {
			if (profileAuthorization.versionEdit == -1)
				profileAuthorization.accessLevelEdit = -1;
		}

		
		$scope.getSortedProfileRoles = function(profile) {
			
			return profile.profileRoles.sortBy(function(role) {
				  return role.value; 
			}, true)
			
		}
		
	
		
		$scope.hasFeatureVersion = function(featureNode) {
			return featureNode.feature.featureVersion != null && featureNode.feature.featureVersion.length > 0;
		}

		$scope.hasAccessLevel = function(featureNode) {
			var accessLevels = getAccessLevels(featureNode.feature)
			return accessLevels != null && accessLevels.length > 0;
		}

		/** 
		 * Highlight current rows in feature/role matrix
		 */
		$scope.currentProfileRowIndex = -1
		$scope.setCurrentProfileRowIndex = function(index) {
			if (index == $scope.currentProfileRowIndex)
				return;

			$scope.currentProfileRowIndex = index;
		}

		$scope.getRowBackgroundColor = function(index) {
			if (index == $scope.currentProfileRowIndex)
				return {'background' : '#d2d2d2'}
			else
				return {'background' : 'white'}
		}


	}]);