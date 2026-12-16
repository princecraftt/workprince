import React from 'react';
import type { MediaAsset } from '../../types/cms';
import { MediaLibraryView } from './MediaLibraryView';

interface MediaPickerModalProps {
  open: boolean;
  defaultFolder?: string;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  defaultFolder = 'all',
  onClose,
  onSelect,
  onNotify,
}) => {
  if (!open) return null;

  return (
    <div
      className="adm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Choose or Upload Image"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="adm-modal">
        <div className="adm-modal-head">
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Select or Upload Image</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--adm-text-muted)' }}>
              Upload a new JPG/PNG/WEBP/SVG or pick an existing file from your library.
            </p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={onClose}>
            Close ✕
          </button>
        </div>

        <div className="adm-modal-body">
          <MediaLibraryView
            selectionMode
            defaultFolder={defaultFolder}
            onSelect={(asset) => {
              onSelect(asset);
              onClose();
            }}
            onNotify={onNotify}
          />
        </div>
      </div>
    </div>
  );
};
