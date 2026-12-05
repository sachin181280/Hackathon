export interface SampleRoom {
  id: "living-room" | "bedroom" | "home-office";
  label: string;
  url: string;
}

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=768&h=512&q=80`;

export const SAMPLE_ROOMS: SampleRoom[] = [
  { id: "living-room", label: "Living Room", url: unsplash("1583847268964-b28dc8f51f92") },
  { id: "bedroom", label: "Bedroom", url: unsplash("1595526114035-0d45ed16cfbf") },
  { id: "home-office", label: "Home Office", url: unsplash("1518455027359-f3f8164ba6bd") },
];
