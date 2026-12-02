import React, { useRef, useState } from 'react';
import { Camera, Loader2, RefreshCw, X } from 'lucide-react';
import { apiUploadFormData } from '../../lib/api';
import { ProtectedImage } from './ProtectedImage';
import { Button } from './button';

export function CropPhotoPicker({ images = [], onChange, maxImages = 3, label = 'Add Photo' }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [lastFile, setLastFile] = useState(null);

  const uploadFile = async (file) => {
    if (!file) return;
    setError('');
    setLastFile(file);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiUploadFormData('/uploads/crop-images', formData);
      onChange([...images, res.data.image]);
      setLastFile(null);
    } catch (err) {
      setError(err.message || 'Could not upload image. Please retry.');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (id) => {
    onChange(images.filter((img) => img.id !== id));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) uploadFile(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading || images.length >= maxImages}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Camera className="h-4 w-4 text-[#15583F]" />
          )}
          <span>{uploading ? 'Uploading...' : label}</span>
        </Button>
        <span className="text-xs text-muted-foreground">
          JPEG, PNG, WebP (max 5 MB • {images.length}/{maxImages})
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>{error}</span>
          {lastFile && (
            <button
              type="button"
              onClick={() => uploadFile(lastFile)}
              className="inline-flex items-center gap-1 font-semibold underline"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          )}
        </div>
      )}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {images.map((img) => (
            <div key={img.id} className="relative h-20 w-20">
              <ProtectedImage src={img.url} alt={img.originalName} className="h-20 w-20 border border-border" />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                aria-label="Remove uploaded image"
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#18251E] text-white shadow"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
