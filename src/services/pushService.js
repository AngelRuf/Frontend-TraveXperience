/**
 * services/pushService.js — suscripción a Web Push.
 * Requiere VITE_VAPID_PUBLIC_KEY y que el backend exponga
 *   POST /notifications/push-subscription  { subscription }
 *   DELETE /notifications/push-subscription { endpoint }
 * (si el backend aún no lo tiene, la suscripción local se revierte y se informa el error).
 */
import { api } from './apiClient';

const VAPID_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';

export const isPushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const isPushConfigured = () => Boolean(VAPID_KEY);

export const getPushPermission = () => (isPushSupported() ? Notification.permission : 'unsupported');

export function urlBase64ToUint8Array(base64) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export async function getCurrentSubscription() {
  if (!isPushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function enablePush() {
  if (!isPushSupported()) throw new Error('Este navegador no soporta notificaciones push.');
  if (!isPushConfigured()) throw new Error('Falta configurar VITE_VAPID_PUBLIC_KEY.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permiso de notificaciones denegado.');

  const reg = await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_KEY) }));
  try {
    await api.post('/notifications/push-subscription', { subscription: sub.toJSON() });
  } catch (err) {
    await sub.unsubscribe(); // sin registro en el servidor la suscripción no sirve
    throw err;
  }
  return sub;
}

export async function disablePush() {
  const sub = await getCurrentSubscription();
  if (!sub) return;
  try {
    await api.delete('/notifications/push-subscription', { body: { endpoint: sub.endpoint } });
  } catch { /* si el backend falla igual damos de baja localmente */ }
  await sub.unsubscribe();
}
