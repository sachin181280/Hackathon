import "server-only";

const SECRETS = ["GEMINI_API_KEY", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"] as const;

/**
 * Readable text from a provider error (message, JSON body or Error),
 * with our credentials removed so it can be shown in the browser.
 */
export function upstreamMessage(error: unknown): string {
  let text = error instanceof Error ? error.message : String(error);
  try {
    const body = JSON.parse(text) as {
      error?: { message?: string };
      errors?: { message?: string }[];
    };
    text = body.error?.message ?? body.errors?.[0]?.message ?? text;
  } catch {
    // Not JSON: keep as is.
  }
  for (const name of SECRETS) {
    const value = process.env[name];
    if (value) text = text.replaceAll(value, "[redacted]");
  }
  return text.slice(0, 300);
}
