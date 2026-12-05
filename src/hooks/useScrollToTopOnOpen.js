import { useEffect } from 'react';
import { lockBodyScroll } from './modalScrollLock.js';

/**
 * Antes, si el usuario abría un modal (agregar, editar, confirmar borrado, etc.)
 * estando a la mitad o al final de una página larga, el modal se quedaba fuera
 * de la vista porque la página no se movía — pasaba sobre todo en las pestañas
 * de Admin, que son formularios largos. Este hook sube la página al tope en
 * cuanto `isOpen` se vuelve verdadero, para que el modal (que siempre se
 * renderiza fijo arriba) quede visible de inmediato sin que el usuario tenga
 * que desplazarse manualmente. También bloquea el scroll del fondo mientras
 * el modal está abierto (mismo patrón que ya usaba el modal de Seguridad),
 * para que no se pueda desplazar la página detrás del overlay.
 *
 * Uso: useScrollToTopOnOpen(modalOpen); // o !!deleteTarget, activeModal === 'x', etc.
 */
export default function useScrollToTopOnOpen(isOpen) {
  useEffect(() => {
    if (!isOpen) return undefined;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return lockBodyScroll();
  }, [isOpen]);
}
