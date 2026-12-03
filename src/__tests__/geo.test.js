import { describe, it, expect } from 'vitest';
import { haversineDistance, formatDistance } from '../utils/geo.js';

describe('haversineDistance', () => {
  it('es 0 entre el mismo punto', () => {
    expect(haversineDistance(20.27, -97.96, 20.27, -97.96)).toBeCloseTo(0, 5);
  });
  it('Xicotepec -> Huauchinango ronda los 20-30 km', () => {
    const m = haversineDistance(20.2753, -97.9588, 20.1771, -98.0527);
    expect(m).toBeGreaterThan(10000);
    expect(m).toBeLessThan(30000);
  });
  it('devuelve null con coordenadas inválidas', () => {
    expect(haversineDistance('a', 1, 2, 3)).toBeNull();
    expect(haversineDistance(undefined, 1, 2, 3)).toBeNull();
  });
});

describe('formatDistance', () => {
  it('usa metros bajo 1 km y km a partir de 1 km', () => {
    expect(formatDistance(850)).toBe('850 m');
    expect(formatDistance(1500)).toBe('1.5 km');
  });
  it('devuelve cadena vacía sin dato', () => {
    expect(formatDistance(null)).toBe('');
    expect(formatDistance(undefined)).toBe('');
    expect(formatDistance('x')).toBe('');
  });
});
