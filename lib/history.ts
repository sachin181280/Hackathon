/**
 * One design history ("workspace") per source photo, held in memory and read with
 * useSyncExternalStore. localStorage only mirrors it, without any base64 images.
 */
import { createId } from "./id";
import { LIVING_ROOM_JAPANDI_URL, SAMPLE_ROOMS } from "./samples";
import { getSessionId } from "./session";
import { findTheme, THEMES } from "./themes";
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
}

export interface History {
  /** entries[0] is always the original photo. */
  entries: Design[];
  activeId: string | null;
  /** Highest version number handed out, so deleted numbers are not reused. */
  lastVersion?: number;
}

export interface Store {
  /** Keyed by sample room id, or `custom-<id>` for uploads. */
  workspaces: Record<string, History>;
  activeKey: string | null;
}

const EMPTY: Store = { workspaces: {}, activeKey: null };
const LIVING = SAMPLE_ROOMS[0];

/** What a first visit opens on: the living room sample beside its Japandi render. */
const DEFAULT_LIVING: History = {
  entries: [
    { id: "sample-living-original", kind: "original", label: "Original", imageUrl: LIVING.url },
    {
      id: "sample-living-japandi",
      kind: "restyled",
      label: "Japandi v1",
      imageUrl: LIVING_ROOM_JAPANDI_URL,
      theme: THEMES[0].name,
    },
  ],
  activeId: "sample-living-japandi",
  lastVersion: 1,
};
const DEFAULT_STORE: Store = { workspaces: { [LIVING.id]: DEFAULT_LIVING }, activeKey: LIVING.id };
export const EMPTY_HISTORY: History = { entries: [], activeId: null };

let state: Store | null = null;
const listeners = new Set<() => void>();
const storageKey = () => `design_workspaces:${getSessionId()}`;

const isInline = (url: string) => url.startsWith("data:");

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

/** Carries over the single history saved by earlier versions of the app. */
function migrate(): Store {
  const old = read<History>(`design_history:${getSessionId()}`);
  const first = old?.entries?.[0];
  if (!old || !first) return EMPTY;
  const key = SAMPLE_ROOMS.find((r) => r.url === first.imageUrl)?.id ?? `custom-${createId()}`;
  return { workspaces: { [key]: old }, activeKey: key };
}

/** Adds the default living room, without discarding work saved on an earlier sample photo. */
function withDefaults({ workspaces, activeKey }: Store): Store {
  const { [LIVING.id]: living, ...others } = workspaces;
  if (living?.entries[0]?.imageUrl === LIVING.url) {
    return { workspaces, activeKey: activeKey ?? LIVING.id };
  }
  // Designs made from the previous photo move to "Your uploads".
  if (living && living.entries.length > 1) others[`custom-${createId()}`] = living;
  return {
    workspaces: { ...others, [LIVING.id]: DEFAULT_LIVING },
    activeKey: activeKey ?? LIVING.id,
  };
}

export function getStore(): Store {
  if (state) return state;
  const saved = read<Store>(storageKey());
  state = withDefaults(saved?.workspaces ? saved : migrate());
  return state;
}

export const getServerStore = () => DEFAULT_STORE;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What gets saved: remote URLs only. A workspace without a remote original is skipped. */
function persistable({ workspaces, activeKey }: Store): Store {
  const saved: Store["workspaces"] = {};
  for (const [key, history] of Object.entries(workspaces)) {
    if (!history.entries[0] || isInline(history.entries[0].imageUrl)) continue;
    saved[key] = { ...history, entries: history.entries.filter((e) => !isInline(e.imageUrl)) };
  }
  return { workspaces: saved, activeKey: activeKey && saved[activeKey] ? activeKey : null };
}

function setStore(next: Store) {
  state = next; // memory is the source of truth, whatever storage does
  try {
    localStorage.setItem(storageKey(), JSON.stringify(persistable(next)));
  } catch (error) {
    console.warn("Could not save design history; it is kept until you reload.", error);
  }
  listeners.forEach((listener) => listener());
}

/** Applies a change to one workspace; ignored if that workspace does not exist. */
function update(key: string | null, change: (history: History) => History) {
  const store = getStore();
  const history = key ? store.workspaces[key] : undefined;
  if (!key || !history) return;
  setStore({ ...store, workspaces: { ...store.workspaces, [key]: change(history) } });
}

const updateEntries = (key: string | null, change: (entry: Design) => Design) =>
  update(key, (h) => ({ ...h, entries: h.entries.map(change) }));

/** Switches to a workspace, creating it only if it is new. Existing versions are kept. */
export function openWorkspace(key: string, originalUrl: string): string {
  const store = getStore();
  const existing = store.workspaces[key];
  if (existing) {
    setStore({ ...store, activeKey: key });
    return existing.entries[0].id;
  }
  const id = createId();
  const history: History = {
    entries: [{ id, kind: "original", label: "Original", imageUrl: originalUrl }],
    activeId: id,
  };
  setStore({ workspaces: { ...store.workspaces, [key]: history }, activeKey: key });
  return id;
}

export function addDesign(key: string, design: Omit<Design, "id" | "label">) {
  update(key, ({ entries, lastVersion = 0 }) => {
    // One running number per photo: "Japandi v1", "Japandi Edit v2".
    const version = 1 + lastVersion;
    const theme = findTheme(design.theme ?? "")?.shortName ?? "Custom";
    const edit = design.kind === "customized" ? " Edit" : "";
    const entry: Design = { ...design, id: createId(), label: `${theme}${edit} v${version}` };
    return { entries: [...entries, entry], activeId: entry.id, lastVersion: version };
  });
}

export function selectDesign(id: string) {
  update(getStore().activeKey, (h) => ({ ...h, activeId: id }));
}

export function toggleFavorite(id: string) {
  updateEntries(getStore().activeKey, (e) =>
    e.id === id ? { ...e, isFavorite: !e.isFavorite } : e,
  );
}

/** The original (first entry) can never be deleted. */
export function deleteDesign(id: string) {
  update(getStore().activeKey, (history) => {
    const { entries, activeId } = history;
    const index = entries.findIndex((e) => e.id === id);
    if (index < 1) return history;
    return {
      ...history,
      entries: entries.filter((e) => e.id !== id),
      activeId: activeId === id ? entries[index - 1].id : activeId,
    };
  });
}

export function replaceImageUrl(key: string, id: string, imageUrl: string) {
  updateEntries(key, (e) => (e.id === id ? { ...e, imageUrl } : e));
}
