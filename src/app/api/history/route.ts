import { NextRequest, NextResponse } from 'next/server';
import { getHistory, saveHistoryEntry, deleteHistoryEntry } from '@/lib/storage';
import { HistoryEntry } from '@/types/history';

export async function GET() {
  try {
    const history = await getHistory();
    return NextResponse.json(history);
  } catch (error) {
    console.error('History fetch error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch history' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const entry = await request.json() as HistoryEntry;

    if (!entry.id) {
      return NextResponse.json(
        { error: 'History entry must have an id' },
        { status: 400 }
      );
    }

    await saveHistoryEntry(entry);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('History save error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save history entry' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json() as { id: string };

    if (!body.id) {
      return NextResponse.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    await deleteHistoryEntry(body.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('History delete error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete history entry' },
      { status: 500 }
    );
  }
}
