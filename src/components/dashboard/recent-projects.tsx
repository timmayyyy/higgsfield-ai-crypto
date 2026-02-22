'use client';

import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { ImageIcon, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HistoryEntry } from '@/types/history';
import { GENERATION_STATUSES } from '@/lib/constants';

interface RecentProjectsProps {
  history: HistoryEntry[];
}

export function RecentProjects({ history }: RecentProjectsProps) {
  const router = useRouter();

  const recentEntries = history
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  if (recentEntries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No projects yet. Create your first one to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Projects</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {recentEntries.map((entry) => {
          const lastGeneration =
            entry.generations.length > 0
              ? entry.generations[entry.generations.length - 1]
              : null;
          const statusConfig = lastGeneration
            ? GENERATION_STATUSES[lastGeneration.status]
            : null;

          return (
            <button
              key={entry.id}
              onClick={() => router.push(`/history?id=${entry.id}`)}
              className="hover:bg-accent/50 flex items-center gap-4 rounded-lg border p-3 text-left transition-colors"
            >
              <div className="bg-muted flex size-10 items-center justify-center rounded-md">
                {entry.imageBase64Thumbnail ? (
                  <img
                    src={entry.imageBase64Thumbnail}
                    alt={entry.imageFileName}
                    className="size-10 rounded-md object-cover"
                  />
                ) : (
                  <ImageIcon className="text-muted-foreground size-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {entry.imageFileName}
                </p>
                <p className="text-muted-foreground text-xs">
                  {formatDistanceToNow(new Date(entry.createdAt), {
                    addSuffix: true,
                  })}{' '}
                  &middot; {entry.prompts.length} prompts &middot;{' '}
                  {entry.generations.length} generations
                </p>
              </div>
              {statusConfig && (
                <Badge variant="secondary" className="shrink-0">
                  <span
                    className={`mr-1.5 inline-block size-2 rounded-full ${statusConfig.color}`}
                  />
                  {statusConfig.label}
                </Badge>
              )}
              <ChevronRight className="text-muted-foreground size-4 shrink-0" />
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}
