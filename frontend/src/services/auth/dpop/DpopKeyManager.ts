import { calculateJwkThumbprint } from '@/services/auth/pop/PopKeyManager.js';

const DB_NAME = 'limas-dpop-keys';
const DB_VERSION = 1;
const STORE_NAME = 'keys';

function toBase64Url(data: Uint8Array | ArrayBuffer): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
  });
}

export interface DPoPKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  jwk: JsonWebKey;
  jkt: string;
}

async function importKeyPairFromJwk(privateJwk: JsonWebKey, publicJwk: JsonWebKey): Promise<DPoPKeyPair> {
  const priv = await crypto.subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const pub = await crypto.subtle.importKey('jwk', publicJwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['verify']);
  const jkt = await calculateJwkThumbprint(publicJwk);
  return { privateKey: priv, publicKey: pub, jwk: publicJwk, jkt };
}

export async function storeDpopKeyPair(privateJwk: JsonWebKey, publicJwk: JsonWebKey): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_NAME], 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const entry = { id: 'dpop', privateJwk, publicJwk, createdAt: Date.now() };
    return new Promise((resolve, reject) => {
      const req = store.put(entry);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('[DPoP] Failed to store key pair:', e);
  }
}

export async function getStoredDpopKeyPair(): Promise<DPoPKeyPair | null> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_NAME], 'readonly');
    const store = tx.objectStore(STORE_NAME);
    return new Promise((resolve, reject) => {
      const req = store.get('dpop');
      req.onsuccess = async () => {
        const val = req.result;
        if (!val) return resolve(null);
        try {
          const kp = await importKeyPairFromJwk(val.privateJwk, val.publicJwk);
          resolve(kp);
        } catch (e) {
          console.warn('[DPoP] Failed to import stored key pair:', e);
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('[DPoP] getStoredDpopKeyPair error:', e);
    return null;
  }
}

export async function generateAndStoreDpopKeyPair(): Promise<DPoPKeyPair> {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const publicJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const privateJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  await storeDpopKeyPair(privateJwk as JsonWebKey, publicJwk as JsonWebKey);
  const jkt = await calculateJwkThumbprint(publicJwk as JsonWebKey);
  return { privateKey: kp.privateKey, publicKey: kp.publicKey, jwk: publicJwk as JsonWebKey, jkt };
}

let sessionKeyPair: DPoPKeyPair | null = null;

export async function getOrCreateDpopKeyPair(): Promise<DPoPKeyPair> {
  if (sessionKeyPair) return sessionKeyPair;
  const stored = await getStoredDpopKeyPair();
  if (stored) { sessionKeyPair = stored; return sessionKeyPair; }
  sessionKeyPair = await generateAndStoreDpopKeyPair();
  return sessionKeyPair;
}
