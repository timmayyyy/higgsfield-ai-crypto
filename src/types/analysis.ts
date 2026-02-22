export interface ImageAnalysis {
  overview: string;
  composition: CompositionAnalysis;
  brandElements: BrandElements;
  contentElements: ContentElement[];
  motionPotential: MotionPotential;
  suggestedStyle: string;
}

export interface CompositionAnalysis {
  layout: string;
  focalPoints: string[];
  depthLayers: string[];
  colorPalette: string[];
  contrast: string;
}

export interface BrandElements {
  logos: string[];
  typography: string;
  colors: string[];
  patterns: string[];
}

export interface ContentElement {
  type: 'text' | 'icon' | 'chart' | 'illustration' | 'photo' | 'shape' | 'gradient';
  description: string;
  position: string;
  animationSuggestion: string;
}

export interface MotionPotential {
  overallScore: number; // 1-10
  bestElements: string[];
  challenges: string[];
  recommendedDuration: string;
}
