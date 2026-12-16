import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MediaAsset } from '../../types/cms';
import { adminApi } from '../../lib/adminApi';
import { resolveAssetUrl } from '../../lib/assetUrl';
import { OptimizedImageResult, prepareAndOptimizeImage } from '../../lib/imageOptimizer';

const STANDARD_FOLDERS = ['hero', 'projects', 'about', 'b-roll', 'playground', 'general'];

interface StagedUpload extends OptimizedImageResult {
  localId: string;
}

interface MediaLibraryViewProps {
  selectionMode?: boolean;
  defaultFolder?: string;
  onSelect?: (asset: MediaAsset) => void;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({
  selectionMode = false,
  defaultFolder = 'all',
  onSelect,
  onNotify,
}) => {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [folders, setFolders] = useState<Array<{ folder: string; count: number }>>([]);
  const [activeFolder, setActiveFolder] = useState<string>(defaultFolder);
  const [uploadFolder, setUploadFolder] = useState<string>(
    defaultFolder === 'all' ? 'general' : defaultFolder,
  );
  const [customFolderInput, setCustomFolderInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [staged, setStaged] = useState<StagedUpload[]>([]);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listMedia('all');
      setItems(res.items);
      setFolders(res.folders);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Failed to load media library', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const allFolderNames = useMemo(() => {
    const set = new Set<string>(STANDARD_FOLDERS);
    for (const f of folders) set.add(f.folder);
    if (uploadFolder) set.add(uploadFolder);
    return Array.from(set).sort();
  }, [folders, uploadFolder]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFolder !== 'all' && item.folder !== activeFolder) return false;
      if (!q) return true;
      return (
        item.original_name.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [items, activeFolder, search]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const next: StagedUpload[] = [];
    for (const file of Array.from(fileList)) {
      try {
        const optimized = await prepareAndOptimizeImage(file, 2000);
        next.push({
          ...optimized,
          localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        });
      } catch (err) {
        onNotify?.(
          err instanceof Error ? err.message : `Could not process ${file.name}`,
          'error',
        );
      }
    }
    if (next.length === 0) return;

    // In selectionMode (inside a section editor picker), upload single chosen image immediately
    // so the user never leaves it stuck un-uploaded in staging.
    if (selectionMode && next.length === 1 && onSelect) {
      const targetFolder =
        customFolderInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') ||
        uploadFolder ||
        'general';
      setUploading(true);
      try {
        const s = next[0];
        const res = await adminApi.uploadMedia({
          filename: s.filename,
          mimeType: s.mimeType,
          dataBase64: s.dataBase64,
          folder: targetFolder,
          width: s.width,
          height: s.height,
        });
        await loadMedia();
        onNotify?.(`Uploaded & selected ${s.filename}`, 'success');
        onSelect(res.asset);
        return;
      } catch (err) {
        onNotify?.(err instanceof Error ? err.message : 'Upload failed', 'error');
      } finally {
        setUploading(false);
      }
    }

    setStaged((prev) => [...prev, ...next]);
  };

