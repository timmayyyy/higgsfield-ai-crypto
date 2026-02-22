'use client';

import { useState, useEffect } from 'react';
import type { VibeMotionPrompt } from '@/types/prompt';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PromptEditorProps {
  prompt: VibeMotionPrompt | null;
  open: boolean;
  onClose: () => void;
  onSave: (prompt: VibeMotionPrompt) => void;
}

export function PromptEditor({
  prompt,
  open,
  onClose,
  onSave,
}: PromptEditorProps) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [style, setStyle] = useState<VibeMotionPrompt['style']>('cinematic');
  const [duration, setDuration] = useState<VibeMotionPrompt['duration']>('5s');
  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    if (prompt) {
      setTitle(prompt.title);
      setText(prompt.prompt);
      setStyle(prompt.style);
      setDuration(prompt.duration);
      setTagsInput(prompt.tags.join(', '));
    }
  }, [prompt]);

  const handleSave = () => {
    if (!prompt) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      ...prompt,
      title,
      prompt: text,
      style,
      duration,
      tags,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Prompt</DialogTitle>
          <DialogDescription>
            Modify the prompt details below and save your changes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="prompt-title">
              Title
            </label>
            <input
              id="prompt-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] dark:bg-input/30"
            />
          </div>

          {/* Prompt Text */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="prompt-text">
              Prompt
            </label>
            <Textarea
              id="prompt-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
            />
          </div>

          {/* Style & Duration row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Style</label>
              <Select
                value={style}
                onValueChange={(val) =>
                  setStyle(val as VibeMotionPrompt['style'])
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cinematic">Cinematic</SelectItem>
                  <SelectItem value="dynamic">Dynamic</SelectItem>
                  <SelectItem value="subtle">Subtle</SelectItem>
                  <SelectItem value="energetic">Energetic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Duration</label>
              <Select
                value={duration}
                onValueChange={(val) =>
                  setDuration(val as VibeMotionPrompt['duration'])
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5s">5 seconds</SelectItem>
                  <SelectItem value="10s">10 seconds</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="prompt-tags">
              Tags (comma separated)
            </label>
            <input
              id="prompt-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. motion, brand, gradient"
              className="border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] dark:bg-input/30"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
