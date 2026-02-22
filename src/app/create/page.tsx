'use client';

import { useReducer, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import type { ImageAnalysis } from '@/types/analysis';
import type { VibeMotionPrompt } from '@/types/prompt';
import { Button } from '@/components/ui/button';
import { WizardStepper } from '@/components/create/wizard-stepper';
import { ImageUpload } from '@/components/create/image-upload';
import { AnalysisDisplay } from '@/components/create/analysis-display';
import { PromptVariations } from '@/components/create/prompt-variations';
import { PromptEditor } from '@/components/create/prompt-editor';
import { ExportPanel } from '@/components/create/export-panel';

// ---------------------------------------------------------------------------
// State & Actions
// ---------------------------------------------------------------------------

interface WizardState {
  step: 0 | 1 | 2 | 3;
  imageFile: File | null;
  imagePreview: string | null;
  analysis: ImageAnalysis | null;
  isAnalyzing: boolean;
  prompts: VibeMotionPrompt[];
  isGeneratingPrompts: boolean;
}

type WizardAction =
  | { type: 'SET_IMAGE'; file: File; preview: string }
  | { type: 'START_ANALYSIS' }
  | { type: 'SET_ANALYSIS'; analysis: ImageAnalysis }
  | { type: 'START_PROMPT_GEN' }
  | { type: 'SET_PROMPTS'; prompts: VibeMotionPrompt[] }
  | { type: 'UPDATE_PROMPT'; prompt: VibeMotionPrompt }
  | { type: 'SET_STEP'; step: 0 | 1 | 2 | 3 };

const initialState: WizardState = {
  step: 0,
  imageFile: null,
  imagePreview: null,
  analysis: null,
  isAnalyzing: false,
  prompts: [],
  isGeneratingPrompts: false,
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_IMAGE':
      return {
        ...state,
        imageFile: action.file,
        imagePreview: action.preview,
        step: 1,
        // Reset downstream state when a new image is selected
        analysis: null,
        prompts: [],
      };
    case 'START_ANALYSIS':
      return { ...state, isAnalyzing: true };
    case 'SET_ANALYSIS':
      return { ...state, isAnalyzing: false, analysis: action.analysis };
    case 'START_PROMPT_GEN':
      return { ...state, isGeneratingPrompts: true };
    case 'SET_PROMPTS':
      return { ...state, isGeneratingPrompts: false, prompts: action.prompts };
    case 'UPDATE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.map((p) =>
          p.id === action.prompt.id ? action.prompt : p
        ),
      };
    case 'SET_STEP':
      return { ...state, step: action.step };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------

