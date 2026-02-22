'use client';

import { Copy, Pencil } from 'lucide-react';
import type { VibeMotionPrompt } from '@/types/prompt';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const styleColors: Record<VibeMotionPrompt['style'], string> = {
  cinematic: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  dynamic: 'bg-red-500/15 text-red-400 border-red-500/30',
  subtle: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  energetic: 'bg-green-500/15 text-green-400 border-green-500/30',
};

const styleBorderAccent: Record<VibeMotionPrompt['style'], string> = {
  cinematic: 'border-l-amber-500',
  dynamic: 'border-l-red-500',
  subtle: 'border-l-blue-500',
  energetic: 'border-l-green-500',
};

interface PromptCardProps {
  prompt: VibeMotionPrompt;
  onEdit: (prompt: VibeMotionPrompt) => void;
  onCopy: (text: string) => void;
}

export function PromptCard({ prompt, onEdit, onCopy }: PromptCardProps) {
  const confidencePercent = Math.round(prompt.confidence * 100);

  return (
    <Card
      className={cn(
        'border-l-4 transition-shadow hover:shadow-md',
        styleBorderAccent[prompt.style]
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{prompt.title}</CardTitle>
          <Badge
            variant="outline"
            className={cn('shrink-0 border', styleColors[prompt.style])}
          >
            {prompt.style}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap font-mono">
            {prompt.prompt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{prompt.duration}</Badge>
          <Badge variant="outline">{confidencePercent}% confidence</Badge>
          {prompt.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-[10px]">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onCopy(prompt.prompt)}
        >
          <Copy className="mr-1 h-3 w-3" />
          Copy
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(prompt)}
        >
          <Pencil className="mr-1 h-3 w-3" />
          Edit
        </Button>
      </CardFooter>
    </Card>
  );
}
