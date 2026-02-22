import { promises as fs } from 'fs';
import path from 'path';
import { HistoryEntry } from '@/types/history';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {}
}

export async function getHistory(): Promise<HistoryEntry[]> {
  await ensureDataDir();
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function saveHistoryEntry(entry: HistoryEntry): Promise<void> {
  const history = await getHistory();
  const existingIndex = history.findIndex(h => h.id === entry.id);
  if (existingIndex >= 0) {
    history[existingIndex] = entry;
  } else {
    history.unshift(entry);
  }
  await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  const history = await getHistory();
  const filtered = history.filter(h => h.id !== id);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(filtered, null, 2));
}
