type ToggleListener = (pick: boolean) => void;

const listeners = new Set<ToggleListener>();
const ECHO_MS = 300;
let suppressUntil = 0;

export function onToggle(listener: ToggleListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitToggle(pick = false): void {
  const now = Date.now();
  if (now < suppressUntil) return;
  suppressUntil = now + ECHO_MS;
  for (const listener of listeners) listener(pick);
}
