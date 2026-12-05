import { beforeEach, describe, expect, it } from 'vitest';
import { lockBodyScroll } from '../hooks/modalScrollLock.js';

beforeEach(() => {
  document.body.style.overflow = 'auto';
  window.__openModalCount = 0;
  delete window.__previousModalOverflow;
});

describe('lockBodyScroll', () => {
  it('restores the original body overflow after overlapping modals close', () => {
    const releaseFirst = lockBodyScroll();
    const releaseSecond = lockBodyScroll();

    expect(document.body.style.overflow).toBe('hidden');

    releaseFirst();
    expect(document.body.style.overflow).toBe('hidden');

    releaseSecond();
    expect(document.body.style.overflow).toBe('auto');
    expect(window.__openModalCount).toBe(0);
  });
});
