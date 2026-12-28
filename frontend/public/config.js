window.configuration = {
  OIDC: {
    AUTHORITY: "https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_7lcPGCGAz",
    CLIENT_ID: "6rk8nsrmm0juc0v8k4u8tjq8jo",
    SCOPE: "openid email phone",
    RESPONSE_TYPE: "code",
    // AWS Cognito: set AUTHORITY to https://cognito-idp.<region>.amazonaws.com/<userPoolId>,
    // CLIENT_ID to the app client id, and COGNITO_DOMAIN to the hosted-UI domain, e.g.
    // Leave COGNITO_DOMAIN empty for Keycloak/Entra.
    COGNITO_DOMAIN: "https://ap-south-17lcpgcgaz.auth.ap-south-1.amazoncognito.com",
  },
  APP: {
    API: {
      BASE_URL: "http://localhost:8083/limas/api",
      TIMEOUT: 60000,
    },
    // DPoP (Demonstration of Proof-of-Possession) for Keycloak
    DPOP_ENABLED: false,

    // PoP (Proof-of-Possession) for Azure AD
    // When enabled with Azure AD authority, uses RFC 9449 PoP tokens
    // with key binding (cnf claim) and Signed HTTP Requests (SHR)
    POP_ENABLED: false,
  },
};
