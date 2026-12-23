import { strFromU8, strToU8, unzlibSync, zlibSync } from "fflate";

function toBase64Url(binary: string): string {
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  return atob(normalized + padding);
}

export function encodeCode(code: string): string {
  const compressed = zlibSync(strToU8(code), { level: 9 });
  return toBase64Url(strFromU8(compressed, true));
}

export function decodeCode(encoded: string): string | null {
  if (!encoded) return null;
  try {
    const compressed = strToU8(fromBase64Url(encoded), true);
    return strFromU8(unzlibSync(compressed));
  } catch {
    return null;
  }
}

export type HashRoute =
  | { kind: "editor"; encoded: string | null }
  | { kind: "preview"; encoded: string };

export function parseHashRoute(hash: string): HashRoute {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (raw.startsWith("~")) {
    return { kind: "preview", encoded: raw.slice(1) };
  }
  return { kind: "editor", encoded: raw || null };
}

export function getBaseUrl(): string {
  return window.location.href.split("#")[0];
}
