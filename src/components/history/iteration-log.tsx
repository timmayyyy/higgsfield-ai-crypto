'use client';

import { format } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GenerationRecord } from '@/types/history';
import { GENERATION_STATUSES } from '@/lib/constants';

interface IterationLogProps {
  generations: GenerationRecord[];
}

export function IterationLog({ generations }: IterationLogProps) {
  const sorted = generations
    .slice()
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

  return (
    <div className="relative">
      {/* Timeline connector */}
      <div className="bg-border absolute top-0 bottom-0 left-4 w-px" />

      <div className="flex flex-col gap-4">
        {sorted.map((gen, index) => {
          const statusConfig = GENERATION_STATUSES[gen.status];
          const isLast = index === sorted.length - 1;

          return (
            <div key={gen.id} className="relative flex gap-4 pl-0">
              {/* Timeline dot */}
              <div className="relative z-10 flex size-8 shrink-0 items-center justify-center">
                <div
                  className={`size-3 rounded-full ${statusConfig.color} ${
                    isLast ? 'ring-4 ring-background' : ''
                  }`}
                />
              </div>

              {/* Content */}
              <div className="bg-muted/30 min-w-0 flex-1 rounded-lg border p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      <span
                        className={`mr-1 inline-block size-1.5 rounded-full ${statusConfig.color}`}
                      />
                      {statusConfig.label}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {gen.model}
                    </Badge>
                  </div>
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {format(new Date(gen.createdAt), 'MMM d, h:mm a')}
                  </span>
                </div>

                <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                  {gen.prompt}
                </p>

                {gen.status === 'Completed' && gen.resultUrl && (
                  <a
                    href={gen.resultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-500 hover:underline"
                  >
                    View result
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
