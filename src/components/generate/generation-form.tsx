'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ModelSelector } from './model-selector';
import { useImageUpload } from '@/hooks/use-image-upload';
import { SUPPORTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants';
import type { HiggsFieldModel } from '@/types/generation';
import { Loader2, Upload, X, ImageIcon } from 'lucide-react';

interface GenerationFormProps {
  onSubmit: (data: {
    model: HiggsFieldModel;
    prompt: string;
    negativePrompt?: string;
    imageUrl: string;
    duration?: number;
  }) => void;
  isSubmitting: boolean;
  defaultPrompt?: string;
  defaultImageUrl?: string;
  defaultImageDataUrl?: string;
  defaultImageFileName?: string;
}

export function GenerationForm({
  onSubmit,
  isSubmitting,
  defaultPrompt = '',
  defaultImageUrl = '',
  defaultImageDataUrl = '',
  defaultImageFileName = '',
}: GenerationFormProps) {
  const [model, setModel] = useState<HiggsFieldModel>('dop-turbo');
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState(defaultImageUrl);
  const [duration, setDuration] = useState<string>('5');
  const [useUpload, setUseUpload] = useState(!defaultImageUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const preloadedRef = useRef(false);

  const {
    file,
    preview,
    hostedUrl,
    isUploading,
    error: uploadError,
    selectFile,
    uploadFile,
    reset: resetUpload,
  } = useImageUpload();

  // Preload image from create wizard if provided
  useEffect(() => {
    if (!defaultImageDataUrl || preloadedRef.current) return;
    preloadedRef.current = true;

    // Convert data URL back to File and load into upload hook
    fetch(defaultImageDataUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const file = new File([blob], defaultImageFileName || 'image.png', {
          type: blob.type,
        });
        selectFile(file);
        setUseUpload(true);
      })
      .catch(() => {});
  }, [defaultImageDataUrl, defaultImageFileName, selectFile]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!SUPPORTED_IMAGE_TYPES.includes(selected.type)) {
      return;
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      return;
    }

    selectFile(selected);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!prompt.trim()) return;

    let finalImageUrl = imageUrlInput;

    if (useUpload) {
      if (hostedUrl) {
        finalImageUrl = hostedUrl;
      } else if (file) {
        const url = await uploadFile();
        if (!url) return;
        finalImageUrl = url;
      }
    }

    if (!finalImageUrl.trim()) return;

    onSubmit({
      model,
      prompt: prompt.trim(),
      negativePrompt: negativePrompt.trim() || undefined,
      imageUrl: finalImageUrl.trim(),
      duration: parseInt(duration, 10),
    });
  }

  const imageReady = useUpload
    ? !!(hostedUrl || file)
    : !!imageUrlInput.trim();
  const canSubmit = !!prompt.trim() && imageReady && !isSubmitting && !isUploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ModelSelector value={model} onChange={setModel} />

      {/* Prompt */}
      <div className="space-y-2">
        <label htmlFor="prompt" className="text-sm font-medium leading-none">
          Prompt <span className="text-destructive">*</span>
        </label>
        <Textarea
          id="prompt"
          placeholder="Describe the motion you want to generate..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          required
          className="min-h-24"
        />
      </div>

      {/* Negative Prompt */}
      <div className="space-y-2">
        <label
          htmlFor="negative-prompt"
          className="text-sm font-medium leading-none"
        >
          Negative Prompt{' '}
          <span className="text-muted-foreground text-xs">(optional)</span>
        </label>
        <Textarea
          id="negative-prompt"
          placeholder="What to avoid in the generation..."
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          className="min-h-16"
        />
      </div>

      {/* Image Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium leading-none">
            Source Image <span className="text-destructive">*</span>
          </label>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              setUseUpload(!useUpload);
              resetUpload();
              setImageUrlInput('');
            }}
          >
            {useUpload ? 'Use URL instead' : 'Upload instead'}
          </Button>
        </div>

        {useUpload ? (
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={SUPPORTED_IMAGE_TYPES.join(',')}
              onChange={handleFileSelect}
              className="hidden"
            />

            {preview ? (
              <div className="relative inline-block">
                <img
                  src={preview}
                  alt="Preview"
                  className="h-32 w-32 rounded-lg border object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  className="absolute -right-2 -top-2"
                  onClick={() => {
                    resetUpload();
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                >
                  <X className="size-3" />
                </Button>
                {hostedUrl && (
                  <span className="absolute bottom-1 left-1 rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    Uploaded
                  </span>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-32 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                <Upload className="size-4" />
                Click to upload an image
              </button>
            )}

            {uploadError && (
              <p className="text-sm text-destructive">{uploadError}</p>
            )}
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="relative flex-1">
              <ImageIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="url"
                placeholder="https://example.com/image.png"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>
          </div>
        )}
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <label className="text-sm font-medium leading-none">Duration</label>
        <Select value={duration} onValueChange={setDuration}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select duration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="5">5 seconds</SelectItem>
            <SelectItem value="10">10 seconds</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Submit */}
      <Button type="submit" size="lg" className="w-full" disabled={!canSubmit}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Generating...
          </>
        ) : isUploading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Uploading image...
          </>
        ) : (
          'Generate Video'
        )}
      </Button>
    </form>
  );
}
