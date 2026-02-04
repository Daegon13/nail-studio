"use client";

/**
 * Tiny URL-safe encoder/decoder for sharing designs without a backend.
 * We intentionally keep payloads small: avoid large image data URLs.
 */
export function encodeSharePayload(obj: unknown): string {
  const json = JSON.stringify(obj);
  const b64 = toBase64(json);
  return toBase64Url(b64);
}

export function decodeSharePayload<T = any>(token: string): T | null {
  try {
    const b64 = fromBase64Url(token);
    const json = fromBase64(b64);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

function toBase64(str: string): string {
  // UTF-8 safe
  return btoa(unescape(encodeURIComponent(str)));
}
function fromBase64(b64: string): string {
  return decodeURIComponent(escape(atob(b64)));
}

function toBase64Url(b64: string) {
  return b64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function fromBase64Url(b64url: string) {
  const pad = b64url.length % 4;
  const b64 = b64url.replaceAll("-", "+").replaceAll("_", "/") + (pad ? "=".repeat(4 - pad) : "");
  return b64;
}
