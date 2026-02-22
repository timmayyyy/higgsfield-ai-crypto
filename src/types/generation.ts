export type HiggsFieldModel =
  | 'dop-turbo'
  | 'dop-preview'
  | 'dop-lite';

export type GenerationStatus =
  | 'Queued'
  | 'InProgress'
  | 'Completed'
  | 'Failed';

export interface GenerationJob {
  id: string;
  model: HiggsFieldModel;
  prompt: string;
  negativePrompt?: string;
  imageUrl: string;
  status: GenerationStatus;
  resultUrl?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GenerationRequest {
  model: HiggsFieldModel;
  prompt: string;
  negativePrompt?: string;
  imageUrl: string;
  duration?: number;
  aspectRatio?: string;
}

export interface GenerationResponse {
  id: string;
  status: GenerationStatus;
  resultUrl?: string;
  error?: string;
}
