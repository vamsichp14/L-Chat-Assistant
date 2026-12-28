#!/bin/bash
cd /opt/limas
cli_params=""

if [ -n "$SPRING_SECURITY_USER_NAME" ]; then
cli_params=$cli_params'-Dspring.security.user.name='$SPRING_SECURITY_USER_NAME' ';
fi

if [ -n "$SPRING_SECURITY_USER_PASSWORD" ]; then
cli_params=$cli_params'-Dspring.security.user.password='$SPRING_SECURITY_USER_PASSWORD' ';
fi

if [ -n "$SERVER_PORT" ]; then
cli_params=$cli_params'-Dserver.port='$SERVER_PORT' ';
fi

if [ -n "$SPRING_PROFILES_ACTIVE" ]; then
cli_params=$cli_params'-Dspring.profiles.active='$SPRING_PROFILES_ACTIVE' ';
fi

if [ -n "$LOGGING_LEVEL_COM_KPIT_LIMAS" ]; then
cli_params=$cli_params'-Dlogging.level.com.kpit.limas='$LOGGING_LEVEL_COM_KPIT_LIMAS' ';
fi

if [ -n "$LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB" ]; then
cli_params=$cli_params'-Dlogging.level.org.springframework.web='$LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB' ';
fi

if [ -n "$LOGGING_LEVEL_ORG_HIBERNATE" ]; then
cli_params=$cli_params'-Dlogging.level.org.hibernate='$LOGGING_LEVEL_ORG_HIBERNATE' ';
fi

if [ -n "$LOGGING_LEVEL_ORG_HIBERNATE_SQL" ]; then
cli_params=$cli_params'-Dlogging.level.org.hibernate.SQL='$LOGGING_LEVEL_ORG_HIBERNATE_SQL' ';
fi

if [ -n "$SPRING_DATASOURCE_URL" ]; then
cli_params=$cli_params'-Dspring.datasource.url='$SPRING_DATASOURCE_URL' ';
fi

if [ -n "$SPRING_JPA_DATABASE_PLATFORM" ]; then
cli_params=$cli_params'-Dspring.jpa.database-platform='$SPRING_JPA_DATABASE_PLATFORM' ';
fi

if [ -n "$SPRING_DATASOURCE_DRIVERCLASSNAME" ]; then
cli_params=$cli_params'-Dspring.datasource.driver-class-name='$SPRING_DATASOURCE_DRIVERCLASSNAME' ';
fi

if [ -n "$SPRING_DATASOURCE_USERNAME" ]; then
cli_params=$cli_params'-Dspring.datasource.username='$SPRING_DATASOURCE_USERNAME' ';
fi

if [ -n "$SPRING_DATASOURCE_PASSWORD" ]; then
cli_params=$cli_params'-Dspring.datasource.password='$SPRING_DATASOURCE_PASSWORD' ';
fi

if [ -n "$SPRING_DATASOURCE_TOMCAT_MAX_ACTIVE" ]; then
cli_params=$cli_params'-Dspring.datasource.tomcat.max-active='$SPRING_DATASOURCE_TOMCAT_MAX_ACTIVE' ';
fi

if [ -n "$SPRING_DATASOURCE_TOMCAT_INITIAL_SIZE" ]; then
cli_params=$cli_params'-Dspring.datasource.tomcat.initial-size='$SPRING_DATASOURCE_TOMCAT_INITIAL_SIZE' ';
fi

if [ -n "$SPRING_DATASOURCE_TOMCAT_MAX_IDLE" ]; then
cli_params=$cli_params'-Dspring.datasource.tomcat.max-idle='$SPRING_DATASOURCE_TOMCAT_MAX_IDLE' ';
fi

if [ -n "$SPRING_DATASOURCE_TOMCAT_MIN_IDLE" ]; then
cli_params=$cli_params'-Dspring.datasource.tomcat.min-idle='$SPRING_DATASOURCE_TOMCAT_MIN_IDLE' ';
fi

if [ -n "$SPRING_DATASOURCE_TOMCAT_REMOVE_ABANDONED_TIMEOUT" ]; then
cli_params=$cli_params'-Dspring.datasource.tomcat.remove-abandoned-timeout='$SPRING_DATASOURCE_TOMCAT_REMOVE_ABANDONED_TIMEOUT' ';
fi

if [ -n "$APP_HOST_NAME" ]; then
cli_params=$cli_params'-Dapp.host.name='$APP_HOST_NAME' ';
fi

if [ -n "$EMAIL_USERNAME" ]; then
cli_params=$cli_params'-Demail.username='$EMAIL_USERNAME' ';
fi

if [ -n "$EMAIL_PASSWORD" ]; then
cli_params=$cli_params'-Demail.password='$EMAIL_PASSWORD' ';
fi

if [ -n "$EMAIL_TO" ]; then
cli_params=$cli_params'-Demail.to='$EMAIL_TO' ';
fi

if [ -n "$EMAIL_FROM" ]; then
cli_params=$cli_params'-Demail.from='$EMAIL_FROM' ';
fi

