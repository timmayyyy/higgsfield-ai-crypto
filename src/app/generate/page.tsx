'use client';

import { Suspense, useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { GenerationForm } from '@/components/generate/generation-form';
import { GenerationStatus } from '@/components/generate/generation-status';
import { ResultPreview } from '@/components/generate/result-preview';
import { useGenerationStatus } from '@/hooks/use-generation-status';
import type { HiggsFieldModel, GenerationStatus as GenStatus } from '@/types/generation';

function GenerateContent() {
  const searchParams = useSearchParams();

  // Load data from sessionStorage (set by /create export) or URL params
  const [defaults] = useState(() => {
    if (typeof window === 'undefined') return { prompt: '', imageDataUrl: '' };
    try {
      const raw = sessionStorage.getItem('generateData');
      if (raw) {
        sessionStorage.removeItem('generateData');
        const data = JSON.parse(raw);
        return {
          prompt: data.prompt || '',
          imageDataUrl: data.imageDataUrl || '',
          imageFileName: data.imageFileName || '',
          duration: data.duration || '',
        };
      }
    } catch {}
    return { prompt: searchParams.get('prompt') ?? '', imageDataUrl: '' };
  });

  const [jobId, setJobId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const prevStatusRef = useRef<GenStatus | undefined>(undefined);
  const savedRef = useRef(false);

  const { status, resultUrl } = useGenerationStatus(jobId);

  useEffect(() => {
    if (!status || status === prevStatusRef.current) return;
    prevStatusRef.current = status;

    switch (status) {
      case 'Queued':
        toast.info('Generation queued', {
          description: 'Your job is waiting to be processed.',
        });
        break;
      case 'InProgress':
        toast.info('Generation started', {
          description: 'Your video is being generated.',
        });
        break;
      case 'Completed':
        toast.success('Generation complete', {
          description: 'Your video is ready to preview.',
        });
        break;
      case 'Failed':
        toast.error('Generation failed', {
          description: 'Something went wrong. Please try again.',
        });
        break;
    }
  }, [status]);

  useEffect(() => {
    if (status === 'Completed' && jobId && resultUrl && !savedRef.current) {
      savedRef.current = true;
      try {
        const historyRaw = localStorage.getItem('generation-history');
        const history = historyRaw ? JSON.parse(historyRaw) : [];
        history.unshift({
          id: jobId,
          resultUrl,
          completedAt: new Date().toISOString(),
        });
        localStorage.setItem(
          'generation-history',
          JSON.stringify(history.slice(0, 50))
        );
      } catch {
        // localStorage may not be available
      }
    }
  }, [status, jobId, resultUrl]);

  const handleSubmit = useCallback(
    async (data: {
      model: HiggsFieldModel;
      prompt: string;
      negativePrompt?: string;
      imageUrl: string;
      duration?: number;
    }) => {
      setIsSubmitting(true);
      setJobId(null);
      prevStatusRef.current = undefined;
      savedRef.current = false;

      try {
        const response = await fetch('/api/higgsfield/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new Error(
            errorData?.error || `Request failed with status ${response.status}`
          );
        }

        const result = await response.json();
        setJobId(result.id);
        toast.success('Job submitted', {
          description: `Job ID: ${result.id}`,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to submit generation';
        toast.error('Submission failed', { description: message });
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Generate</h1>
        <p className="mt-1 text-muted-foreground">
          Create AI-powered motion graphics from an image and prompt.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Generation</CardTitle>
        </CardHeader>
        <CardContent>
          <GenerationForm
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            defaultPrompt={defaults.prompt}
            defaultImageDataUrl={defaults.imageDataUrl}
            defaultImageFileName={defaults.imageFileName}
          />
        </CardContent>
      </Card>

      {jobId && (
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <GenerationStatus jobId={jobId} />
            {status && (
              <ResultPreview resultUrl={resultUrl} status={status} />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-3xl space-y-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 rounded-lg" />
      </div>
    }>
      <GenerateContent />
    </Suspense>
  );
}
