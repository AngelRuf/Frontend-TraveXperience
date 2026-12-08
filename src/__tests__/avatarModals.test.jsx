import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AvatarCropper from '../components/AvatarCropper.jsx';
import AvatarSourceSheet from '../components/AvatarSourceSheet.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('avatar modals', () => {
  let root;
  let host;

  afterEach(() => {
    if (root) act(() => root.unmount());
    host?.remove();
    root = undefined;
    host = undefined;
    vi.restoreAllMocks();
  });

  it('renders the source chooser and cropper outside transformed page containers', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    host = document.createElement('div');
    const transformedPage = document.createElement('div');
    transformedPage.style.transform = 'translateY(0)';
    host.appendChild(transformedPage);
    document.body.appendChild(host);
    root = createRoot(transformedPage);

    act(() => {
      root.render(
        <>
          <AvatarSourceSheet isOpen onClose={() => {}} onCamera={() => {}} onGallery={() => {}} />
          <AvatarCropper
            file={new File(['image'], 'avatar.jpg', { type: 'image/jpeg' })}
            imageUrl="blob:avatar"
            onCancel={() => {}}
            onCrop={() => {}}
          />
        </>
      );
    });

    const sourceDialog = document.querySelector('#avatar-source-title').closest('[role="dialog"]');
    const cropDialog = document.querySelector('#avatar-crop-title').closest('[role="dialog"]');

    expect(sourceDialog.parentElement.parentElement).toBe(document.body);
    expect(cropDialog.parentElement.parentElement).toBe(document.body);
  });
});
