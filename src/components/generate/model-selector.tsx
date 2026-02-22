'use client';

import { cn } from '@/lib/utils';
import { MODELS } from '@/lib/constants';
import type { HiggsFieldModel } from '@/types/generation';

interface ModelSelectorProps {
  value: HiggsFieldModel;
  onChange: (model: HiggsFieldModel) => void;
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">Model</label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {MODELS.map((model) => (
          <button
            key={model.value}
            type="button"
            onClick={() => onChange(model.value)}
            className={cn(
              'flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-colors',
              'hover:bg-accent hover:text-accent-foreground',
              value === model.value
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-border'
            )}
          >
            <span className="text-sm font-semibold">{model.label}</span>
            <span className="text-xs text-muted-foreground">
              {model.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
