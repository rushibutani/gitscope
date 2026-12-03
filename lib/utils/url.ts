/** A scheme, as opposed to a host followed by a port ("example.com:8080"). */
const SCHEME = /^[a-z][a-z0-9+.-]*:(?!\d)/i;

/**
 * The website on a GitHub profile is free text. Returns a safe HTTP(S) URL
 * for it, or undefined when it should not be linked.
 */
export function safeWebsiteUrl(value: string): string | undefined {
  const text = value.trim();
  if (!text || /\s/.test(text)) return undefined;
  try {
    const url = new URL(
      SCHEME.test(text) ? text : `https://${text.replace(/^\/+/, "")}`
    );
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    // Credentials in a link are a common way to disguise the real host.
    if (url.username || url.password) return undefined;
    if (!url.hostname.includes(".")) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}