if [ -n "$EMAIL_SMTP_HOST" ]; then
cli_params=$cli_params'-Demail.smtp.host='$EMAIL_SMTP_HOST' ';
fi

if [ -n "$EMAIL_SMTP_PORT" ]; then
cli_params=$cli_params'-Demail.smtp.port='$EMAIL_SMTP_PORT' ';
fi

if [ -n "$LIMAS_ENCRYPTION_MODE" ]; then
cli_params=$cli_params'-Dlimas.encryption.mode='$LIMAS_ENCRYPTION_MODE' ';
fi

if [ -n "$LIMAS_UPDATE_SERVER" ]; then
cli_params=$cli_params'-Dlimas.update.server='$LIMAS_UPDATE_SERVER' ';
fi

if [ -n "$LIMAS_UPDATE_DOWNLOADENDPOINT" ]; then
cli_params=$cli_params'-Dlimas.update.downloadEndpoint='$LIMAS_UPDATE_DOWNLOADENDPOINT' ';
fi

if [ -n "$LIMAS_UPDATE_UPLOADENDPOINT" ]; then
cli_params=$cli_params'-Dlimas.update.uploadEndpoint='$LIMAS_UPDATE_UPLOADENDPOINT' ';
fi

if [ -n "$LIMAS_UPDATE_DELETEENDPOINT" ]; then
cli_params=$cli_params'-Dlimas.update.deleteEndpoint='$LIMAS_UPDATE_DELETEENDPOINT' ';
fi

if [ -n "$LIMAS_UPDATE_DOWNLOADDELTAENDPOINT" ]; then
cli_params=$cli_params'-Dlimas.update.downloadDeltaEndpoint='$LIMAS_UPDATE_DOWNLOADDELTAENDPOINT' ';
fi

if [ -n "$SPRING_SERVLET_MULTIPART_MAXFILESIZE" ]; then
cli_params=$cli_params'-Dspring.servlet.multipart.maxFileSize='$SPRING_SERVLET_MULTIPART_MAXFILESIZE' ';
fi

if [ -n "$SPRING_SERVLET_MULTIPART_MAXREQUESTSIZE" ]; then
cli_params=$cli_params'-Dspring.servlet.multipart.maxRequestSize='$SPRING_SERVLET_MULTIPART_MAXREQUESTSIZE' ';
fi

if [ -n "$LIMAS_CONECTOR_DATA_SYNC_ENABLED" ]; then
cli_params=$cli_params'-Dlimas.conector.data.sync.enabled='$LIMAS_CONECTOR_DATA_SYNC_ENABLED' ';
fi

if [ -n "$LIMAS_CONNECTOR_URL" ]; then
cli_params=$cli_params'-Dlimas.connector.url='$LIMAS_CONNECTOR_URL' ';
fi

if [ -n "$LIMAS_CONNECTOR_API_USER" ]; then
cli_params=$cli_params'-Dlimas.connector.api.user='$LIMAS_CONNECTOR_API_USER' ';
fi

if [ -n "$LIMAS_CONNECTOR_API_PASSWORD" ]; then
cli_params=$cli_params'-Dlimas.connector.api.password='$LIMAS_CONNECTOR_API_PASSWORD' ';
fi

if [ -n "$DOMAIN_NAME" ]; then
cli_params=$cli_params'-Ddomain.name='$DOMAIN_NAME' ';
fi

if [ -n "$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUER_URI" ]; then
cli_params=$cli_params'-Dspring.security.oauth2.resourceserver.jwt.issuer-uri='$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUER_URI' ';
fi

if [ -n "$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI" ]; then
cli_params=$cli_params'-Dspring.security.oauth2.resourceserver.jwt.jwk-set-uri='$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI' ';
fi

if [ -n "$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_OPENID_CONFIGURATION_URI" ]; then
cli_params=$cli_params'-Dspring.security.oauth2.resourceserver.jwt.openid-configuration-uri='$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_OPENID_CONFIGURATION_URI' ';
fi

if [ -n "$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_AUTHORITIES_CLAIM_NAME_ROLE" ]; then
cli_params=$cli_params'-Dspring.security.oauth2.resourceserver.jwt.authorities-claim-name-role='$SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_AUTHORITIES_CLAIM_NAME_ROLE' ';
fi

if [ -n "$KEYCLOAK_CLIENTID" ]; then
cli_params=$cli_params'-Dkeycloak.clientid='$KEYCLOAK_CLIENTID' ';
fi

if [ -n "$AUTH_PRINCIPAL_CLAIM" ]; then
cli_params=$cli_params'-Dauth.principal-claim='$AUTH_PRINCIPAL_CLAIM' ';
fi

if [ -n "$AUTH_COGNITO_CLIENT_ID" ]; then
cli_params=$cli_params'-Dauth.cognito.client-id='$AUTH_COGNITO_CLIENT_ID' ';
fi

echo "Value of CLI parameters : "
echo "$cli_params"


echo "----------- Starting Limas Server -----------------"

java $cli_params -cp "/opt/limas/limas-server-2.13.15.8-exec.jar:/opt/limas/lib/*:/opt/limas/lib_3rd/*" com.kpit.limas.server.LimasServerApplication
