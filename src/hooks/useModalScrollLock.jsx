import { useEffect } from 'react';
import { lockBodyScroll } from './modalScrollLock.js';

export default function useModalScrollLock(isOpen) {
  useEffect(() => {
    if (!isOpen) return undefined;

    window.scrollTo({ top: 0, behavior: 'auto' });
    return lockBodyScroll();
  }, [isOpen]);
}
