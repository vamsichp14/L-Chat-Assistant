var CONFIG = function(location, isDebug) {

    if (isDebug) {
        var BACKEND_URL = 'http://localhost:8083/limas/api/';
		var LICENSING_BACKEND_URL = 'http://localhost:8080/limas/limasadapter/';
        var WEB_URL = 'http://localhost:8000/app/';
	}
	else {
        var BACKEND_URL = location + '/limasserver/limas/api/';
		var LICENSING_BACKEND_URL = location + '/limasadapter/';
        var WEB_URL = location + '/limasweb/';
    }

    return {

        'APP_VERSION': '2.13.8.4',
        'BACKEND_URL': BACKEND_URL,
        'LICENSING_BACKEND_URL': LICENSING_BACKEND_URL,
        'WEB_URL': WEB_URL,

        'FILE_UPLOAD': 'upload',
        'FILE_UPLOAD_DELETE': 'deleteUpdate',
        'FILE_UPLOAD_DOWNLOAD': 'downloadUpdate',
        'SQUIRREL_UPDATE_MANAGEMENT': 'update-management/u/',
        'SQUIRREL_DELETE_MANAGEMENT': 'update-management/d/',

        // this file is used to configuire a LIMAS server to be a licensing one	  
        'WEB_CONFIG_FILE_URL': 'webconfig.properties',

        /**
         * not active
         */
        'BACKEND_HEALTH_URL': 'http://localhost:8080/health',
        'DB_SETTINGS_URL': 'http://localhost:8000/files/limas/',
        'DB_SETTINGS_FILE': 'db.properties',

        /**
         * END not active
         */

        'PASSWORD_REGEX': '^.*(?\=.{8,20})(?\=.*\\d)(?\=.*\\W)(?\=.*[a-z])(?\=.*[A-Z]).*$',
        'HUMAN_READABLE_PASSWORD_REGEX': '8 to 20 characters, at least one diget, at least one special character (e.,g #,$), at leat one lower case character and at least one upper case character',

        'DEFAULT_EXPIRATION_DATE': 30,
        'DEFAULT_MAINTENANCE_DATE': 30,
        'DEFAULT_MAX_CHECKOUT_TIME': 2,

        'KPIT_MAIL': 'diagnostic@kpit.com',

        'USER_TIMEOUT': 30 * 60, // 30 minutes


    }
}

var appConfig = {
    enableFlag: true,
}