export interface HistoryEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  imageFileName: string;
  imageBase64Thumbnail?: string;
  analysis?: import('./analysis').ImageAnalysis;
  prompts: import('./prompt').VibeMotionPrompt[];
  generations: GenerationRecord[];
  notes?: string;
}

export interface GenerationRecord {
  id: string;
  jobId: string;
  model: import('./generation').HiggsFieldModel;
  prompt: string;
  status: import('./generation').GenerationStatus;
  resultUrl?: string;
  createdAt: string;
}
