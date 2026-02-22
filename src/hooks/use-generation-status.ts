'use client';

import useSWR from 'swr';
import { GenerationStatus } from '@/types/generation';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useGenerationStatus(id: string | null) {
  const { data, error, isLoading } = useSWR(
    id ? `/api/higgsfield/status/${id}` : null,
    fetcher,
    {
      refreshInterval: (data) => {
        if (!data) return 3000;
        const status = data.status as GenerationStatus;
        if (status === 'Completed' || status === 'Failed') return 0;
        return 3000;
      },
    }
  );

  return {
    status: data?.status as GenerationStatus | undefined,
    resultUrl: data?.result_url as string | undefined,
    error: error || data?.error,
    isLoading,
  };
}
