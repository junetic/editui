import type { Edit, SentBatch } from './types';

function isEdit(value: unknown): value is Edit {
  if (typeof value !== 'object' || value === null) return false;
  const edit = value as Partial<Edit>;
  return typeof edit.id === 'string' && typeof edit.instruction === 'string' && Array.isArray(edit.elements);
}

export async function loadEdits(key: string): Promise<Edit[]> {
  const stored = await browser.storage.local.get(key);
  const value = stored[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isEdit);
}

function isSentBatch(value: unknown): value is SentBatch {
  if (typeof value !== 'object' || value === null) return false;
  const batch = value as Partial<SentBatch>;
  return typeof batch.id === 'string' && typeof batch.sentAt === 'number' && typeof batch.prompt === 'string' && Array.isArray(batch.edits);
}

export async function loadSent(key: string): Promise<SentBatch[]> {
  const stored = await browser.storage.local.get(key);
  const value = stored[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isSentBatch);
}

/** Saves in one write, so a reload cannot land between clearing the edits and filing them as sent. */
export async function savePage(items: Record<string, Edit[] | SentBatch[]>): Promise<void> {
  await browser.storage.local.set(items);
}