export default function CreatePage() {
  const [state, dispatch] = useReducer(wizardReducer, initialState);
  const [editingPrompt, setEditingPrompt] = useState<VibeMotionPrompt | null>(
    null
  );

  // Refs to prevent double-firing effects in strict mode
  const analysisTriggered = useRef(false);
  const promptGenTriggered = useRef(false);

  // ---- Image selection ----
  const handleImageSelected = useCallback((file: File) => {
    const preview = URL.createObjectURL(file);
    analysisTriggered.current = false;
    promptGenTriggered.current = false;
    dispatch({ type: 'SET_IMAGE', file, preview });
  }, []);

  // ---- Auto-trigger analysis when entering step 1 ----
  useEffect(() => {
    if (
      state.step === 1 &&
      state.imageFile &&
      !state.analysis &&
      !state.isAnalyzing &&
      !analysisTriggered.current
    ) {
      analysisTriggered.current = true;
      dispatch({ type: 'START_ANALYSIS' });

      const analyzeImage = async () => {
        try {
          const formData = new FormData();
          formData.append('file', state.imageFile!);

          const response = await fetch('/api/analyze', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            throw new Error('Analysis failed');
          }

          const data: ImageAnalysis = await response.json();
          dispatch({ type: 'SET_ANALYSIS', analysis: data });
        } catch (error) {
          console.error('Analysis error:', error);
          // Reset so user can retry
          analysisTriggered.current = false;
          dispatch({
            type: 'SET_ANALYSIS',
            analysis: {
              overview: 'Analysis failed. Please try again.',
              composition: {
                layout: 'Unknown',
                focalPoints: [],
                depthLayers: [],
                colorPalette: [],
                contrast: 'Unknown',
              },
              brandElements: {
                logos: [],
                typography: 'Unknown',
                colors: [],
                patterns: [],
              },
              contentElements: [],
              motionPotential: {
                overallScore: 0,
                bestElements: [],
                challenges: ['Analysis failed'],
                recommendedDuration: '5s',
              },
              suggestedStyle: 'subtle',
            },
          });
        }
      };

      analyzeImage();
    }
  }, [state.step, state.imageFile, state.analysis, state.isAnalyzing]);

  // ---- Auto-trigger prompt generation when entering step 2 ----
  useEffect(() => {
    if (
      state.step === 2 &&
      state.analysis &&
      state.prompts.length === 0 &&
      !state.isGeneratingPrompts &&
      !promptGenTriggered.current
    ) {
      promptGenTriggered.current = true;
      dispatch({ type: 'START_PROMPT_GEN' });

      const generatePrompts = async () => {
        try {
          const response = await fetch('/api/generate-prompts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ analysis: state.analysis }),
          });

          if (!response.ok) {
            throw new Error('Prompt generation failed');
          }

          const data: { prompts: VibeMotionPrompt[] } = await response.json();
          dispatch({ type: 'SET_PROMPTS', prompts: data.prompts });
        } catch (error) {
          console.error('Prompt generation error:', error);
          promptGenTriggered.current = false;
          dispatch({ type: 'SET_PROMPTS', prompts: [] });
        }
      };

      generatePrompts();
    }
  }, [state.step, state.analysis, state.prompts.length, state.isGeneratingPrompts]);

  // ---- Navigation helpers ----
  const canGoNext = (): boolean => {
    switch (state.step) {
      case 0:
        return !!state.imageFile;
      case 1:
        return !!state.analysis && !state.isAnalyzing;
      case 2:
        return state.prompts.length > 0 && !state.isGeneratingPrompts;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (state.step < 3 && canGoNext()) {
      dispatch({ type: 'SET_STEP', step: (state.step + 1) as 0 | 1 | 2 | 3 });
    }
  };

  const handleBack = () => {
    if (state.step > 0) {
      dispatch({ type: 'SET_STEP', step: (state.step - 1) as 0 | 1 | 2 | 3 });
    }
  };

  // ---- Prompt editing ----
  const handleEditPrompt = (prompt: VibeMotionPrompt) => {
    setEditingPrompt(prompt);
  };

  const handleSavePrompt = (prompt: VibeMotionPrompt) => {
    dispatch({ type: 'UPDATE_PROMPT', prompt });
  };

  const handleStartGeneration = () => {
    // Handled by ExportPanel navigation
  };

  // ---- Step content ----
  const renderStepContent = () => {
    switch (state.step) {
      case 0:
        return (
          <div className="flex flex-col items-center gap-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold">Upload Your Image</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Upload a static image to analyze and generate motion prompts.
              </p>
            </div>
            <ImageUpload
              onImageSelected={handleImageSelected}
              preview={state.imagePreview}
            />
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold">
                {state.isAnalyzing ? 'Analyzing Image...' : 'Analysis Complete'}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.isAnalyzing
                  ? 'Our AI is examining your image for motion potential.'
                  : 'Review the analysis results below, then generate prompts.'}
              </p>
            </div>

            {state.isAnalyzing ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <AnalysisDisplay
                  analysis={
                    {
                      overview: '',
                      composition: {
                        layout: '',
                        focalPoints: [],
                        depthLayers: [],
                        colorPalette: [],
                        contrast: '',
                      },
                      brandElements: {
                        logos: [],
                        typography: '',
                        colors: [],
                        patterns: [],
                      },
                      contentElements: [],
                      motionPotential: {
                        overallScore: 0,
                        bestElements: [],
                        challenges: [],
                        recommendedDuration: '',
                      },
                      suggestedStyle: '',
                    } satisfies ImageAnalysis
                  }
                  isLoading
                />
              </div>
            ) : state.analysis ? (
              <AnalysisDisplay analysis={state.analysis} />
            ) : null}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold">
                {state.isGeneratingPrompts
                  ? 'Generating Prompts...'
                  : 'Motion Prompts'}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.isGeneratingPrompts
                  ? 'Creating motion prompt variations for your image.'
                  : 'Edit or refine the generated prompts before exporting.'}
              </p>
            </div>

            {state.isGeneratingPrompts ? (
              <div className="flex flex-col items-center gap-4 py-12">
                <Sparkles className="h-8 w-8 animate-pulse text-primary" />
                <p className="text-sm text-muted-foreground">
                  Crafting creative motion variations...
                </p>
              </div>
            ) : (
              <PromptVariations
                prompts={state.prompts}
                onEditPrompt={handleEditPrompt}
                onUpdatePrompt={handleSavePrompt}
              />
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold">Export</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Select prompts and send them to the generation pipeline.
              </p>
            </div>
            <ExportPanel
              prompts={state.prompts}
              imageFile={state.imageFile}
              onStartGeneration={handleStartGeneration}
            />
          </div>
        );
    }
  };

  // ---- Next button label ----
  const nextLabel = (): string => {
    switch (state.step) {
      case 1:
        return 'Generate Prompts';
      case 2:
        return 'Export';
      default:
        return 'Next';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create</h1>
        <p className="mt-1 text-muted-foreground">
          Transform a static image into motion with AI-powered prompts.
        </p>
      </div>

      <WizardStepper currentStep={state.step} />

      <div className="min-h-[400px]">{renderStepContent()}</div>

      {/* Navigation */}
      <div className="flex items-center justify-between border-t pt-6">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={state.step === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {state.step < 3 && (
          <Button onClick={handleNext} disabled={!canGoNext()}>
            {nextLabel()}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Prompt Editor Dialog */}
      <PromptEditor
        prompt={editingPrompt}
        open={!!editingPrompt}
        onClose={() => setEditingPrompt(null)}
        onSave={handleSavePrompt}
      />
    </div>
  );
}
