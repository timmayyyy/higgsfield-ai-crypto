'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Eye, Trash2, ArrowUpDown, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HistoryEntry } from '@/types/history';
import { GENERATION_STATUSES } from '@/lib/constants';

interface HistoryTableProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

export function HistoryTable({
  history,
  onSelect,
  onDelete,
}: HistoryTableProps) {
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = history.slice().sort((a, b) => {
    const diff =
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return sortAsc ? diff : -diff;
  });

  if (history.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <ImageIcon className="mb-4 size-10 opacity-50" />
        <p className="text-lg font-medium">No history yet</p>
        <p className="mt-1 text-sm">
          Your projects will appear here after you create them.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/50 border-b">
            <th className="px-4 py-3 text-left font-medium">Image</th>
            <th className="px-4 py-3 text-left font-medium">
              <button
                onClick={() => setSortAsc(!sortAsc)}
                className="inline-flex items-center gap-1 hover:underline"
              >
                Created
                <ArrowUpDown className="size-3" />
              </button>
            </th>
            <th className="px-4 py-3 text-left font-medium">Prompts</th>
            <th className="px-4 py-3 text-left font-medium">Generations</th>
            <th className="px-4 py-3 text-left font-medium">Last Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry, index) => {
            const lastGeneration =
              entry.generations.length > 0
                ? entry.generations[entry.generations.length - 1]
                : null;
            const statusConfig = lastGeneration
              ? GENERATION_STATUSES[lastGeneration.status]
              : null;

            return (
              <tr
                key={entry.id}
                className={`border-b transition-colors last:border-b-0 ${
                  index % 2 === 0 ? 'bg-background' : 'bg-muted/20'
                } hover:bg-accent/30`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-muted flex size-8 items-center justify-center rounded">
                      {entry.imageBase64Thumbnail ? (
                        <img
                          src={entry.imageBase64Thumbnail}
                          alt={entry.imageFileName}
                          className="size-8 rounded object-cover"
                        />
                      ) : (
                        <ImageIcon className="text-muted-foreground size-4" />
                      )}
                    </div>
                    <span className="max-w-[200px] truncate font-medium">
                      {entry.imageFileName}
                    </span>
                  </div>
                </td>
                <td className="text-muted-foreground px-4 py-3">
                  {format(new Date(entry.createdAt), 'MMM d, yyyy h:mm a')}
                </td>
                <td className="px-4 py-3">{entry.prompts.length}</td>
                <td className="px-4 py-3">{entry.generations.length}</td>
                <td className="px-4 py-3">
                  {statusConfig ? (
                    <Badge variant="secondary">
                      <span
                        className={`mr-1.5 inline-block size-2 rounded-full ${statusConfig.color}`}
                      />
                      {statusConfig.label}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">--</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onSelect(entry)}
                      title="View details"
                    >
                      <Eye className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onDelete(entry.id)}
                      title="Delete"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
