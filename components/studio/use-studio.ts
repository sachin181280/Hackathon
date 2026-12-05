"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  addDesign,
  deleteDesign,
  getHistory,
  getServerHistory,
  replaceImageUrl,
  selectDesign,
  startHistory,
  subscribe,
  toggleFavorite,
} from "@/lib/history";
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

export function useStudio() {
  const history = useSyncExternalStore(subscribe, getHistory, getServerHistory);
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
    startHistory(sample.url);
  }

  async function selectFile(file: File) {
    const id = startSelection();
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_UPLOAD_BYTES) return setError("Please choose an image under 15 MB.");

    setUploading(true);
    try {
      const { blob, dataUrl } = await prepareImage(file);
      if (id !== selection.current) return;
      const entryId = startHistory(dataUrl); // preview immediately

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
        if (id === selection.current) replaceImageUrl(entryId, url);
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

  /** Runs one AI request, discarding the outcome if the photo changed meanwhile. */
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
      if (id !== selection.current) return;
      onSuccess(data);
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
    if (!original) return;
    setBrushMode(false);
    const body: RestyleRequest = { imageUrl: original.imageUrl, theme, preferences };
    return run(
      "restyle",
      () => postJson<RestyleResponse>(endpoint("/api/restyle"), body),
      (data) =>
        addDesign({
          kind: "restyled",
          imageUrl: data.generatedImageUrl,
          prompt: data.synthesizedPrompt,
          anchors: data.extractedAnchors,
          demo: data.demo,
          theme: body.theme,
        }),
    );
  }

  function applyEdit(instruction: string, brush: BrushExport | null) {
    if (!current) return;
    const body: CustomizeRequest = { currentImageUrl: current.imageUrl, instruction, ...brush };
    return run(
      "edit",
      () => postJson<CustomizeResponse>(endpoint("/api/customize"), body),
      (data) => {
        if (!data.editedImageUrl) throw new Error("The server returned no edited image.");
        addDesign({
          kind: "customized",
          imageUrl: data.editedImageUrl,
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
    selectSample,
    selectFile,
    selectDesign,
    deleteDesign,
    toggleFavorite,
    generate,
    applyEdit,
  };
}

export type Studio = ReturnType<typeof useStudio>;
