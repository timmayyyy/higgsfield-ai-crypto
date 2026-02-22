'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Copy, Check, ImageIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { HistoryEntry } from '@/types/history';
import { IterationLog } from './iteration-log';

interface HistoryDetailProps {
  entry: HistoryEntry | null;
  onClose: () => void;
}

export function HistoryDetail({ entry, onClose }: HistoryDetailProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notes, setNotes] = useState(entry?.notes ?? '');

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        {entry && (
          <>
            <DialogHeader>
              <DialogTitle>{entry.imageFileName}</DialogTitle>
              <DialogDescription>
                Created{' '}
                {format(new Date(entry.createdAt), 'MMMM d, yyyy h:mm a')}
              </DialogDescription>
            </DialogHeader>

            {/* Image info */}
            <div className="flex items-center gap-4">
              <div className="bg-muted flex size-16 items-center justify-center rounded-lg">
                {entry.imageBase64Thumbnail ? (
                  <img
                    src={entry.imageBase64Thumbnail}
                    alt={entry.imageFileName}
                    className="size-16 rounded-lg object-cover"
                  />
                ) : (
                  <ImageIcon className="text-muted-foreground size-8" />
                )}
              </div>
              <div>
                <p className="font-medium">{entry.imageFileName}</p>
                <p className="text-muted-foreground text-sm">
                  {entry.prompts.length} prompts &middot;{' '}
                  {entry.generations.length} generations
                </p>
              </div>
            </div>

            {/* Analysis */}
            {entry.analysis && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Analysis</h3>
                  <p className="text-muted-foreground text-sm">
                    {entry.analysis.overview}
                  </p>
                  {entry.analysis.motionPotential && (
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant="secondary">
                        Motion Score:{' '}
                        {entry.analysis.motionPotential.overallScore}/10
                      </Badge>
                      <Badge variant="outline">
                        {entry.analysis.suggestedStyle}
                      </Badge>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Prompts */}
            {entry.prompts.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3 text-sm font-semibold">Prompts</h3>
                  <div className="flex flex-col gap-3">
                    {entry.prompts.map((prompt) => (
                      <div
                        key={prompt.id}
                        className="bg-muted/50 rounded-lg border p-3"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {prompt.title}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {prompt.style}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {prompt.duration}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() =>
                              handleCopy(prompt.prompt, prompt.id)
                            }
                            title="Copy prompt"
                          >
                            {copiedId === prompt.id ? (
                              <Check className="size-3" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </Button>
                        </div>
                        <p className="text-muted-foreground text-xs leading-relaxed">
                          {prompt.prompt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Generation Timeline */}
            {entry.generations.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3 text-sm font-semibold">
                    Generation Timeline
                  </h3>
                  <IterationLog generations={entry.generations} />
                </div>
              </>
            )}

            {/* Notes */}
            <Separator />
            <div>
              <h3 className="mb-2 text-sm font-semibold">Notes</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this project..."
                className="border-input bg-background placeholder:text-muted-foreground min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
