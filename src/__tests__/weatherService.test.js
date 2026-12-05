import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../services/apiClient.js';
import { getWeather } from '../services/weatherService.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getWeather', () => {
  it('detecta neblina por el código meteorológico aunque falte el campo fog', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      weather: { temperature: 12, description: 'neblina', icon: '50d' },
    });

    await expect(getWeather({ lat: 20, lng: -97 })).resolves.toMatchObject({
      fog: true,
      icon: 'foggy',
      humidity: null,
    });
  });

  it('distingue una condición sin neblina de un reporte ausente', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      weather: { temperature: 14, description: 'cielo claro', icon: '01n', fog: false },
    });

    await expect(getWeather({ lat: 20, lng: -97 })).resolves.toMatchObject({ fog: false });
  });
});
