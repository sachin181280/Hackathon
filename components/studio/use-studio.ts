"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  addDesign,
  deleteDesign,
  EMPTY_HISTORY,
  getServerStore,
  getStore,
  openWorkspace,
  replaceImageUrl,
  selectDesign,
  subscribe,
  toggleFavorite,
} from "@/lib/history";
import { createId } from "@/lib/id";
import { MAX_UPLOAD_BYTES, prepareImage } from "@/lib/image";
import type { SampleRoom } from "@/lib/samples";
import { getSessionId } from "@/lib/session";
import { getSupabase, uploadToRooms } from "@/lib/supabase";
import { THEMES } from "@/lib/themes";
import type {
  ApiError,
  CustomizeRequest,
  CustomizeResponse,
  RestyleRequest,
  RestyleResponse,
} from "@/lib/types";
import type { BrushExport } from "./brush-canvas";

/** Matches the routes' maxDuration. */
const REQUEST_TIMEOUT_MS = 300_000;

async function postJson<T extends object>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (e) {
    throw new Error(
      e instanceof Error && e.name === "TimeoutError"
        ? "The request took too long and was cancelled. Please try again."
        : "Could not reach the app server. Check that it is running.",
    );
  }
  const data = (await res.json().catch(() => null)) as T | ApiError | null;
  if (!res.ok || !data || "error" in data) {
    throw new Error(data && "error" in data ? data.error : `Request failed (${res.status}).`);
  }
  return data;
}

/** The server cannot fetch this site's own files, so local samples are sent as data. */
async function toRequestImage(url: string): Promise<string> {
  if (!url.startsWith("/")) return url;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not load the sample photo. Please try again.");
  const file = new File([await res.blob()], "sample.jpg", { type: "image/jpeg" });
  return (await prepareImage(file)).dataUrl;
}

export function useStudio() {
  const { workspaces, activeKey } = useSyncExternalStore(subscribe, getStore, getServerStore);
  const history = (activeKey && workspaces[activeKey]) || EMPTY_HISTORY;
  const uploads = Object.entries(workspaces)
    .filter(([key]) => key.startsWith("custom-"))
    .map(([key, h]) => ({ key, imageUrl: h.entries[0].imageUrl, versions: h.entries.length - 1 }));
  const [demoMode, setDemoMode] = useState(false);
  const [theme, setTheme] = useState(THEMES[0].name);
  const [preferences, setPreferences] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState<"restyle" | "edit" | null>(null);
  const [brushMode, setBrushMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Bumped on every new photo so a slow upload cannot overwrite a newer choice.
  const selection = useRef(0);

  const original = history.entries[0] ?? null;
  const current = history.entries.find((e) => e.id === history.activeId) ?? original;
  const endpoint = (path: string) => `${path}${demoMode ? "?demo=true" : ""}`;

  function resetMessages() {
    setError(null);
    setNotice(null);
  }

  function startSelection() {
    resetMessages();
    setBrushMode(false);
    return ++selection.current;
  }

  function selectSample(sample: SampleRoom) {
    startSelection();
    setUploading(false);
    openWorkspace(sample.id, sample.url);
  }

  function selectUpload(key: string) {
    startSelection();
    setUploading(false);
    openWorkspace(key, workspaces[key].entries[0].imageUrl);
  }

  async function selectFile(file: File) {
    const id = startSelection();
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_UPLOAD_BYTES) return setError("Please choose an image under 15 MB.");

    setUploading(true);
    try {
      const { blob, dataUrl } = await prepareImage(file);
      if (id !== selection.current) return;
      const workspace = `custom-${createId()}`;
      const entryId = openWorkspace(workspace, dataUrl); // preview immediately

      if (!getSupabase()) {
        setNotice("Supabase is not configured, so the photo stays in your browser.");
        return;
      }
      try {
        const url = await uploadToRooms(
          `uploads/${getSessionId()}/${Date.now()}.jpg`,
          blob,
          "image/jpeg",
        );
        // Applies even if the user has moved to another room meanwhile.
        replaceImageUrl(workspace, entryId, url);
      } catch (e) {
        console.warn(e);
        if (id === selection.current) {
          setNotice("Cloud upload failed; the photo will be sent directly instead.");
        }
      }
    } catch {
      if (id === selection.current) setError("Could not read that image. Try a JPEG or PNG.");
    } finally {
      if (id === selection.current) setUploading(false);
    }
  }

  /** Runs one AI request. Its result is filed under the room it was made for. */
  async function run<T extends { demo: boolean; usedFallback?: boolean }>(
    kind: "restyle" | "edit",
    request: () => Promise<T>,
    onSuccess: (data: T) => void,
  ) {
    const id = selection.current;
    setBusy(kind);
    resetMessages();
    try {
      const data = await request();
      onSuccess(data); // never discard a finished render
      if (id !== selection.current) return;
      if (data.demo && !demoMode) {
        setNotice("API keys are not fully configured, so this is a demo result.");
      } else if (data.usedFallback) {
        setNotice("Gemini was unavailable, so a basic prompt was used. Check the result.");
      }
    } catch (e) {
      if (id === selection.current) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    } finally {
      setBusy(null);
    }
  }

  function generate() {
    if (!original || !activeKey) return;
    setBrushMode(false);
    return run(
      "restyle",
      async () => {
        const imageUrl = await toRequestImage(original.imageUrl);
        const body: RestyleRequest = { imageUrl, theme, preferences };
        return postJson<RestyleResponse>(endpoint("/api/restyle"), body);
      },
      (data) =>
        addDesign(activeKey, {
          kind: "restyled",
          imageUrl: data.generatedImageUrl,
          prompt: data.synthesizedPrompt,
          anchors: data.extractedAnchors,
          demo: data.demo,
          theme,
        }),
    );
  }

  function applyEdit(instruction: string, brush: BrushExport | null) {
    if (!current || !activeKey) return;
    let sentImageUrl = current.imageUrl;
    return run(
      "edit",
      async () => {
        sentImageUrl = await toRequestImage(current.imageUrl);
        const body: CustomizeRequest = { currentImageUrl: sentImageUrl, instruction, ...brush };
        return postJson<CustomizeResponse>(endpoint("/api/customize"), body);
      },
      (data) => {
        if (!data.editedImageUrl) throw new Error("The server returned no edited image.");
        addDesign(activeKey, {
          kind: "customized",
          // A demo edit echoes its input; keep the short sample path if that was it.
          imageUrl:
            data.editedImageUrl === sentImageUrl ? current.imageUrl : data.editedImageUrl,
          prompt: data.appliedPrompt,
          anchors: current.anchors,
          // Inherit the edited version's theme; an original has none yet.
          theme: current.theme ?? theme,
          // An unchanged demo result keeps the demo label of what it was made from.
          demo: data.demo || current.demo,
        });
        // Stay in brush mode: the new version is shown with a clean canvas.
      },
    );
  }

  return {
    demoMode,
    setDemoMode,
    history,
    original,
    current,
    theme,
    setTheme,
    preferences,
    setPreferences,
    uploading,
    busy,
    isCustomizing: busy === "edit",
    brushMode,
    setBrushMode,
    error,
    notice,
    uploads,
    activeKey,
    selectSample,
    selectUpload,
    selectFile,
    selectDesign,
    deleteDesign,
    toggleFavorite,
    generate,
    applyEdit,
  };
}

export type Studio = ReturnType<typeof useStudio>;
