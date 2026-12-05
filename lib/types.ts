export interface RoomAnchors {
  roomType: string;
  windows: string;
  doors: string;
  ceiling: string;
  floorLayout: string;
  furniture: string[];
}

export interface RestyleRequest {
  /** Public https URL or base64 data URL of the room photo. */
  imageUrl: string;
  theme: string;
  preferences?: string;
}

export interface RestyleResponse {
  generatedImageUrl: string;
  extractedAnchors: RoomAnchors;
  synthesizedPrompt: string;
  /** True when the result is mock data, not generated from the input photo. */
  demo: boolean;
  /** True when Gemini was unavailable and a basic prompt was used instead. */
  usedFallback?: boolean;
}

export interface CustomizeRequest {
  currentImageUrl: string;
  /** PNG data URL, white where the user brushed. */
  maskBase64?: string;
  /** Data URL of the photo with translucent brush strokes on top. */
  compositeHighlightBase64?: string;
  /** Where the brushed area sits, e.g. "on the left in the foreground". */
  spatialHint?: string;
  instruction: string;
}

export interface CustomizeResponse {
  editedImageUrl: string;
  appliedPrompt: string;
  demo: boolean;
  usedFallback?: boolean;
}

export interface HealthResponse {
  hasGemini: boolean;
  hasCloudflare: boolean;
  hasSupabase: boolean;
}

export interface ApiError {
  error: string;
}
