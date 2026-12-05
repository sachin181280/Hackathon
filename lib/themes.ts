export interface Theme {
  id: string;
  name: string;
  /** Used in version names such as "Japandi v1". */
  shortName: string;
  tagline: string;
  /** Palette preview shown on the selector card. */
  swatches: [string, string, string, string];
  /** Design direction handed to the prompt synthesizer. */
  direction: string;
  demoImageUrl: string;
}

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=768&h=512&q=80`;

export const THEMES: Theme[] = [
  {
    id: "japandi",
    name: "Japandi Minimalist",
    shortName: "Japandi",
    tagline: "Calm, natural, uncluttered",
    swatches: ["#ede6da", "#c8b08c", "#8a8f7a", "#3b3732"],
    direction:
      "light ash and oak wood, linen, low-profile furniture, muted warm neutrals, paper lantern lighting, negative space",
    demoImageUrl: unsplash("1586023492125-27b2c045efd7"),
  },
  {
    id: "mid-century",
    name: "Warm Mid-Century Modern",
    shortName: "Warm Mid-Century",
    tagline: "Walnut, tan leather, brass",
    swatches: ["#e9dcc3", "#c9772f", "#6e4224", "#2f4a45"],
    direction:
      "walnut furniture with tapered legs, cognac leather, mustard and teal accents, brass globe lamps",
    demoImageUrl: unsplash("1600210492486-724fe5c67fb0"),
  },
  {
    id: "indian-luxury",
    name: "Contemporary Indian Luxury",
    shortName: "Indian Luxury",
    tagline: "Rich textiles, carved detail",
    swatches: ["#f1e3c6", "#b8892b", "#8c2f39", "#14433d"],
    direction:
      "teak wood, jali lattice details, brass accents, handwoven silk textiles, jewel tones, marble, warm ambient light",
    demoImageUrl: unsplash("1616594039964-ae9021a400a0"),
  },
  {
    id: "industrial",
    name: "Industrial Loft",
    shortName: "Industrial Loft",
    tagline: "Steel, brick, concrete",
    swatches: ["#b9b4ae", "#9a5440", "#55524f", "#1f1e1d"],
    direction:
      "exposed brick, polished concrete, black steel frames, distressed leather, Edison bulb pendants",
    demoImageUrl: unsplash("1600607687939-ce8a6c25118c"),
  },
];

export const findTheme = (name: string) => THEMES.find((t) => t.name === name);
