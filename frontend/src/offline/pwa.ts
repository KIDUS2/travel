/** Registers the service worker so Teguwaz opens without a connection and can be installed on a phone. */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) {
    // In development, remove any service worker left by an earlier production build on this address:
    // otherwise it keeps serving the old app and only a hard reload shows the new code.
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      if (!regs.length) return;
      void Promise.all(regs.map((r) => r.unregister()))
        .then(() => (window.caches ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))) : undefined))
        .then(() => window.location.reload());
    });
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) => console.warn('Service worker not registered', e));
  });
}

/** Removes cached memories from this device, e.g. on sign-out. */
export async function clearOfflineData() {
  navigator.serviceWorker?.controller?.postMessage('clear-data');
  try { indexedDB.deleteDatabase('teguwaz-offline'); } catch { /* ignore */ }
  try { localStorage.removeItem(LAST_USER_KEY); } catch { /* ignore */ }
}

export const LAST_USER_KEY = 'teguwaz.lastUser';
