import React from 'react';
import { createPortal } from 'react-dom';
import useModalScrollLock from '../hooks/useModalScrollLock.jsx';

function AvatarSourceSheet({ isOpen, onClose, onCamera, onGallery, uploading = false }) {
  useModalScrollLock(isOpen);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="w-full max-w-sm rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-source-title"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="avatar-source-title" className="text-lg font-bold text-on-surface">Cambiar foto de perfil</h2>
            <p className="mt-1 text-sm text-on-surface-variant">Elige cómo quieres actualizarla.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-on-surface-variant"
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCamera}
            disabled={uploading}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-outline-variant/50 bg-surface-container-low px-3 py-4 text-sm font-bold text-on-surface transition-colors hover:border-yellow-500 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-3xl text-yellow-500">photo_camera</span>
            Tomar foto
          </button>
          <button
            type="button"
            onClick={onGallery}
            disabled={uploading}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-outline-variant/50 bg-surface-container-low px-3 py-4 text-sm font-bold text-on-surface transition-colors hover:border-yellow-500 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-3xl text-yellow-500">photo_library</span>
            Galería
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}

export default AvatarSourceSheet;
