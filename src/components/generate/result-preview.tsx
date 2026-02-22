'use client';

import { Button } from '@/components/ui/button';
import type { GenerationStatus } from '@/types/generation';
import { Download, ExternalLink, Film } from 'lucide-react';

interface ResultPreviewProps {
  resultUrl?: string;
  status: GenerationStatus;
}

export function ResultPreview({ resultUrl, status }: ResultPreviewProps) {
  if (status === 'Completed' && resultUrl) {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-lg border bg-black">
          <video
            src={resultUrl}
            controls
            autoPlay
            loop
            className="w-full"
            playsInline
          />
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={resultUrl} download>
              <Download className="size-4" />
              Download
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={resultUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              Open in new tab
            </a>
          </Button>
        </div>
      </div>
    );
  }

  // Placeholder for non-completed states
  const message =
    status === 'Queued'
      ? 'Waiting in queue...'
      : status === 'InProgress'
        ? 'Generating your video...'
        : status === 'Failed'
          ? 'Generation failed'
          : 'Waiting for generation to start...';

  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-lg border border-dashed text-muted-foreground">
      <Film className="size-10 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
