'use client';

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useHistory } from '@/hooks/use-history';
import { HistoryTable } from '@/components/history/history-table';
import { HistoryDetail } from '@/components/history/history-detail';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { HistoryEntry } from '@/types/history';

function HistoryContent() {
  const searchParams = useSearchParams();
  const { history, isLoading, deleteEntry } = useHistory();
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const idParam = searchParams.get('id');
  useEffect(() => {
    if (idParam && history.length > 0 && !selectedEntry) {
      const entry = history.find((e) => e.id === idParam);
      if (entry) {
        setSelectedEntry(entry);
      }
    }
  }, [idParam, history, selectedEntry]);

  const filteredHistory = useMemo(() => {
    if (!search.trim()) return history;
    const lower = search.toLowerCase();
    return history.filter((entry) =>
      entry.imageFileName.toLowerCase().includes(lower)
    );
  }, [history, search]);

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteEntry(id);
      setDeleteId(null);
      if (selectedEntry?.id === id) {
        setSelectedEntry(null);
      }
    },
    [deleteEntry, selectedEntry]
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">History</h1>
        <p className="text-muted-foreground mt-1">
          Browse and manage your past projects and generations.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by filename..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border-input bg-background placeholder:text-muted-foreground h-9 w-full rounded-md border pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 rounded-lg" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : (
        <HistoryTable
          history={filteredHistory}
          onSelect={setSelectedEntry}
          onDelete={(id) => setDeleteId(id)}
        />
      )}

      <HistoryDetail
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />

      <Dialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this project? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-9 w-64" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      </div>
    }>
      <HistoryContent />
    </Suspense>
  );
}
