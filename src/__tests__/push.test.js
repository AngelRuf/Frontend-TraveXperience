import { describe, it, expect } from 'vitest';
import { urlBase64ToUint8Array, isPushSupported, getPushPermission } from '../services/pushService.js';

describe('pushService', () => {
  it('convierte una clave VAPID base64url a bytes', () => {
    const bytes = urlBase64ToUint8Array('AQAB'); // 0x01 0x00 0x01
    expect(Array.from(bytes)).toEqual([1, 0, 1]);
  });
  it('maneja base64url con - y _', () => {
    const bytes = urlBase64ToUint8Array('-_8'); // 0xFB 0xFF
    expect(Array.from(bytes)).toEqual([251, 255]);
  });
  it('en jsdom (sin PushManager) reporta no soportado', () => {
    expect(isPushSupported()).toBe(false);
    expect(getPushPermission()).toBe('unsupported');
  });
});
