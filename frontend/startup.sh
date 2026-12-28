#!/bin/sh

set -e

# Defaults mirror public/config.js. Override with -e on `docker run`.
: "${OIDC_AUTHORITY:=https://claas-keycloak.azurewebsites.net/realms/LIMAS}"
: "${OIDC_CLIENT_ID:=limas_backend_api}"
: "${OIDC_SCOPE:=openid profile email}"
: "${OIDC_RESPONSE_TYPE:=code}"
: "${OIDC_REDIRECT_URI:=}"
: "${OIDC_POST_LOGOUT_URI:=}"
: "${OIDC_COGNITO_DOMAIN:=}"
: "${API_BASE_URL:=http://localhost:8083/limas/api}"
: "${API_TIMEOUT:=60000}"
: "${DPOP_ENABLED:=false}"
: "${POP_ENABLED:=false}"

export OIDC_AUTHORITY OIDC_CLIENT_ID OIDC_SCOPE OIDC_RESPONSE_TYPE OIDC_REDIRECT_URI \
       OIDC_POST_LOGOUT_URI OIDC_COGNITO_DOMAIN API_BASE_URL API_TIMEOUT DPOP_ENABLED POP_ENABLED

echo "OIDC_AUTHORITY      : $OIDC_AUTHORITY"
echo "OIDC_CLIENT_ID      : $OIDC_CLIENT_ID"
echo "OIDC_COGNITO_DOMAIN : $OIDC_COGNITO_DOMAIN"
echo "API_BASE_URL        : $API_BASE_URL"

# Explicit variable list so any other '$' in the template is left untouched
envsubst '${OIDC_AUTHORITY} ${OIDC_CLIENT_ID} ${OIDC_SCOPE} ${OIDC_RESPONSE_TYPE} ${OIDC_REDIRECT_URI} ${OIDC_POST_LOGOUT_URI} ${OIDC_COGNITO_DOMAIN} ${API_BASE_URL} ${API_TIMEOUT} ${DPOP_ENABLED} ${POP_ENABLED}' \
  < /usr/local/share/limas/config.js.template \
  > /usr/share/nginx/html/config.js

exec nginx -g 'daemon off;'
