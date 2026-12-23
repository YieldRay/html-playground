import { hashes, verify } from "@noble/ed25519";
import { sha512 } from "@noble/hashes/sha2.js";
import { decode } from "cbor-x";
import { describe, expect, it } from "vitest";

import {
  base64UrlDecode,
  base64UrlEncode,
  FOUNDAS_PROXY_URL,
  generateKeyPair,
  PageType,
  publishHtmlPage,
} from "./foundas";

hashes.sha512 = sha512;

describe("found.as client", () => {
  it("generates deterministic key pairs and base64url seeds", () => {
    const seed = new Uint8Array(32).fill(7);
    const first = generateKeyPair(seed);
    const second = generateKeyPair(seed);
    expect(first.publicKey.length).toBe(32);
    expect(first.secretKey.length).toBe(64);
    expect(first.publicKey).toEqual(second.publicKey);
    expect(first.secretKey).toEqual(second.secretKey);

    const encoded = base64UrlEncode(seed);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(base64UrlDecode(encoded)).toEqual(seed);
    expect(base64UrlDecode(`${encoded}=`)).toEqual(seed);
    expect(() => generateKeyPair(new Uint8Array(31))).toThrow(/32 bytes/);
  });

  it("publishes an HTML page with a signed CBOR payload", async () => {
    const html = "<!doctype html><h1>published</h1>";
    const seed = new Uint8Array(32).fill(9);
    let requestUrl = "";
    let requestInit: RequestInit | undefined;
    const before = Date.now() / 1000;

    const result = await publishHtmlPage({
      slug: "demo",
      html,
      seed,
      fetch: (async (url: RequestInfo | URL, init?: RequestInit) => {
        requestUrl = String(url);
        requestInit = init;
        return new Response(null, { status: 200 });
      }) as typeof fetch,
    });

    expect(requestUrl).toBe("https://be.found.as/api");
    expect(requestInit?.method).toBe("POST");
    expect((requestInit?.headers as Record<string, string>)["content-type"]).toBe("application/cbor");

    const [op, publicKey, signed] = decode(requestInit?.body as Uint8Array) as [
      number,
      Uint8Array,
      Uint8Array,
    ];
    expect(op).toBe(1);
    expect(publicKey).toEqual(result.keyPair.publicKey);
    expect(publicKey.length).toBe(32);
    expect(signed.length).toBeGreaterThan(64);

    const message = signed.subarray(64);
    const signature = signed.subarray(0, 64);
    expect(verify(signature, message, publicKey)).toBe(true);

    const [timestamp, slug, stateBytes, bundleBytes] = decode(message) as [
      number,
      string,
      Uint8Array,
      Uint8Array,
    ];
    expect(timestamp).toBeGreaterThanOrEqual(before);
    expect(timestamp).toBeLessThanOrEqual(Date.now() / 1000);
    expect(slug).toBe("demo");
    expect(decode(stateBytes)).toEqual({ type: PageType.HtmlPage, html });
    expect(decode(bundleBytes)).toEqual({ html });

    expect(result.pageUrl).toBe("https://found.as/demo");
    expect(result.editorUrl).toBe(`https://be.found.as/demo#${base64UrlEncode(seed)}`);
  });

  it("routes default browser requests through the scalar CORS proxy", async () => {
    const originalFetch = globalThis.fetch;
    let proxiedUrl = "";
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      proxiedUrl = String(input);
      return new Response(null, { status: 200 });
    }) as typeof fetch;
    try {
      await publishHtmlPage({
        slug: "proxied",
        html: "<h1>hi</h1>",
        seed: new Uint8Array(32).fill(2),
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
    expect(proxiedUrl).toBe(`${FOUNDAS_PROXY_URL}${encodeURIComponent("https://be.found.as/api")}`);
  });

  it("surfaces API errors", async () => {
    await expect(
      publishHtmlPage({
        slug: "demo",
        html: "<h1>hi</h1>",
        seed: new Uint8Array(32).fill(1),
        fetch: (async () => new Response("  rate limited  ", { status: 429 })) as typeof fetch,
      })
    ).rejects.toThrow("found.as publish failed: HTTP 429 (rate limited)");
  });
});

describe("deriveKeyPair", () => {
  it("matches PBKDF2-SHA256(found.as/{slug}, 100k, 256 bits) and is deterministic", async () => {
    const { deriveKeyPair } = await import("./foundas");
    // pbkdf2Sync("s3cret", "found.as/you", 100_000, 32, "sha256") in base64url.
    const expectedSeed = "KcVuvIZWM0HPqH_rXQcXkVKuPSToWrDH_EDHXc5BTf4";
    const derived = await deriveKeyPair("you", "s3cret");
    expect(base64UrlEncode(derived.secretKey.subarray(0, 32))).toBe(expectedSeed);
    expect(derived.publicKey.length).toBe(32);
    expect(derived.secretKey.length).toBe(64);

    const again = await deriveKeyPair("you", "s3cret");
    expect(again.publicKey).toEqual(derived.publicKey);
    const other = await deriveKeyPair("you", "other");
    expect(other.publicKey).not.toEqual(derived.publicKey);

    // Empty password still derives deterministically from the address.
    const empty = await deriveKeyPair("you", "");
    expect(base64UrlEncode(empty.secretKey.subarray(0, 32))).toBe(
      "fVYaPVuY5a4-lhJ4CDdbfFWM88T01eF9AYxhNYuOaVE"
    );
  });

  it("publishes with a pre-derived key pair", async () => {
    const { deriveKeyPair } = await import("./foundas");
    const keyPair = await deriveKeyPair("you", "s3cret");
    let body: Uint8Array | undefined;
    const result = await publishHtmlPage({
      slug: "you",
      html: "<h1>password page</h1>",
      keyPair,
      fetch: (async (_url: RequestInfo | URL, init?: RequestInit) => {
        body = init?.body as Uint8Array;
        return new Response(null, { status: 200 });
      }) as typeof fetch,
    });
    const [, publicKey] = decode(body as Uint8Array) as [number, Uint8Array, Uint8Array];
    expect(publicKey).toEqual(keyPair.publicKey);
    expect(result.editorUrl).toBe(
      `https://be.found.as/you#${base64UrlEncode(keyPair.secretKey.subarray(0, 32))}`
    );
  });
});
