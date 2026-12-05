/** Design history, persisted in localStorage and read with useSyncExternalStore. */
import { createId } from "./id";
import { getSessionId } from "./session";
import type { RoomAnchors } from "./types";

export interface Design {
  id: string;
  kind: "original" | "restyled" | "customized";
  label: string;
  imageUrl: string;
  prompt?: string;
  anchors?: RoomAnchors;
  demo?: boolean;
  /** Theme of the restyle this version descends from. */
  theme?: string;
  isFavorite?: boolean;
  isFinalPick?: boolean;
}

export interface History {
  /** entries[0] is always the original photo. */
  entries: Design[];
  activeId: string | null;
}

const MAX_ENTRIES = 12;
const EMPTY: History = { entries: [], activeId: null };

let state: History | null = null;
const listeners = new Set<() => void>();
const storageKey = () => `design_history:${getSessionId()}`;

export function getHistory(): History {
  if (state) return state;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()) ?? "null") as History | null;
    state = saved && Array.isArray(saved.entries) ? saved : EMPTY;
  } catch {
    state = EMPTY;
  }
  return state;
}

export const getServerHistory = () => EMPTY;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setHistory(next: History) {
  state = next;
  try {
    localStorage.setItem(storageKey(), JSON.stringify(next));
  } catch {
    // Quota exceeded or storage blocked: history still works until reload.
  }
  listeners.forEach((listener) => listener());
}

export function startHistory(imageUrl: string): string {
  const id = createId();
  setHistory({ entries: [{ id, kind: "original", label: "Original", imageUrl }], activeId: id });
  return id;
}

export function addDesign(design: Omit<Design, "id" | "label">) {
  const { entries } = getHistory();
  // Labels end in a running version number: "Restyled v1", "Edited v2".
  const version = 1 + Math.max(0, ...entries.map((e) => Number(e.label.split(" v")[1]) || 0));
  const name = design.kind === "restyled" ? "Restyled" : "Edited";
  const entry: Design = { ...design, id: createId(), label: `${name} v${version}` };
  const next = [...entries, entry];
  // Over the limit, drop the oldest version the user has not kept.
  while (next.length > MAX_ENTRIES) {
    const spare = next.findIndex(
      (e, i) => i > 0 && i < next.length - 1 && !e.isFavorite && !e.isFinalPick,
    );
    next.splice(spare > 0 ? spare : 1, 1);
  }
  setHistory({ entries: next, activeId: entry.id });
}

function updateEntries(update: (entry: Design) => Design) {
  const history = getHistory();
  setHistory({ ...history, entries: history.entries.map(update) });
}

export function toggleFavorite(id: string) {
  updateEntries((e) => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e));
}

/** Only one version can be the final pick. */
export function markFinalPick(id: string) {
  updateEntries((e) => ({ ...e, isFinalPick: e.id === id }));
}

/** The original (first entry) can never be deleted. */
export function deleteDesign(id: string) {
  const { entries, activeId } = getHistory();
  const index = entries.findIndex((e) => e.id === id);
  if (index < 1) return;
  setHistory({
    entries: entries.filter((e) => e.id !== id),
    activeId: activeId === id ? entries[index - 1].id : activeId,
  });
}

export function selectDesign(id: string) {
  setHistory({ ...getHistory(), activeId: id });
}

export function replaceImageUrl(id: string, imageUrl: string) {
  updateEntries((e) => (e.id === id ? { ...e, imageUrl } : e));
}
