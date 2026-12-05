let counter = 0;

/** Unique id for React keys and history entries. */
export function createId(): string {
  // randomUUID only exists in secure contexts (https or localhost), not on LAN http.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  counter += 1;
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 8)}`;
}
