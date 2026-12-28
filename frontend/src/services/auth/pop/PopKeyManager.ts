/**
 * PoP (Proof-of-Possession) Token Management for Azure AD
 *
 * Implements RFC 9449 - Proof-of-Possession Key Semantics for JSON Web Tokens (JWT)
 */

function toBase64Url(data: Uint8Array | ArrayBuffer): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export interface PopKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  jwk: JsonWebKey;
  jkt: string;
}

export interface StoredPopKey {
  jkt: string;
  privateKeyJwk?: JsonWebKey;  // Store private key JWK for recovery after page refresh
  publicKeyJwk: JsonWebKey;
  createdAt: number;
}

const DB_NAME = 'limas-pop-keys';
const DB_VERSION = 2; // Increment version to trigger onupgradeneeded
const STORE_NAME = 'keys';
const POP_KEY_ID = 'pop-current'; // Fixed ID for storing the current PoP key pair

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Delete old store if it exists (from old schema)
      if (db.objectStoreNames.contains(STORE_NAME)) {
        db.deleteObjectStore(STORE_NAME);
        console.log('[PoP] Migrated IndexedDB schema to new format with id key path');
      }
      
      // Create new store with 'id' as keyPath
      db.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
  });
}

export async function calculateJwkThumbprint(jwk: JsonWebKey): Promise<string> {
  let fields: Record<string, any>;

  if (jwk.kty === 'EC') {
    fields = {
      crv: jwk.crv,
      kty: jwk.kty,
      x: jwk.x,
      y: jwk.y,
    };
  } else if (jwk.kty === 'RSA') {
    fields = {
      e: jwk.e,
      kty: jwk.kty,
      n: jwk.n,
    };
  } else {
    throw new Error(`Unsupported key type: ${jwk.kty}`);
  }

  const json = JSON.stringify(fields, Object.keys(fields).sort());
  const encoder = new TextEncoder();
  const data = encoder.encode(json);
  const hash = await crypto.subtle.digest('SHA-256', data);

  return toBase64Url(new Uint8Array(hash));
}

export async function generatePopKeyPair(): Promise<PopKeyPair> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'ECDSA',
      namedCurve: 'P-256',
    },
    true,
    ['sign', 'verify']
  );

  const publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
  const jkt = await calculateJwkThumbprint(publicKeyJwk);

  return {
    privateKey: keyPair.privateKey,
    publicKey: keyPair.publicKey,
    jwk: publicKeyJwk,
    jkt,
  };
}

export async function storePopKeyPair(keyPair: PopKeyPair): Promise<void> {
  try {
    // Export private key to JWK for storage (allows recovery after page refresh)
    const privateKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.privateKey);
    
    const db = await getDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const storedKey: StoredPopKey & { id: string } = {
      id: POP_KEY_ID, // Use fixed ID so we can always find it
      jkt: keyPair.jkt,
      privateKeyJwk: privateKeyJwk as JsonWebKey,
      publicKeyJwk: keyPair.jwk,
      createdAt: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const request = store.put(storedKey);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.warn('[PoP] Failed to store key in IndexedDB:', error);
  }
}

export async function getStoredPopKey(jkt: string): Promise<StoredPopKey | null> {
  try {
    const db = await getDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.get(jkt);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  } catch (error) {
    console.warn('[PoP] Failed to retrieve key from IndexedDB:', error);
    return null;
  }
}

