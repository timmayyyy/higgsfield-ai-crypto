'use client';

import { useEffect, useState } from 'react';
import { useGenerationStatus } from '@/hooks/use-generation-status';
import { GENERATION_STATUSES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface GenerationStatusProps {
  jobId: string | null;
}

export function GenerationStatus({ jobId }: GenerationStatusProps) {
  const { status, error, isLoading } = useGenerationStatus(jobId);
  const [elapsed, setElapsed] = useState(0);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    if (!jobId) return;

    if (status === 'Completed' || status === 'Failed') return;

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [jobId, status, startTime]);

  if (!jobId) return null;

  const isActive = status === 'Queued' || status === 'InProgress';
  const statusConfig = status ? GENERATION_STATUSES[status] : null;

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isActive && (
            <Loader2 className="size-4 animate-spin text-primary" />
          )}
          {statusConfig ? (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-white',
                statusConfig.color
              )}
            >
              {statusConfig.label}
            </span>
          ) : isLoading ? (
            <span className="text-sm text-muted-foreground">Loading...</span>
          ) : null}
        </div>

        <span className="font-mono text-sm text-muted-foreground">
          {formatTime(elapsed)}
        </span>
      </div>

      {/* Progress bar */}
      {isActive && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/20">
          <div
            className={cn(
              'h-full rounded-full bg-primary transition-all',
              status === 'Queued' && 'w-1/4 animate-pulse',
              status === 'InProgress' && 'w-2/3 animate-pulse'
            )}
          />
        </div>
      )}

      {status === 'Completed' && (
        <div className="h-1.5 w-full rounded-full bg-green-500" />
      )}

      {/* Error message */}
      {status === 'Failed' && error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {typeof error === 'string' ? error : 'Generation failed. Please try again.'}
        </div>
      )}
    </div>
  );
}
