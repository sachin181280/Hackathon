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
  /** Source dimensions, so the render keeps the photo's aspect ratio. */
  width?: number;
  height?: number;
}

export interface RestyleResponse {
  generatedImageUrl: string;
  extractedAnchors: RoomAnchors;
  synthesizedPrompt: string;
  /** True when the result is mock data, not generated from the input photo. */
  demo: boolean;
}

export interface ApiError {
  error: string;
}
