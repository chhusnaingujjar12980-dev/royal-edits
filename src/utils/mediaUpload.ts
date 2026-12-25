import {
  isVerifiedCloudinaryUrl,
  validateCloudinaryConfig,
  type UploadedFileEntry,
} from './royalLogic';

function readCloudinaryConfig(): { cloudName: string; uploadPreset: string } {
  const cloudName = String(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ?? '').trim();
  const uploadPreset = String(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ?? '').trim();
  return { cloudName, uploadPreset };
}

export function isCloudUploadConfigured(): boolean {
  const { cloudName, uploadPreset } = readCloudinaryConfig();
  return validateCloudinaryConfig(cloudName, uploadPreset).valid;
}

export function uploadMediaFileToCloud(
  file: File,
  kind: 'image' | 'video',
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<UploadedFileEntry> {
  const { cloudName, uploadPreset } = readCloudinaryConfig();
  const config = validateCloudinaryConfig(cloudName, uploadPreset);

  if (!config.valid || !config.endpoint) {
    return Promise.reject(new Error('Cloud media storage is not configured yet.'));
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'royal-edits-inquiries');

    const handleAbort = () => {
      xhr.abort();
      reject(new Error('Upload cancelled.'));
    };

    if (signal) {
      if (signal.aborted) {
        reject(new Error('Upload cancelled.'));
        return;
      }
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    const cleanup = () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error(`Could not upload "${file.name}". Check your connection and try again.`));
    };

    xhr.ontimeout = () => {
      cleanup();
      reject(new Error(`Uploading "${file.name}" timed out. Please try a smaller clip or attach in WhatsApp.`));
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(`Upload rejected for "${file.name}". Please retry or attach it in WhatsApp.`));
        return;
      }

      try {
        const parsed = JSON.parse(xhr.responseText) as { secure_url?: unknown };
        const secureUrl = typeof parsed?.secure_url === 'string' ? parsed.secure_url : '';
        if (!isVerifiedCloudinaryUrl(secureUrl)) {
          reject(new Error(`Invalid upload response for "${file.name}".`));
          return;
        }
        onProgress(100);
        resolve({
          name: file.name,
          size: file.size,
          kind,
          url: secureUrl,
        });
      } catch {
        reject(new Error(`Could not confirm upload for "${file.name}".`));
      }
    };

    xhr.open('POST', config.endpoint!, true);
    xhr.timeout = 120000;
    xhr.send(formData);
  });
}
