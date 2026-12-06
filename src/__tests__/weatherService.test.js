import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../services/apiClient.js';
import { getWeather, getWeatherForecast } from '../services/weatherService.js';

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

  describe('getWeatherForecast', () => {
    it('normalizes the forecast response fields used by the page', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        forecast: [{
          date: '2026-12-07',
          minTemperature: 11,
          maxTemperature: 19,
          description: 'lluvia ligera',
          rainProbability: 65,
          icon: '10d',
        }],
      });

      await expect(getWeatherForecast({ lat: 20.28, lng: -97.95 })).resolves.toEqual([
        {
          date: '2026-12-07',
          minTemperature: 11,
          maxTemperature: 19,
          description: 'lluvia ligera',
          rainProbability: 65,
          icon: 'rainy',
        },
      ]);
    });

    it('supports the legacy tempMin/tempMax fields', async () => {
      vi.spyOn(api, 'get').mockResolvedValue([{
        date: '2026-12-07',
        tempMin: 10,
        tempMax: 18,
      }]);

      await expect(getWeatherForecast({ lat: 20, lng: -97 })).resolves.toMatchObject([
        { minTemperature: 10, maxTemperature: 18 },
      ]);
    });

    it('preserves the stale marker from the forecast response', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        stale: true,
        forecast: [{ date: '2026-12-07', minTemperature: 10, maxTemperature: 18 }],
      });

      await expect(getWeatherForecast({ lat: 20, lng: -97 })).resolves.toMatchObject([
        { minTemperature: 10, maxTemperature: 18, stale: true },
      ]);
    });
  });

  it('distingue una condición sin neblina de un reporte ausente', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      weather: { temperature: 14, description: 'cielo claro', icon: '01n', fog: false },
    });

    await expect(getWeather({ lat: 20, lng: -97 })).resolves.toMatchObject({ fog: false });
  });
});
