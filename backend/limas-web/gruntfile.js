module.exports = function (grunt) {
	
	/**
	 * read out version:
	 */ 
	var config = grunt.file.read('app/config.js')
	
	// sarch for begin of version
	var index = config.indexOf("'APP_VERSION': '");
	var sub = config.substring(index + 16)
	
	// search for end of version
	var index2 = sub.indexOf("'");
	var version = sub.substring(0, index2)
	
    grunt.initConfig({
    	
    	/**
    	 * Run unit tests
    	 */   	
    	karma: {
    		  unit: {
    		    configFile: 'karma.conf.release.js',
    		    singleRun: true,
    		    browsers: ['Chrome']
    		  }
    		},
    	
    	/***
    	 * Copy all 
    	*/
    	copy: {   		
    		  config: {
    		    expand: true,
    		    cwd: 'app',
    		    src: 'env.js',
    		    dest: 'release/config',
    		  },
    			html: {
    		    expand: true,
    		    cwd: 'app',
    		    src: '**/*.html',
    		    dest: 'release',
    		  },
    		  thirdparty: {
      		    expand: true,
      		    cwd: 'app',
      		    src: '3rdparty/*.js',
      		    dest: 'release',
      		  },
    		  fixed: {
        		expand: true,
        		cwd: 'app',
        		src: 'fixed/*.js',
        		dest: 'release',
        	  },
    		  fixed_css: {
        		expand: true,
        		cwd: 'app',
        		src: 'fixed/*.css',
        		dest: 'release',
        	  },
      		  bower: {
      		    expand: true,
      		    cwd: 'app',
      		    src: 'public/**',
      		    dest: 'release',
      		  },
      		  limascss: {
      		    expand: true,
      		    cwd: 'app',
      		    src: 'app.css',
      		    dest: 'release',
      		  },
      		  limasimg: {
      		    expand: true,
      		    cwd: 'app',
      		    src: 'logo.png',
      		    dest: 'release',
      		  },
      		  // replace debug index.html with release version
      		  index_release_html: {
      			nonull: true,
      		    src: 'app/index.release.html',
      		    dest: 'release/index.html'
      		  }
    		},
    	
	      /*
	       * Build a WAR (web archive) without Maven or the JVM installed.
	       */
	      war: {
	        target: {
	          options: {
	            war_dist_folder: 'distributions',
	            war_name: 'limasweb_' + version,
	            webxml_welcome: 'index.html',
	            webxml_display_name: 'KPIT LIMAS WebClient',
	            webxml_mime_mapping: [ 
				    { 
				      extension: 'woff', 
				        mime_type: 'application/font-woff' 
				    } 
				]
	          },
	          files: [
	            {
	              expand: true,
	              cwd: 'release',
	              src: ['**'],
	              dest: ''
	            }
	          ]
	        }
	      },
	      
	      uglify: {
	    	  options: {
	    		    report: 'min',
	    		    mangle: false,
	    		    compress: false
	    		  },
	    	  compress: {
	    	        global_defs: {
	    	          "DEBUG": false
	    	        },
	    	        dead_code: true
	    	    },
	    	    my_target: {
	    	    	files: {
	    	            'release/js/limas.min.js': [  'app/app.js',
		    	                                      'app/config.js',
		    	                                      'app/modules/licensedServerConfig/**/*.js',
		    	                                      'app/modules/licensesBaseController/**/*.js',
		    	                                      'app/modules/login/**/*.js',
		    	                                      'app/modules/help/**/*.js',
		    	                                      'app/modules/dbConfig/**/*.js',
		    	                                      'app/modules/dbMigration/**/*.js'],
	    	            'release/js/directives.min.js': ['app/directives/**/*.js'],
	    	            'release/js/services.min.js': ['app/services/**/*.js'],
	    	            'release/js/dashboard.min.js': ['app/modules/dashboard/dashboard.js','app/modules/dashboard/**/*.js'],
	    	            'release/js/navBar.min.js': ['app/modules/navBar/navBar.js','app/modules/navBar/**/*.js'],
	    	            'release/js/userLicenses.min.js': ['app/modules/userLicenses/userLicenses.js','app/modules/userLicenses/**/*.js'],
	    	            'release/js/floatingLicenses.min.js': ['app/modules/floatingLicenses/floatingLicenses.js','app/modules/floatingLicenses/**/*.js'],
	    	            'release/js/standardLicenses.min.js': ['app/modules/standardLicenses/standardLicenses.js','app/modules/standardLicenses/**/*.js'],
	    	            'release/js/systemUsers.min.js': ['app/modules/systemUsers/systemUsers.js','app/modules/systemUsers/**/*.js'],
	    	            'release/js/features.min.js': ['app/modules/features/features.js','app/modules/features/**/*.js'],
	    	            'release/js/profiles.min.js': ['app/modules/profiles/profiles.js','app/modules/profiles/**/*.js'],
	    	            'release/js/reports.min.js': ['app/modules/reports/reports.js','app/modules/reports/**/*.js'],
	    	            'release/js/userGroups.min.js': ['app/modules/userGroups/userGroups.js','app/modules/userGroups/**/*.js'],
	    	            'release/js/serverLicensing.min.js': ['app/modules/serverLicensing/serverLicensing.js','app/modules/serverLicensing/**/*.js'],
	    	            'release/js/resetPassword.min.js': ['app/modules/resetPassword/resetPassword.js', 'app/modules/resetPassword/**/*.js'],
	    	            'release/js/model.min.js': ['app/model/**/*.js']

	    	    
	    	          }
	    	    }
	    	  },
	    	  
	    	  
	    	  
		obfuscator: {
		    files: [ 
                     'jquery/dist/jquery.min.js',
					 'js-sha256/build/sha256.min.js',
					'bootstrap/dist/js/bootstrap.min.js',
					'html5-boilerplate/dist/js/vendor/modernizr-2.8.3.min.js',
					'angular/angular.min.js',
					'angular-animate/angular-animate.min.js',
					'angular-loader/angular-loader.min.js',
					'angular-resource/angular-resource.min.js',
					'angular-cookies/angular-cookies.min.js',
					'angular-translate/angular-translate.min.js',
					'angular-sanitize/angular-sanitize.min.js',
					'angular-messages/angular-messages.min.js',
					'angular-route/angular-route.min.js',
					'bootstrap-material-design/dist/js/ripples.min.js',
					'bootstrap-material-design/dist/js/material.min.js',
					'jquery-bootstrap-modal-steps/dist/jquery-bootstrap-modal-steps.min.js',
					'lodash/dist/lodash.min.js',
					'lodash/vendor/underscore/underscore-min.js',
					'lodash/vendor/json-js/json2.js',
					'angular-bootstrap/ui-bootstrap-tpls.min.js',
					'angular-ui-tree/dist/angular-ui-tree.min.js',
					'angular-dialog-service/dist/dialogs-default-translations.min.js',
					'angular-dialog-service/dist/dialogs.min.js',
					'angular-bootstrap-grid-tree/src/tree-grid-directive.js',
					'ng-file-upload/ng-file-upload.min.js'     ,                
					'jquery/dist/jquery.min.map',
					'angular/angular.min.js.map',
					'angular-animate/angular-animate.min.js.map',
					'angular-loader/angular-loader.min.js.map',
					'angular-resource/angular-resource.min.js.map',
					'angular-cookies/angular-cookies.min.js.map',
					'angular-sanitize/angular-sanitize.min.js.map',
					'angular-messages/angular-messages.min.js.map',
					'angular-route/angular-route.min.js.map',
					'bootstrap-material-design/dist/js/ripples.min.js.map',
					'bootstrap-material-design/dist/js/material.min.js.map',
					'js-xlsx/dist/xlsx.full.min.js',
		             
		             'app/app.js',
                     'app/config.js',
                     'app/modules/licensedServerConfig/**/*.js',
                     'app/modules/licensesBaseController/**/*.js',
                     'app/modules/login/**/*.js',
                     'app/modules/help/**/*.js',
                     'app/modules/dbConfig/**/*.js',
                     'app/modules/dbMigration/**/*.js',
                     'app/directives/**/*.js',
                     'app/services/**/*.js',
                     'app/modules/dashboard/dashboard.js','app/modules/dashboard/**/*.js',
                     'app/modules/navBar/navBar.js','app/modules/navBar/**/*.js',
                     'app/modules/userLicenses/userLicenses.js','app/modules/userLicenses/**/*.js',
                     'app/modules/floatingLicenses/floatingLicenses.js','app/modules/floatingLicenses/**/*.js',
                     'app/modules/standardLicenses/standardLicenses.js','app/modules/standardLicenses/**/*.js',
                     'app/modules/systemUsers/systemUsers.js','app/modules/systemUsers/**/*.js',
                     'app/modules/features/features.js','app/modules/features/**/*.js',
                     'app/modules/profiles/profiles.js','app/modules/profiles/**/*.js',
                     'app/modules/reports/reports.js','app/modules/reports/**/*.js',
                     'app/modules/userGroups/userGroups.js','app/modules/userGroups/**/*.js',
                     'app/modules/serverLicensing/serverLicensing.js','app/modules/serverLicensing/**/*.js',
                     'app/modules/resetPassword/resetPassword.js', 'app/modules/resetPassword/**/*.js',
                     'app/model/**/*.js'
                     ],
		    entry: 'app/app.js',
		    out: 'app/obfuscated.js',
		    strings: true,
		    root: __dirname
		  },
	    	  
    
	   	bowercopy: {
			options: {
				// Bower components folder will be removed afterwards 
				 //clean: true
			},
			// Javascript 
			jsmaps: {
				options: {
					destPrefix: 'app/public/js'
				},
				
				files: {
						'jquery.min.map':'jquery/dist/jquery.min.map',
						'angular.min.js.map':'angular/angular.min.js.map',
						'angular-animate.min.js.map':'angular-animate/angular-animate.min.js.map',
						'angular-loader.min.js.map':'angular-loader/angular-loader.min.js.map',
						'angular-resource.min.js.map':'angular-resource/angular-resource.min.js.map',
						'angular-cookies.min.js.map':'angular-cookies/angular-cookies.min.js.map',
						'angular-sanitize.min.js.map':'angular-sanitize/angular-sanitize.min.js.map',
						'angular-messages.min.js.map':'angular-messages/angular-messages.min.js.map',
						'angular-route.min.js.map':'angular-route/angular-route.min.js.map',
						'ripples.min.js.map':'bootstrap-material-design/dist/js/ripples.min.js.map',
						'material.min.js.map':'bootstrap-material-design/dist/js/material.min.js.map',
						'angular-idle.map':'ng-idle/angular-idle.map',
						"xlsx.full.min.js.map" : "js-xlsx/dist/xlsx.full.min.map"
						
				},
			},
			libs: {
				options: {
					destPrefix: 'app/public/js'
				},
				
				files: {
	
						'jquery.min.js':'jquery/dist/jquery.min.js',
						'sha256.min.js':'js-sha256/build/sha256.min.js',
						'bootstrap.min.js':'bootstrap/dist/js/bootstrap.min.js',
						'modernizr-2.8.3.min.js':'html5-boilerplate/dist/js/vendor/modernizr-2.8.3.min.js',
						'angular.min.js':'angular/angular.min.js',
						'angular-animate.min.js':'angular-animate/angular-animate.min.js',
						'angular-loader.min.js':'angular-loader/angular-loader.min.js',
						'angular-resource.min.js':'angular-resource/angular-resource.min.js',
						'angular-cookies.min.js':'angular-cookies/angular-cookies.min.js',
						'angular-translate.min.js':'angular-translate/angular-translate.min.js',
						'angular-sanitize.min.js':'angular-sanitize/angular-sanitize.min.js',
						'angular-messages.min.js':'angular-messages/angular-messages.min.js',
						'angular-route.min.js':'angular-route/angular-route.min.js',
						'ripples.min.js':'bootstrap-material-design/dist/js/ripples.min.js',
						'material.min.js':'bootstrap-material-design/dist/js/material.min.js',
						'jquery-bootstrap-modal-steps.min.js':'jquery-bootstrap-modal-steps/dist/jquery-bootstrap-modal-steps.min.js',
						'lodash.min.js':'lodash/dist/lodash.min.js',
						'underscore-min.js':'lodash/vendor/underscore/underscore-min.js',
						'json2.js':'lodash/vendor/json-js/json2.js',
						'ui-bootstrap-tpls.min.js':'angular-bootstrap/ui-bootstrap-tpls.min.js',
						'angular-ui-tree.min.js':'angular-ui-tree/dist/angular-ui-tree.min.js',
						'dialogs-default-translations.min.js':'angular-dialog-service/dist/dialogs-default-translations.min.js',
						'dialogs.min.js':'angular-dialog-service/dist/dialogs.min.js',
						'tree-grid-directive.js':'angular-bootstrap-grid-tree/src/tree-grid-directive.js',
						'ng-file-upload.min.js':'ng-file-upload/ng-file-upload.min.js',
						'angular-idle.min.js':'ng-idle/angular-idle.min.js',
						'dirPagination.js':'angularUtils-pagination/dirPagination.js',
						'rzslider.min.js':'angularjs-slider/dist/rzslider.min.js',
						'ngNotificationsBar.min.js' : 'ng-notifications-bar/dist/ngNotificationsBar.min.js',
						'xlsx.full.min.js':'js-xlsx/dist/xlsx.full.min.js'
						
					},
			},
			// css 
			cssmaps: {
				options: {
					destPrefix: 'app/public/css'
				},
				files: {
	
						'bootstrap.min.css.map':'bootstrap/dist/css/bootstrap.min.css.map',				  
						'roboto.min.css.map':'bootstrap-material-design/dist/css/roboto.min.css.map',
						'material-fullpalette.css.map':'bootstrap-material-design/dist/css/material-fullpalette.css.map',
						'ripples.min.css.map':'bootstrap-material-design/dist/css/ripples.min.css.map',				   
						'font-awesome.css.map':'font-awesome/css/font-awesome.css.map'
				      
				},
			},			
			// css 
			css: {
				options: {
					destPrefix: 'app/public/css'
				},
				files: {
	
						'normalize.css':'html5-boilerplate/dist/css/normalize.css',
						'main.css':'html5-boilerplate/dist/css/main.css',
						'bootstrap.min.css':'bootstrap/dist/css/bootstrap.min.css',				  
						'roboto.min.css':'bootstrap-material-design/dist/css/roboto.min.css',
						'material-fullpalette.min.css':'bootstrap-material-design/dist/css/material-fullpalette.css',
						'ripples.min.css':'bootstrap-material-design/dist/css/ripples.min.css',				   
						'angular-ui-tree.min.css':'angular-ui-tree/dist/angular-ui-tree.min.css',		
						'treeGrid.css':'angular-bootstrap-grid-tree/src/treeGrid.css',	   
						'font-awesome.min.css':'font-awesome/css/font-awesome.min.css',
						'rzslider.min.css':'angularjs-slider/dist/rzslider.min.css'
				      
				},
			},
			// fonts 
			fonts: {
				options: {
					destPrefix: 'app/public/fonts'
				},
				files: {
						'glyphicons-halflings-regular.woff':'bootstrap/dist/fonts/glyphicons-halflings-regular.woff',
						'glyphicons-halflings-regular.woff2':'bootstrap/dist/fonts/glyphicons-halflings-regular.woff2',
						
						'Material-Design-Icons.eot':'bootstrap-material-design/dist/fonts/Material-Design-Icons.eot',
						'Material-Design-Icons.svg':'bootstrap-material-design/dist/fonts/Material-Design-Icons.svg',
						'Material-Design-Icons.ttf':'bootstrap-material-design/dist/fonts/Material-Design-Icons.ttf',
						'Material-Design-Icons.woff':'bootstrap-material-design/dist/fonts/Material-Design-Icons.woff',
						'RobotoDraftBold.woff':'bootstrap-material-design/dist/fonts/RobotoDraftBold.woff',
						'RobotoDraftBold.woff2':'bootstrap-material-design/dist/fonts/RobotoDraftBold.woff2',
						'RobotoDraftItalic.woff':'bootstrap-material-design/dist/fonts/RobotoDraftItalic.woff',
						'RobotoDraftItalic.woff2':'bootstrap-material-design/dist/fonts/RobotoDraftItalic.woff2',
						'RobotoDraftMedium.woff':'bootstrap-material-design/dist/fonts/RobotoDraftMedium.woff',
						'RobotoDraftMedium.woff2':'bootstrap-material-design/dist/fonts/RobotoDraftMedium.woff2',
						'RobotoDraftRegular.woff':'bootstrap-material-design/dist/fonts/RobotoDraftRegular.woff',
						'RobotoDraftRegular.woff2':'bootstrap-material-design/dist/fonts/RobotoDraftRegular.woff2',
						'fontawesome-webfont.woff2':'font-awesome/fonts/fontawesome-webfont.woff2',
						'fontawesome-webfont.eot':'font-awesome/fonts/fontawesome-webfont.eot',
						'fontawesome-webfont.woff':'font-awesome/fonts/fontawesome-webfont.woff',
				      
				},	
			}		
	}    
    
    });

	
	
    
    grunt.loadNpmTasks('grunt-war');
    grunt.loadNpmTasks('grunt-bowercopy');
    grunt.loadNpmTasks('grunt-contrib-uglify');
    grunt.loadNpmTasks('grunt-contrib-copy');
    grunt.loadNpmTasks('grunt-karma');
    grunt.loadNpmTasks('grunt-contrib-clean');
    grunt.loadNpmTasks('grunt-obfuscator');
    
    /**
     * Copy all bower files into release/public folder
     */
    grunt.registerTask('default', ['bowercopy']);
    
    
    /**
     * Obfuscate java script
     */
    grunt.registerTask('obfuscate', ['obfuscator']);
    
    /**
     * Create a new war file 
     * 
     * 1) Copy all html files to release directory
     * 2) Copy all bower files into release/public folder
     * 3) Uglify all own sources and write them into release/js
     * 4) Modify index.html to ...
     * 5) Create WAR file
     */
    grunt.registerTask('release', ['bowercopy', 'copy', 'uglify', 'karma', 'war']);
    grunt.registerTask('release-simple', ['bowercopy', 'copy', 'uglify', 'war']);
    

};