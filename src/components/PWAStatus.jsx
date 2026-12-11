import React, { useEffect, useState } from 'react';

/**
 * Estado del PWA:
 *  - Botón "Instalar app" cuando el navegador permite instalar (Chrome/Edge/Android).
 *  - Aviso "Sin conexión" cuando no hay internet (se siguen viendo mapa y lugares guardados).
 */
export default function PWAStatus() {
  const [installEvent, setInstallEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [synced, setSynced] = useState(0);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [isAuthPage, setIsAuthPage] = useState(() => {
    const route = window.location.hash.slice(1).split('?')[0];
    return ['login', 'register', 'forgot-password', 'reset-password'].includes(route);
  });

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    const onInstalled = () => setInstallEvent(null);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    const updateAuthPage = () => {
      const route = window.location.hash.slice(1).split('?')[0];
      setIsAuthPage(['login', 'register', 'forgot-password', 'reset-password'].includes(route));
    };

    // El Service Worker avisa cuando reenvió cambios hechos sin conexión (Background Sync).
    const onSwMessage = (e) => {
      if (e.data?.type === 'SYNC_REPLAYED') {
        setSynced(e.data.count || 1);
        setTimeout(() => setSynced(0), 4000);
      }
    };
    navigator.serviceWorker?.addEventListener('message', onSwMessage);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    window.addEventListener('hashchange', updateAuthPage);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', onSwMessage);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('hashchange', updateAuthPage);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  return (
    <>
      {!online && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-[3000] flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center justify-center gap-2 rounded-xl bg-black/90 px-4 py-3 text-center text-xs font-bold text-white shadow-xl backdrop-blur-md"
        >
          <span className="material-symbols-outlined text-[16px] text-yellow-400">cloud_off</span>
          Modo offline — mostrando lo último guardado
        </div>
      )}

      {synced > 0 && (
        <div role="status" className="fixed top-3 left-1/2 -translate-x-1/2 z-[3000] flex items-center gap-2 rounded-xl bg-black/85 text-white text-xs font-bold px-4 py-2 backdrop-blur-md">
          <span className="material-symbols-outlined text-[16px] text-green-400">cloud_done</span>
          {synced === 1 ? 'Se sincronizó 1 cambio pendiente' : `Se sincronizaron ${synced} cambios pendientes`}
        </div>
      )}

      {installEvent && !dismissed && !isAuthPage && (
        <div className={`fixed left-1/2 z-[3000] flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-outline-variant/50 bg-surface-container-lowest/90 py-2 pl-3 pr-2 shadow-2xl backdrop-blur-xl ${online ? 'bottom-5' : 'bottom-20'}`}>
          <span className="material-symbols-outlined text-yellow-500">install_mobile</span>
          <span className="text-[11px] sm:text-xs font-bold text-on-surface">Instala TraveXperience</span>
          <button
            onClick={install}
            className="px-4 py-2 rounded-xl bg-yellow-500 text-black text-xs font-bold border-none cursor-pointer hover:bg-yellow-400 active:scale-95 transition"
          >
            Instalar
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full bg-transparent border-none cursor-pointer text-on-surface-variant hover:bg-surface-container-high flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
    </>
  );
}