// Retrieve the stored PoP key pair from IndexedDB and restore CryptoKeys
async function getStoredPopKeyPair(): Promise<PopKeyPair | null> {
  try {
    const db = await getDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      // Query using the fixed ID
      const request = store.get(POP_KEY_ID);
      request.onerror = () => {
        console.warn('[PoP] IndexedDB query error:', request.error);
        reject(request.error);
      };
      request.onsuccess = async () => {
        const stored = request.result as (StoredPopKey & { id: string }) | undefined;
        
        if (!stored) {
          console.log('[PoP] No stored PoP key found in IndexedDB (ID: ' + POP_KEY_ID + ')');
          resolve(null);
          return;
        }
        
        console.log('[PoP] Found stored PoP key in IndexedDB:', {
          id: stored.id,
          jkt: stored.jkt?.substring(0, 10) + '...',
          hasPrivateKeyJwk: !!stored.privateKeyJwk,
          hasPublicKeyJwk: !!stored.publicKeyJwk,
          createdAt: new Date(stored.createdAt).toISOString(),
        });
        
        if (!stored.privateKeyJwk || !stored.publicKeyJwk) {
          console.warn('[PoP] Stored key missing private or public JWK');
          resolve(null);
          return;
        }
        
        try {
          // Import the CryptoKeys from stored JWK (restores them after page refresh)
          const privateKey = await crypto.subtle.importKey(
            'jwk',
            stored.privateKeyJwk,
            { name: 'ECDSA', namedCurve: 'P-256' },
            true,
            ['sign']
          );
          
          const publicKey = await crypto.subtle.importKey(
            'jwk',
            stored.publicKeyJwk,
            { name: 'ECDSA', namedCurve: 'P-256' },
            true,
            ['verify']
          );
          
          const keyPair: PopKeyPair = {
            privateKey,
            publicKey,
            jwk: stored.publicKeyJwk,
            jkt: stored.jkt,
          };
          
          console.log(`[PoP] ✓ Successfully restored PoP key pair from IndexedDB (JKT: ${stored.jkt.substring(0, 10)}...)`);
          resolve(keyPair);
        } catch (importError) {
          console.warn('[PoP] Failed to import stored key pair from JWK:', importError);
          resolve(null);
        }
      };
    });
  } catch (error) {
    console.warn('[PoP] Failed to retrieve stored key pair from IndexedDB:', error);
    return null;
  }
}

let sessionPopKeyPair: PopKeyPair | null = null;

export async function getOrCreatePopKeyPair(): Promise<PopKeyPair> {
  // 1. Check session cache first (fastest)
  if (sessionPopKeyPair) {
    console.log('[PoP] ✓ Returning cached PoP key pair from session memory (JKT: ' + sessionPopKeyPair.jkt.substring(0, 10) + '...)');
    return sessionPopKeyPair;
  }

  try {
    console.log('[PoP] Session cache miss. Attempting to restore from IndexedDB...');
    
    // 2. Try to retrieve from IndexedDB (survives page refresh)
    const storedKeyPair = await getStoredPopKeyPair();
    if (storedKeyPair) {
      sessionPopKeyPair = storedKeyPair;
      console.log('[PoP] ✓ Using restored PoP key pair from IndexedDB');
      return sessionPopKeyPair;
    }

    // 3. No stored key found, generate a new one
    console.log('[PoP] No stored key in IndexedDB. Generating new PoP key pair...');
    sessionPopKeyPair = await generatePopKeyPair();
    console.log('[PoP] Generated new key with JKT: ' + sessionPopKeyPair.jkt.substring(0, 10) + '...');
    await storePopKeyPair(sessionPopKeyPair);
    console.log('[PoP] ✓ New key pair stored in IndexedDB');
    return sessionPopKeyPair;
  } catch (error) {
    console.error('[PoP] FAILED to get or create PoP key pair:', error);
    throw error;
  }
}

export async function signWithPopKey(keyPair: PopKeyPair, data: Uint8Array | ArrayBuffer): Promise<string> {
  const dataBuffer = (data instanceof Uint8Array ? data.buffer : data) as ArrayBuffer;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keyPair.privateKey, dataBuffer);
  return toBase64Url(new Uint8Array(signature));
}

export function createPopConfirmationClaim(jkt: string): Record<string, string> {
  return { jkt };
}

export function hasPopConfirmation(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !!payload.cnf?.jkt;
  } catch {
    return false;
  }
}

export async function clearStoredPopKeys(): Promise<void> {
  try {
    const db = await getDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        sessionPopKeyPair = null;
        resolve();
      };
    });
  } catch (error) {
    console.warn('[PoP] Failed to clear keys:', error);
  }
}
