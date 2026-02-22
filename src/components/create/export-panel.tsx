'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Send, ImageIcon, Sparkles, FileText } from 'lucide-react';
import { toast } from 'sonner';
import type { VibeMotionPrompt } from '@/types/prompt';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ExportPanelProps {
  prompts: VibeMotionPrompt[];
  imageFile: File | null;
  onStartGeneration: (prompt: VibeMotionPrompt) => void;
}

export function ExportPanel({
  prompts,
  imageFile,
  onStartGeneration,
}: ExportPanelProps) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(prompts.map((p) => p.id))
  );

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Prompt copied to clipboard');
    } catch {
      toast.error('Failed to copy prompt');
    }
  }, []);

  const handleSendToGenerate = useCallback(
    async (prompt: VibeMotionPrompt) => {
      // Store prompt + image in sessionStorage for the generate page
      const data: Record<string, string> = {
        prompt: prompt.prompt,
        style: prompt.style,
        duration: prompt.duration,
        title: prompt.title,
      };

      // Convert image file to base64 data URL so it survives navigation
      if (imageFile) {
        try {
          const buffer = await imageFile.arrayBuffer();
          const base64 = btoa(
            new Uint8Array(buffer).reduce((s, b) => s + String.fromCharCode(b), '')
          );
          data.imageDataUrl = `data:${imageFile.type};base64,${base64}`;
          data.imageFileName = imageFile.name;
        } catch {
          // If conversion fails, proceed without image
        }
      }

      sessionStorage.setItem('generateData', JSON.stringify(data));
      onStartGeneration(prompt);
      router.push(`/generate`);
    },
    [router, onStartGeneration, imageFile]
  );

  const selectedPrompts = prompts.filter((p) => selectedIds.has(p.id));

  const assetChecklist = [
    {
      label: 'Image uploaded',
      ready: !!imageFile,
      icon: ImageIcon,
    },
    {
      label: 'Analysis complete',
      ready: true, // If we are at export, analysis is done
      icon: Sparkles,
    },
    {
      label: 'Prompts generated',
      ready: prompts.length > 0,
      icon: FileText,
    },
    {
      label: 'Prompts selected',
      ready: selectedIds.size > 0,
      icon: Check,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Asset Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Export Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {assetChecklist.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 text-sm"
              >
                <div
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full',
                    item.ready
                      ? 'bg-green-500/15 text-green-400'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {item.ready ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <item.icon className="h-3.5 w-3.5" />
                  )}
                </div>
                <span
                  className={cn(
                    item.ready
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Prompts Selection */}
      <Card>
        <CardHeader>
          <CardTitle>
            Select Prompts ({selectedIds.size} of {prompts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {prompts.map((prompt) => {
              const isSelected = selectedIds.has(prompt.id);
              return (
                <div
                  key={prompt.id}
                  className={cn(
                    'flex items-start gap-3 rounded-md border p-3 transition-colors cursor-pointer',
                    isSelected
                      ? 'border-primary/50 bg-primary/5'
                      : 'border-border hover:border-muted-foreground/30'
                  )}
                  onClick={() => toggleSelection(prompt.id)}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-muted-foreground/30'
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">
                        {prompt.title}
                      </span>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {prompt.style}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {prompt.duration}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {prompt.prompt}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(prompt.prompt);
                      }}
                      title="Copy to clipboard"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSendToGenerate(prompt);
                      }}
                      title="Send to generate"
                    >
                      <Send className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {selectedPrompts.length > 0 && (
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              const allText = selectedPrompts
                .map((p) => `## ${p.title}\n${p.prompt}`)
                .join('\n\n---\n\n');
              handleCopy(allText);
            }}
          >
            <Copy className="mr-2 h-4 w-4" />
            Copy All Selected
          </Button>
          <Button onClick={() => handleSendToGenerate(selectedPrompts[0])}>
            <Send className="mr-2 h-4 w-4" />
            Send to Generate
          </Button>
        </div>
      )}
    </div>
  );
}
