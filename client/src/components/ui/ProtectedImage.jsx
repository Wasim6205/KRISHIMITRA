import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getStoredToken, resolveApiUrl } from '../../lib/api';

export function ProtectedImage({ src, alt = 'Crop image', className = '' }) {
  const [blobUrl, setBlobUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let currentUrl = '';

    async function load() {
      setFailed(false);
      try {
        const token = getStoredToken();
        const res = await fetch(resolveApiUrl(src), {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Image unavailable');
        const blob = await res.blob();
        currentUrl = URL.createObjectURL(blob);
        if (active) setBlobUrl(currentUrl);
      } catch {
        if (active) setFailed(true);
      }
    }

    if (src) load();

    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-border bg-[#FAF9F5] text-xs text-muted-foreground ${className}`}
      >
        <ImageOff className="h-4 w-4 mr-1.5" />
        <span>Image restricted</span>
      </div>
    );
  }

  if (!blobUrl) {
    return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
  }

  return <img src={blobUrl} alt={alt} className={`object-cover rounded-xl ${className}`} />;
}
