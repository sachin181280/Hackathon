/**
 * Static "what this style looks like" photos. They are stock photos of other rooms,
 * not renders of the sample photo, and cost no AI calls.
 */
import type { History } from "./history";
import { SAMPLE_ROOMS, type SampleRoom } from "./samples";
import { findTheme } from "./themes";

export type RoomId = SampleRoom["id"];
export type ThemeId = "japandi" | "mid-century" | "indian-luxury" | "industrial";

export const THEME_ROOM_PREVIEWS: Record<RoomId, Record<ThemeId, string>> = {
  "living-room": {
    japandi: "1772797583328-f83bc3f94f80",
    "mid-century": "1618221381711-42ca8ab6e908",
    "indian-luxury": "1787390629829-abb32b3025c5",
    industrial: "1759264244827-1dde5bee00a5",
  },
  bedroom: {
    japandi: "1699869653495-fe26f4c70b3e",
    "mid-century": "1713365963723-655fa464b681",
    "indian-luxury": "1784346344212-2c92e70d0750",
    industrial: "1524061614234-8449637d36ce",
  },
  "home-office": {
    japandi: "1766330977451-de1b64b5e641",
    "mid-century": "1763616310331-a33f9e198554",
    "indian-luxury": "1762417691650-f2e4bcca7eaf",
    industrial: "1763306934305-39de4bbf19d9",
  },
};

export const THEME_SIGNATURES: Record<ThemeId, string> = {
  japandi: "Low-profile pale oak furniture, textured bouclé, muted sage & warm linen tones",
  "mid-century": "Walnut pieces on tapered legs, cognac leather, mustard & teal accents, brass lamps",
  "indian-luxury": "Carved teak, jali lattice, handwoven silks, jewel tones & warm brass",
  industrial: "Exposed brick, black steel frames, concrete, distressed leather & Edison bulbs",
};

export const previewUrl = (photoId: string, width: number, height: number) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&h=${height}&q=80`;

export function getSampleRoom(imageUrl: string | undefined) {
  return SAMPLE_ROOMS.find((room) => room.url === imageUrl);
}

export const themeIdOf = (themeName: string) =>
  (findTheme(themeName)?.id ?? "japandi") as ThemeId;

/** True while a sample room is loaded and nothing has been generated from it. */
export const isStylePreview = (history: History) =>
  history.entries.length === 1 && Boolean(getSampleRoom(history.entries[0].imageUrl));
