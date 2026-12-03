import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { idbGet, idbSet, idbDelete, idbKeys } from '../lib/idb.js';

describe('lib/idb (IndexedDB)', () => {
  it('guarda y lee objetos', async () => {
    await idbSet('osm:1', { savedAt: 1, elements: [{ id: 1 }] });
    expect(await idbGet('osm:1')).toEqual({ savedAt: 1, elements: [{ id: 1 }] });
  });
  it('devuelve null si la clave no existe', async () => {
    expect(await idbGet('no-existe')).toBeNull();
  });
  it('lista claves por prefijo', async () => {
    await idbSet('a:1', 1);
    await idbSet('a:2', 2);
    await idbSet('b:1', 3);
    expect((await idbKeys('a:')).sort()).toEqual(['a:1', 'a:2']);
  });
  it('elimina claves', async () => {
    await idbSet('tmp', 1);
    await idbDelete('tmp');
    expect(await idbGet('tmp')).toBeNull();
  });
});
