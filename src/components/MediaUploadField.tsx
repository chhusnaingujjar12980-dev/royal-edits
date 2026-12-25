import { memo, useRef, useState } from 'react';
import { AlertCircle, Check, Film, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { formatFileSize, MAX_UPLOAD_FILES } from '../utils/royalLogic';

export type MediaItemStatus = 'ready' | 'uploading' | 'uploaded' | 'error';

export interface SelectedMediaItem {
  id: string;
  file: File;
  kind: 'image' | 'video';
  previewUrl?: string;
  status: MediaItemStatus;
  progress: number;
  uploadedUrl?: string;
  error?: string;
}

interface MediaUploadFieldProps {
  items: SelectedMediaItem[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveItem: (id: string) => void;
  uploadError: string | null;
  cloudConfigured: boolean;
  disabled?: boolean;
}

function MediaUploadFieldInner({
  items,
  onAddFiles,
  onRemoveItem,
  uploadError,
  cloudConfigured,
  disabled = false,
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [brokenPreviews, setBrokenPreviews] = useState<Record<string, boolean>>({});

  const handleOpenPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onAddFiles(e.target.files);
    // Reset value so re-selecting the same file still fires onChange
    e.target.value = '';
  };

  const atLimit = items.length >= MAX_UPLOAD_FILES;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-[#D7D1C5]">
          Videos or Photos <span className="text-[#8E887B]">(Optional)</span>
        </span>
        {items.length > 0 && (
          <span className="font-mono tabular-nums text-[11px] text-[#EDD27B]">
            {items.length}/{MAX_UPLOAD_FILES} selected
          </span>
        )}
      </div>

      {/* Native file picker accepting gallery photos & videos on Android and iPhone */}
      <input
        ref={inputRef}
        id="inquiry-media-upload"
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={handleInputChange}
        disabled={disabled || atLimit}
        className="sr-only"
      />

      <button
        type="button"
        onClick={handleOpenPicker}
        disabled={disabled || atLimit}
        className="w-full min-h-[68px] px-4 py-3.5 rounded-md bg-[#0D0D11] border border-dashed border-[#D4AF37]/40 hover:border-[#EDD27B] hover:bg-[#12110E] text-[#F5F1E8] transition-colors flex flex-col items-center justify-center gap-1 text-center disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-[14px] font-medium">
          <Upload className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <span>Upload Your Video or Photo</span>
        </span>
        <span className="text-[12px] text-[#A9A295]">
          {atLimit ? 'Max 10 files added' : 'Select multiple from gallery · up to 100 MB each'}
        </span>
      </button>

      {uploadError && (
        <p className="text-[12px] text-[#F29B7E] flex items-start gap-1.5" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{uploadError}</span>
        </p>
      )}

      {items.length > 0 && (
        <ul className="space-y-2 pt-1" aria-label="Selected videos and photos">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-md bg-[#0D0D11] border border-white/10 p-3 space-y-2"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded overflow-hidden bg-[#17171F] border border-white/8 shrink-0 flex items-center justify-center">
                  {item.kind === 'image' && item.previewUrl && !brokenPreviews[item.id] ? (
                    <img
                      src={item.previewUrl}
                      alt=""
                      onError={() =>
                        setBrokenPreviews((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : item.kind === 'video' ? (
                    <Film className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-[13px] text-[#F5F1E8] truncate" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#A9A295]">
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {formatFileSize(item.file.size)}
                    </span>
                    {item.status === 'uploading' && (
                      <span className="inline-flex items-center gap-1 text-[#EDD27B] font-mono tabular-nums">
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        <span>Uploading {item.progress}%</span>
                      </span>
                    )}
                    {item.status === 'uploaded' && (
                      <span className="inline-flex items-center gap-1 text-[#EDD27B]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Uploaded</span>
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="text-[#F29B7E]">
                        {item.error ?? 'Upload failed'}
                      </span>
                    )}
                    {item.status === 'ready' && (
                      <span>
                        {cloudConfigured
                          ? 'Ready to upload on submit'
                          : 'Selected on device · attach in WhatsApp'}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  disabled={disabled && item.status === 'uploading'}
                  aria-label={`Remove ${item.file.name}`}
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-[#A9A295] hover:text-[#F5F1E8] hover:bg-white/6 transition-colors shrink-0 disabled:opacity-40 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {(item.status === 'uploading' || item.status === 'uploaded') && (
                <div
                  className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={item.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Upload progress for ${item.file.name}`}
                >
                  <div
                    className="h-full rounded-full bg-gold-metallic transition-[width] duration-150"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && !cloudConfigured && (
        <p className="text-[12px] leading-relaxed text-[#A9A295]">
          Online file storage isn&apos;t connected yet, so selected files remain on your device—please
          attach them directly in the WhatsApp chat after it opens.
        </p>
      )}
    </div>
  );
}

export const MediaUploadField = memo(MediaUploadFieldInner);
