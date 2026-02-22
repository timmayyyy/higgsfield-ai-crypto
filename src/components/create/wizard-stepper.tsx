'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const steps = [
  { label: 'Upload Image', number: 1 },
  { label: 'Analyze', number: 2 },
  { label: 'Generate Prompts', number: 3 },
  { label: 'Export', number: 4 },
];

interface WizardStepperProps {
  currentStep: number;
}

export function WizardStepper({ currentStep }: WizardStepperProps) {
  return (
    <div className="flex w-full items-center justify-center px-4 py-6">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isFuture = index > currentStep;

        return (
          <div key={step.number} className="flex items-center">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
                  isCompleted &&
                    'border-primary bg-primary text-primary-foreground',
                  isActive &&
                    'border-primary bg-primary/10 text-primary',
                  isFuture &&
                    'border-muted-foreground/30 bg-transparent text-muted-foreground/50'
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  step.number
                )}
              </div>
              <span
                className={cn(
                  'mt-2 text-xs font-medium whitespace-nowrap',
                  isCompleted && 'text-primary',
                  isActive && 'text-primary',
                  isFuture && 'text-muted-foreground/50'
                )}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'mx-3 mb-6 h-0.5 w-16 rounded-full transition-colors sm:w-24',
                  index < currentStep
                    ? 'bg-primary'
                    : 'bg-muted-foreground/20'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
