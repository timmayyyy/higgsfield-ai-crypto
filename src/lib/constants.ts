import { HiggsFieldModel } from '@/types/generation';

export const MODELS: { value: HiggsFieldModel; label: string; description: string }[] = [
  { value: 'dop-turbo', label: 'DOP Turbo', description: 'Fast, high quality results — recommended' },
  { value: 'dop-preview', label: 'DOP Preview', description: 'Good balance of speed and quality' },
  { value: 'dop-lite', label: 'DOP Lite', description: 'Fastest generation, lower cost' },
];

export const GENERATION_STATUSES = {
  Queued: { label: 'Queued', color: 'bg-yellow-500' },
  InProgress: { label: 'In Progress', color: 'bg-blue-500' },
  Completed: { label: 'Completed', color: 'bg-green-500' },
  Failed: { label: 'Failed', color: 'bg-red-500' },
} as const;

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const SUPPORTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