  const commitUploads = async () => {
    if (staged.length === 0) return;
    const targetFolder =
      (customFolderInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || uploadFolder) ||
      'general';

    setUploading(true);
    let uploadedCount = 0;
    let lastAsset: MediaAsset | null = null;
    try {
      for (const s of staged) {
        const res = await adminApi.uploadMedia({
          filename: s.filename,
          mimeType: s.mimeType,
          dataBase64: s.dataBase64,
          folder: targetFolder,
          width: s.width,
          height: s.height,
        });
        lastAsset = res.asset;
        uploadedCount += 1;
      }
      setStaged([]);
      setCustomFolderInput('');
      setActiveFolder(targetFolder);
      await loadMedia();
      onNotify?.(
        `Uploaded ${uploadedCount} optimized image${uploadedCount > 1 ? 's' : ''} to /${targetFolder}`,
        'success',
      );
      if (selectionMode && lastAsset && onSelect) {
        onSelect(lastAsset);
      }
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleMoveFolder = async (id: string, folder: string) => {
    try {
      await adminApi.moveMedia(id, folder);
      await loadMedia();
      onNotify?.(`Moved asset to /${folder}`, 'success');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Could not move file', 'error');
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    if (!window.confirm(`Delete "${asset.original_name}" permanently?`)) return;
    try {
      await adminApi.deleteMedia(asset.id);
      await loadMedia();
      onNotify?.(`Deleted ${asset.original_name}`, 'info');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      onNotify?.('Clipboard permission denied', 'error');
    }
  };

  return (
    <div>
      {/* Drag-and-Drop Uploader */}
      <div
        className={`adm-dropzone${dragOver ? ' is-dragover' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFilesSelected(e.dataTransfer.files);
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
        />
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
          Drag & drop images here, or browse your device
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--adm-text-muted)', marginBottom: 14 }}>
          Supports JPG, PNG, WEBP, and SVG · Automatically optimized while keeping aspect ratio & transparency
        </div>
        <button
          type="button"
          className="adm-btn adm-btn-primary"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? 'Optimizing & Uploading…' : 'Choose Images from Device'}
        </button>
      </div>

      {/* Staged Preview Before Publishing/Uploading */}
      {staged.length > 0 && (
        <div className="adm-card" style={{ marginTop: 14, borderColor: 'var(--adm-accent)' }}>
          <div className="adm-card-head">
            <div>
              <h3 className="adm-card-title">Preview Before Upload ({staged.length})</h3>
              <p className="adm-card-sub">
                Review image dimensions, compression savings, and destination folder.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                aria-label="Target folder"
                className="adm-select"
                style={{ width: 150 }}
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value)}
              >
                {allFolderNames.map((f) => (
                  <option key={f} value={f}>
                    /{f}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="adm-input"
                style={{ width: 150 }}
                placeholder="Or new folder…"
                value={customFolderInput}
                onChange={(e) => setCustomFolderInput(e.target.value)}
              />
              <button
                type="button"
                className="adm-btn"
                onClick={() => setStaged([])}
                disabled={uploading}
              >
                Clear
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-success"
                onClick={() => void commitUploads()}
                disabled={uploading}
              >
                {uploading ? 'Uploading…' : `Upload ${staged.length} Asset${staged.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </div>

          <div className="adm-media-grid">
            {staged.map((s) => (
              <div key={s.localId} className="adm-media-tile">
                <div className="adm-media-thumb">
                  <img src={s.previewUrl} alt={s.filename} />
                </div>
                <div className="adm-media-body">
                  <div className="adm-media-name" title={s.filename}>
                    {s.filename}
                  </div>
                  <div style={{ color: 'var(--adm-text-muted)', fontSize: 11.5 }}>
                    {s.width} × {s.height}px
                  </div>
                  <div style={{ color: 'var(--adm-success)', fontSize: 11.5, fontWeight: 600 }}>
                    {formatBytes(s.originalBytes)} → {formatBytes(s.optimizedBytes)}
                  </div>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    onClick={() => setStaged((prev) => prev.filter((x) => x.localId !== s.localId))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          margin: '16px 0 12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`adm-btn adm-btn-sm${activeFolder === 'all' ? ' adm-btn-primary' : ''}`}
            onClick={() => setActiveFolder('all')}
          >
            All ({items.length})
          </button>
          {folders.map((f) => (
            <button
              key={f.folder}
              type="button"
              className={`adm-btn adm-btn-sm${activeFolder === f.folder ? ' adm-btn-primary' : ''}`}
              onClick={() => setActiveFolder(f.folder)}
            >
              /{f.folder} ({f.count})
            </button>
          ))}
        </div>

        <input
          type="search"
          className="adm-input"
          style={{ width: 230 }}
          placeholder="Search filename or folder…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Media Grid */}
      {loading ? (
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--adm-text-muted)' }}>
          Loading media assets…
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="adm-card" style={{ textAlign: 'center', color: 'var(--adm-text-muted)' }}>
          No media assets in this folder yet. Drag & drop images above to upload.
        </div>
      ) : (
        <div className="adm-media-grid">
          {filteredItems.map((asset) => (
            <div key={asset.id} className="adm-media-tile">
              <div className="adm-media-thumb">
                <img src={resolveAssetUrl(asset.url)} alt={asset.original_name} loading="lazy" />
              </div>
              <div className="adm-media-body">
                <div className="adm-media-name" title={asset.original_name}>
                  {asset.original_name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>
                  /{asset.folder} · {formatBytes(asset.size_bytes)}
                  {asset.width > 0 ? ` · ${asset.width}×${asset.height}` : ''}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                  {selectionMode && onSelect && (
                    <button
                      type="button"
                      className="adm-btn adm-btn-primary adm-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onSelect(asset)}
                    >
                      Use Image
                    </button>
                  )}

                  {!selectionMode && (
                    <select
                      aria-label={`Move ${asset.original_name} to folder`}
                      className="adm-select"
                      style={{ padding: '4px 6px', fontSize: 11.5, flex: 1 }}
                      value={asset.folder}
                      onChange={(e) => void handleMoveFolder(asset.id, e.target.value)}
                    >
                      {allFolderNames.map((f) => (
                        <option key={f} value={f}>
                          /{f}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    onClick={() => void copyUrl(asset)}
                    title="Copy URL"
                  >
                    {copiedId === asset.id ? 'Copied' : 'Copy'}
                  </button>

                  {!selectionMode && (
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => void handleDelete(asset)}
                      title="Delete asset"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
