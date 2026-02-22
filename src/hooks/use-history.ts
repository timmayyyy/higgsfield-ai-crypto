'use client';

import useSWR from 'swr';
import { HistoryEntry } from '@/types/history';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useHistory() {
  const { data, error, isLoading, mutate } = useSWR<HistoryEntry[]>(
    '/api/history',
    fetcher
  );

  const addEntry = async (entry: HistoryEntry) => {
    // Optimistically add the entry to the local cache
    mutate(
      async (current) => {
        const response = await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry),
        });

        if (!response.ok) {
          throw new Error('Failed to add history entry');
        }

        const saved = (await response.json()) as HistoryEntry;
        return [saved, ...(current ?? [])];
      },
      {
        optimisticData: (current) => [entry, ...(current ?? [])],
        rollbackOnError: true,
      }
    );
  };

  const deleteEntry = async (id: string) => {
    // Optimistically remove the entry from the local cache
    mutate(
      async (current) => {
        const response = await fetch(`/api/history/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete history entry');
        }

        return (current ?? []).filter((entry) => entry.id !== id);
      },
      {
        optimisticData: (current) =>
          (current ?? []).filter((entry) => entry.id !== id),
        rollbackOnError: true,
      }
    );
  };

  const refresh = () => mutate();

  return {
    history: data ?? [],
    isLoading,
    error,
    addEntry,
    deleteEntry,
    refresh,
  };
}
