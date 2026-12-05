"use client";

import { useRef, useState } from "react";
import { MAX_UPLOAD_BYTES, prepareImage } from "@/lib/image";
import type { SampleRoom } from "@/lib/samples";
import { getSessionId } from "@/lib/session";
import { getSupabase, uploadToRooms } from "@/lib/supabase";
import { THEMES } from "@/lib/themes";
import type { ApiError, RestyleRequest, RestyleResponse } from "@/lib/types";

export interface RoomSource {
  label: string;
  /** Shown on the canvas. */
  previewUrl: string;
  /** Sent to the API: the Supabase URL, sample URL, or a data URL fallback. */
  imageUrl: string;
  width: number;
  height: number;
}

export function useStudio() {
  const [demoMode, setDemoMode] = useState(false);
  const [source, setSource] = useState<RoomSource | null>(null);
  const [theme, setTheme] = useState(THEMES[0].name);
  const [preferences, setPreferences] = useState("");
  const [result, setResult] = useState<RestyleResponse | null>(null);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Bumped on every new photo so a slow upload cannot overwrite a newer choice.
  const selection = useRef(0);

  function startSelection() {
    setError(null);
    setNotice(null);
    return ++selection.current;
  }

  function selectSample(sample: SampleRoom) {
    startSelection();
    setUploading(false);
    setResult(null);
    setSource({
      label: sample.label,
      previewUrl: sample.url,
      imageUrl: sample.url,
      width: 768,
      height: 512,
    });
  }

  async function selectFile(file: File) {
    const id = startSelection();
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_UPLOAD_BYTES) return setError("Please choose an image under 15 MB.");

    setUploading(true);
    try {
      const { blob, dataUrl, width, height } = await prepareImage(file);
      if (id !== selection.current) return;
      setResult(null);
      setSource({ label: file.name, previewUrl: dataUrl, imageUrl: dataUrl, width, height });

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
        if (id === selection.current) {
          setSource((current) => current && { ...current, imageUrl: url });
        }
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

  async function generate() {
    if (!source) return;
    const id = selection.current;
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const body: RestyleRequest = {
        imageUrl: source.imageUrl,
        theme,
        preferences,
        width: source.width,
        height: source.height,
      };
      const res = await fetch(`/api/restyle${demoMode ? "?demo=true" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as RestyleResponse | ApiError | null;
      if (id !== selection.current) return;
      if (!res.ok || !data || "error" in data) {
        throw new Error(data && "error" in data ? data.error : `Request failed (${res.status}).`);
      }
      setResult(data);
      if (data.demo && !demoMode) {
        setNotice("API keys are not fully configured, so this is a demo result.");
      }
    } catch (e) {
      if (id === selection.current) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    } finally {
      setGenerating(false);
    }
  }

  return {
    demoMode,
    setDemoMode,
    source,
    theme,
    setTheme,
    preferences,
    setPreferences,
    result,
    uploading,
    generating,
    error,
    notice,
    selectSample,
    selectFile,
    generate,
  };
}

export type Studio = ReturnType<typeof useStudio>;
