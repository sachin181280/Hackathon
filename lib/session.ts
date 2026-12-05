const KEY = "session_id";

/** Anonymous per-browser id; there is no login. */
export function getSessionId(): string {
  try {
    const existing = localStorage.getItem(KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    // Storage blocked, or randomUUID unavailable on non-secure (LAN http) origins.
    return `anon-${Date.now().toString(36)}`;
  }
}
