'use client';

import { toast } from 'sonner';
import type { VibeMotionPrompt } from '@/types/prompt';
import { PromptCard } from '@/components/create/prompt-card';

interface PromptVariationsProps {
  prompts: VibeMotionPrompt[];
  onEditPrompt: (prompt: VibeMotionPrompt) => void;
  onUpdatePrompt: (prompt: VibeMotionPrompt) => void;
}

export function PromptVariations({
  prompts,
  onEditPrompt,
}: PromptVariationsProps) {
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Prompt copied to clipboard');
    } catch {
      toast.error('Failed to copy prompt');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">
          Generated Prompts ({prompts.length} variation
          {prompts.length !== 1 ? 's' : ''})
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and edit the generated motion prompts below.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {prompts.map((prompt) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            onEdit={onEditPrompt}
            onCopy={handleCopy}
          />
        ))}
      </div>
    </div>
  );
}
