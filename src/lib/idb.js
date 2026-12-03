/**
 * lib/idb.js — almacén clave/valor mínimo sobre IndexedDB.
 * Sin dependencias. Si IndexedDB no está disponible (modo privado en algunos
 * navegadores) usa un Map en memoria para que la app nunca se rompa.
 */
const DB_NAME = 'travexperience';
const STORE = 'kv';
const memory = new Map();
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB no disponible'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

async function run(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function idbGet(key) {
  try {
    const v = await run('readonly', (s) => s.get(key));
    return v === undefined ? null : v;
  } catch {
    return memory.has(key) ? memory.get(key) : null;
  }
}

export async function idbSet(key, value) {
  memory.set(key, value);
  try {
    await run('readwrite', (s) => s.put(value, key));
    return true;
  } catch {
    return false;
  }
}

export async function idbDelete(key) {
  memory.delete(key);
  try {
    await run('readwrite', (s) => s.delete(key));
  } catch { /* nada que borrar */ }
}

export async function idbKeys(prefix = '') {
  try {
    const keys = await run('readonly', (s) => s.getAllKeys());
    return keys.filter((k) => String(k).startsWith(prefix));
  } catch {
    return [...memory.keys()].filter((k) => String(k).startsWith(prefix));
  }
}
