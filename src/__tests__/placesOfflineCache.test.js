import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../services/apiClient.js';
import { getNearbyHotels, getNearbyPlaces } from '../services/placesService.js';
import { idbDelete, idbKeys } from '../lib/idb.js';

const CACHE_PREFIX = 'trave_nearby_v1:';

afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all((await idbKeys(CACHE_PREFIX)).map((key) => idbDelete(key)));
});

describe('offline places cache', () => {
  it('returns the last saved places and hotels when their requests fail', async () => {
    const apiGet = vi.spyOn(api, 'get');
    apiGet
      .mockResolvedValueOnce([{ _id: 'place-1', name: 'Cascada guardada', lat: 20.28, lng: -97.95 }])
      .mockResolvedValueOnce([{ _id: 'hotel-1', name: 'Hotel guardado', lat: 20.28, lng: -97.95 }]);

    await getNearbyPlaces({ lat: 20.28, lng: -97.95 });
    await getNearbyHotels({ lat: 20.28, lng: -97.95 });

    apiGet.mockRejectedValue(new TypeError('Failed to fetch'));
    const [places, hotels] = await Promise.all([
      getNearbyPlaces({ lat: 20.17, lng: -98.05 }),
      getNearbyHotels({ lat: 20.17, lng: -98.05 }),
    ]);

    expect(places.map((place) => place.title)).toEqual(['Cascada guardada']);
    expect(hotels.map((hotel) => hotel.title)).toEqual(['Hotel guardado']);
  });

  it('keeps network errors explicit when no saved catalog exists', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(getNearbyPlaces({ lat: 20.28, lng: -97.95 })).rejects.toThrow('Failed to fetch');
  });
});
