export interface VibeMotionPrompt {
  id: string;
  title: string;
  prompt: string;
  style: 'cinematic' | 'dynamic' | 'subtle' | 'energetic';
  duration: '5s' | '10s';
  tags: string[];
  confidence: number; // 0-1
}

export interface PromptGenerationRequest {
  analysis: import('./analysis').ImageAnalysis;
  imageBase64?: string;
  preferences?: PromptPreferences;
}

export interface PromptPreferences {
  style?: string;
  duration?: '5s' | '10s';
  emphasis?: string[];
  avoidElements?: string[];
}
