import { hashes, keygen, sign as edSign } from "@noble/ed25519";
import { sha512 } from "@noble/hashes/sha2.js";
import { encode } from "cbor-x";

// Wire SHA-512 so the synchronous ed25519 API works (RFC 8032).
hashes.sha512 = sha512;

export const FOUNDAS_API_URL = "https://be.found.as/";
export const FOUNDAS_PROXY_URL = "https://proxy.scalar.com/?scalar_url=";
export const FOUNDAS_PAGE_BASE = "https://found.as/";
export const FOUNDAS_EDITOR_BASE = "https://be.found.as/";

export const PageType = {
  HtmlPage: 0,
} as const;

export interface FoundAsKeyPair {
  /** 32-byte public key. Identifies the page to the API. */
  publicKey: Uint8Array;
  /** 64-byte secret key: 32-byte seed followed by the public key. */
  secretKey: Uint8Array;
}

export interface PublishHtmlOptions {
  slug: string;
  html: string;
  /** 32-byte seed. A random one is generated when omitted. */
  seed?: Uint8Array;
  /** Pre-derived key pair (for example from a slug + password). */
  keyPair?: FoundAsKeyPair;
  apiUrl?: string;
  fetch?: typeof fetch;
}

export interface PublishHtmlResult {
  slug: string;
  pageUrl: string;
  editorUrl: string;
  keyPair: FoundAsKeyPair;
}

/** Generate a key pair, optionally from a 32-byte seed for deterministic keys. */
export function generateKeyPair(seed?: Uint8Array): FoundAsKeyPair {
  if (seed !== undefined && seed.length !== 32) {
    throw new RangeError(`seed must be 32 bytes, got ${seed.length}`);
  }
  const { secretKey: seedBytes, publicKey } = keygen(seed);
  const secretKey = new Uint8Array(64);
  secretKey.set(seedBytes);
  secretKey.set(publicKey, 32);
  return { publicKey, secretKey };
}

const PBKDF2_ITERATIONS = 100_000;

/**
 * Derive the key pair of a password-protected page:
 * PBKDF2-SHA256 over the password with salt `found.as/{slug}`, 100 000 iterations,
 * 256-bit seed.
 */
export async function deriveKeyPair(slug: string, password: string): Promise<FoundAsKeyPair> {
  const subtle = globalThis.crypto.subtle;
  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const seed = await subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(`found.as/${slug}`),
      iterations: PBKDF2_ITERATIONS,
    },
    baseKey,
    256
  );
  return generateKeyPair(new Uint8Array(seed));
}

/** Base64url-encode without padding, matching found.as editor links. */
export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Decode base64url, tolerating missing padding. */
export function base64UrlDecode(text: string): Uint8Array {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** 64-byte ed25519 signature followed by the message (tweetnacl layout). */
function signMessage(message: Uint8Array, secretKey: Uint8Array): Uint8Array {
  const signature = edSign(message, secretKey.subarray(0, 32));
  const signed = new Uint8Array(64 + message.length);
  signed.set(signature);
  signed.set(message, 64);
  return signed;
}

function requestUrl(input: RequestInfo | URL): string {
  return input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
}

/**
 * be.found.as sends no CORS headers, so browsers cannot call its API directly.
 * proxy.scalar.com forwards the request and returns permissive CORS headers.
 */
export function foundAsProxyFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return globalThis.fetch(`${FOUNDAS_PROXY_URL}${encodeURIComponent(requestUrl(input))}`, init);
}

export function getFoundAsPageUrl(slug: string): string {
  return `${FOUNDAS_PAGE_BASE}${slug}`;
}

export function getFoundAsEditorUrl(slug: string, keyPair: FoundAsKeyPair): string {
  const seed = base64UrlEncode(keyPair.secretKey.subarray(0, 32));
  return `${FOUNDAS_EDITOR_BASE}${slug}#${seed}`;
}

/**
 * Publish an HTML page (prod bundle) to found.as:
 * POST {apiUrl}api with CBOR [1, publicKey, sign(CBOR([timestamp, slug, CBOR(state), CBOR(bundle)]))].
 */
export async function publishHtmlPage(options: PublishHtmlOptions): Promise<PublishHtmlResult> {
  const { slug, html } = options;
  const keyPair = options.keyPair ?? generateKeyPair(options.seed);
  const state = { type: PageType.HtmlPage, html };
  const bundle = { html };
  const payload = [Date.now() / 1000, slug, encode(state), encode(bundle)];
  const signed = signMessage(new Uint8Array(encode(payload)), keyPair.secretKey);
  const body = new Uint8Array(encode([1, keyPair.publicKey, signed]));

  const fetchImpl = options.fetch ?? foundAsProxyFetch;
  const response = await fetchImpl(new URL("api", options.apiUrl ?? FOUNDAS_API_URL), {
    method: "POST",
    headers: { "content-type": "application/cbor" },
    body,
  });

  if (!response.ok) {
    const text = (await response.text()).trim();
    throw new Error(
      `found.as publish failed: HTTP ${response.status}${text ? ` (${text})` : ""}`
    );
  }

  return {
    slug,
    pageUrl: getFoundAsPageUrl(slug),
    editorUrl: getFoundAsEditorUrl(slug, keyPair),
    keyPair,
  };
}
