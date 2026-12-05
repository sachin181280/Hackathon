/** Design history, persisted in localStorage and read with useSyncExternalStore. */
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

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function startHistory(imageUrl: string): string {
  const id = newId();
  setHistory({ entries: [{ id, kind: "original", label: "Original", imageUrl }], activeId: id });
  return id;
}

export function addDesign(design: Omit<Design, "id" | "label">) {
  const { entries } = getHistory();
  // Labels end in a running version number: "Restyled v1", "Customized v2".
  const version = 1 + Math.max(0, ...entries.map((e) => Number(e.label.split(" v")[1]) || 0));
  const name = design.kind === "restyled" ? "Restyled" : "Customized";
  const entry: Design = { ...design, id: newId(), label: `${name} v${version}` };
  const [original, ...rest] = entries;
  setHistory({
    entries: [original, ...[...rest, entry].slice(-(MAX_ENTRIES - 1))],
    activeId: entry.id,
  });
}

export function selectDesign(id: string) {
  setHistory({ ...getHistory(), activeId: id });
}

export function replaceImageUrl(id: string, imageUrl: string) {
  const history = getHistory();
  setHistory({
    ...history,
    entries: history.entries.map((e) => (e.id === id ? { ...e, imageUrl } : e)),
  });
}
