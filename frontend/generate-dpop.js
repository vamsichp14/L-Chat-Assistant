import { generateKeyPair, exportJWK, SignJWT } from 'jose';

async function generateDpopProof() {
  // Read from environment variable or use default
  // Expected format: https://claas-keycloak.azurewebsites.net/realms/LIMAS
  // Append /protocol/openid-connect/token to get the token endpoint
  const authority = process.env.OIDC_AUTHORITY || 'http://localhost:8080/realms/LIMAS';
  const tokenEndpoint = `${authority}/protocol/openid-connect/token`;

  console.log(`Using token endpoint: ${tokenEndpoint}`);

  // Step 1: Generate ES256 key pair
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const jwk = await exportJWK(publicKey);

  // Step 2: Create JWT payload
  const payload = {
    htu: tokenEndpoint,        // URL
    htm: 'POST',               // HTTP method
    iat: Math.floor(Date.now() / 1000), // current time
    jti: crypto.randomUUID(),  // unique ID
  };

  // Step 3: Sign JWT
  const jwt = await new SignJWT(payload)
    .setProtectedHeader({ typ: 'dpop+jwt', alg: 'ES256', jwk })
    .sign(privateKey);

  console.log('DPoP JWT:', jwt);
}

generateDpopProof();
