export interface SampleRoom {
  id: "living-room" | "bedroom" | "home-office";
  label: string;
  url: string;
}

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=768&h=512&q=80`;

/** A real render of the living room sample, shown when the studio first opens. */
export const LIVING_ROOM_JAPANDI_URL = "/samples/living-room-japandi.jpg";

export const SAMPLE_ROOMS: SampleRoom[] = [
  // Local files, so the studio's opening view does not depend on another host.
  { id: "living-room", label: "Living Room", url: "/samples/living-room.jpg" },
  { id: "bedroom", label: "Bedroom", url: unsplash("1595526114035-0d45ed16cfbf") },
  { id: "home-office", label: "Home Office", url: unsplash("1518455027359-f3f8164ba6bd") },
];
