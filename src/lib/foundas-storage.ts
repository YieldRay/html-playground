import { base64UrlDecode, base64UrlEncode } from "./foundas";

const KEY_PREFIX = "html-playground:foundas:key:";
const PASSWORD_PREFIX = "html-playground:foundas:password:";
const LAST_SLUG_KEY = "html-playground:foundas:last-slug";

export function loadFoundAsSeed(slug: string): Uint8Array | null {
  try {
    const stored = window.localStorage.getItem(KEY_PREFIX + slug);
    if (!stored) return null;
    const bytes = base64UrlDecode(stored);
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}

export function saveFoundAsSeed(slug: string, seed: Uint8Array): void {
  try {
    window.localStorage.setItem(KEY_PREFIX + slug, base64UrlEncode(seed));
  } catch {
    // Storage can be unavailable in restricted contexts.
  }
}

export function clearFoundAsSeed(slug: string): void {
  try {
    window.localStorage.removeItem(KEY_PREFIX + slug);
  } catch {
    // Ignore storage failures.
  }
}

export function loadFoundAsPassword(slug: string): string | null {
  try {
    return window.localStorage.getItem(PASSWORD_PREFIX + slug);
  } catch {
    return null;
  }
}

export function saveFoundAsPassword(slug: string, password: string): void {
  try {
    window.localStorage.setItem(PASSWORD_PREFIX + slug, password);
  } catch {
    // Storage can be unavailable in restricted contexts.
  }
}

export function clearFoundAsPassword(slug: string): void {
  try {
    window.localStorage.removeItem(PASSWORD_PREFIX + slug);
  } catch {
    // Ignore storage failures.
  }
}

export function loadLastFoundAsSlug(): string {
  try {
    return window.localStorage.getItem(LAST_SLUG_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveLastFoundAsSlug(slug: string): void {
  try {
    window.localStorage.setItem(LAST_SLUG_KEY, slug);
  } catch {
    // Ignore storage failures.
  }
}
