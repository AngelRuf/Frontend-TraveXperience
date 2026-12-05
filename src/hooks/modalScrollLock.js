export function lockBodyScroll() {
  if (typeof document === 'undefined') return () => {};

  const activeLocks = window.__openModalCount || 0;
  if (activeLocks === 0) {
    window.__previousModalOverflow = document.body.style.overflow;
  }
  window.__openModalCount = activeLocks + 1;
  document.body.style.overflow = 'hidden';

  let released = false;
  return () => {
    if (released) return;
    released = true;

    const remainingLocks = Math.max(0, (window.__openModalCount || 1) - 1);
    window.__openModalCount = remainingLocks;
    if (remainingLocks === 0) {
      document.body.style.overflow = window.__previousModalOverflow || '';
      delete window.__previousModalOverflow;
    }
  };
}
