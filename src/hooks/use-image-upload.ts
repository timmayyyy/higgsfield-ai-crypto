'use client';

import { useState, useCallback } from 'react';

interface UseImageUploadReturn {
  file: File | null;
  preview: string | null;
  hostedUrl: string | null;
  isUploading: boolean;
  error: string | null;
  selectFile: (file: File) => void;
  uploadFile: () => Promise<string | null>;
  reset: () => void;
}

export function useImageUpload(): UseImageUploadReturn {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [hostedUrl, setHostedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFile = useCallback((selectedFile: File) => {
    // Revoke previous preview URL to avoid memory leaks
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setHostedUrl(null);
    setError(null);
  }, [preview]);

  const uploadFile = useCallback(async (): Promise<string | null> => {
    if (!file) {
      setError('No file selected');
      return null;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/higgsfield/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || `Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      const url = data.url as string;
      setHostedUrl(url);
      return url;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [file]);

  const reset = useCallback(() => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview(null);
    setHostedUrl(null);
    setIsUploading(false);
    setError(null);
  }, [preview]);

  return {
    file,
    preview,
    hostedUrl,
    isUploading,
    error,
    selectFile,
    uploadFile,
    reset,
  };
}
