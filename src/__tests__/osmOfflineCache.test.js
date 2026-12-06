import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { idbDelete, idbKeys } from '../lib/idb.js';
import { getTouristPlaces } from '../services/osmService.js';

const CACHE_PREFIX = 'trave_osm_pois_v1:';

afterEach(async () => {
  vi.unstubAllGlobals();
  await Promise.all((await idbKeys(CACHE_PREFIX)).map((key) => idbDelete(key)));
});

describe('offline OSM places cache', () => {
  it('shows the last saved attractions if Overpass fails at a new location', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          elements: [{
            type: 'node',
            id: 1,
            lat: 20.28,
            lon: -97.95,
            tags: { name: 'Mirador guardado', tourism: 'viewpoint' },
          }],
        }),
      })
      .mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    await getTouristPlaces({ lat: 20.2822, lng: -97.9497 });
    const offlinePlaces = await getTouristPlaces({ lat: 20.174, lng: -98.053 });

    expect(offlinePlaces.map((place) => place.title)).toEqual(['Mirador guardado']);
  });
});
