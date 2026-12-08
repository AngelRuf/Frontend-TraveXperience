import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useModalScrollLock from '../hooks/useModalScrollLock.jsx';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function AvatarCropper({ file, imageUrl, onCancel, onCrop }) {
  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const [imageSize, setImageSize] = useState(null);
  const [frameSize, setFrameSize] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isCropping, setIsCropping] = useState(false);
  const [cropError, setCropError] = useState('');

  useModalScrollLock(true);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setFrameSize(frame.clientWidth));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const scale = imageSize && frameSize
    ? Math.max(frameSize / imageSize.width, frameSize / imageSize.height) * zoom
    : 1;
  const displayedWidth = imageSize ? imageSize.width * scale : 0;
  const displayedHeight = imageSize ? imageSize.height * scale : 0;
  const maxOffsetX = Math.max(0, (displayedWidth - frameSize) / 2);
  const maxOffsetY = Math.max(0, (displayedHeight - frameSize) / 2);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current) return;
    const drag = dragRef.current;
    setOffset({
      x: clamp(drag.offsetX + event.clientX - drag.pointerX, -maxOffsetX, maxOffsetX),
      y: clamp(drag.offsetY + event.clientY - drag.pointerY, -maxOffsetY, maxOffsetY),
    });
  };

  const stopDragging = () => {
    dragRef.current = null;
  };

  const createCroppedFile = async () => {
    const image = new Image();
    image.src = imageUrl;
    await image.decode();

    const size = frameRef.current?.clientWidth || frameSize;
    if (!size) throw new Error('No se pudo preparar el recorte de la imagen.');

    const imageScale = Math.max(size / image.naturalWidth, size / image.naturalHeight) * zoom;
    const sourceSize = size / imageScale;
    const imageLeft = (size - image.naturalWidth * imageScale) / 2 + offset.x;
    const imageTop = (size - image.naturalHeight * imageScale) / 2 + offset.y;
    const sourceX = clamp(-imageLeft / imageScale, 0, image.naturalWidth - sourceSize);
    const sourceY = clamp(-imageTop / imageScale, 0, image.naturalHeight - sourceSize);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Tu navegador no pudo procesar la imagen.');
    context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, 512, 512);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('No se pudo generar la imagen recortada.'))),
        'image/jpeg',
        0.92
      );
    });
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'foto-perfil';
    return new File([blob], `${baseName}-recortada.jpg`, { type: 'image/jpeg' });
  };

  const handleCrop = async () => {
    setCropError('');
    setIsCropping(true);
    try {
      await onCrop(await createCroppedFile());
      onCancel();
    } catch (error) {
      setCropError(error instanceof Error ? error.message : 'No se pudo guardar la foto recortada.');
    } finally {
      setIsCropping(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" role="presentation">
      <section
        className="my-auto w-full max-w-md rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-2xl sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-crop-title"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="avatar-crop-title" className="text-xl font-bold text-on-surface">Ajusta tu foto</h2>
            <p className="mt-1 text-sm text-on-surface-variant">Arrastra la imagen y ajusta el zoom antes de guardarla.</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isCropping}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-50"
            aria-label="Cancelar recorte"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div
          ref={frameRef}
          className="relative mx-auto aspect-square w-[min(80vw,320px)] touch-none overflow-hidden rounded-full bg-surface-container-high"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          aria-label="Área de recorte circular"
        >
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              draggable="false"
              onLoad={(event) => {
                setFrameSize(frameRef.current?.clientWidth || 0);
                setImageSize({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                });
              }}
              onError={() => setCropError('No se pudo abrir esta imagen. Elige otro archivo.')}
              className="pointer-events-none absolute left-1/2 top-1/2 max-h-none max-w-none select-none"
              style={{
                width: `${displayedWidth}px`,
                height: `${displayedHeight}px`,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          )}
        </div>

        <label className="mt-5 flex flex-col gap-2 text-sm font-semibold text-on-surface">
          Zoom
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(event) => {
              setZoom(Number(event.target.value));
              setOffset({ x: 0, y: 0 });
            }}
            aria-label="Zoom de la foto"
            className="w-full accent-yellow-500"
          />
        </label>

        {cropError && <p className="mt-3 text-sm font-semibold text-error" role="alert">{cropError}</p>}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isCropping}
            className="rounded-xl border border-outline-variant/60 px-5 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleCrop}
            disabled={isCropping || !imageSize}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-500 px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCropping && <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>}
            Recortar y guardar
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}

export default AvatarCropper;
