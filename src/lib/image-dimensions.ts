import fs from "fs";
import path from "path";

export interface ImageDimensions {
  intrinsicWidth: number;
  intrinsicHeight: number;
}

const cache = new Map<string, ImageDimensions | null>();

/**
 * Reads the real pixel size of a WebP image in /public at build time, so the
 * browser can reserve the right space before the image loads (no layout shift).
 * Only WebP files are handled; anything else returns undefined and DocImage
 * keeps its default size.
 */
export function getWebpDimensions(src: unknown): ImageDimensions | undefined {
  if (typeof src !== "string") return undefined;
  const clean = src.split(/[?#]/)[0].replace(/^\/docs\//, "/");
  if (!clean.startsWith("/") || !clean.toLowerCase().endsWith(".webp")) return undefined;

  if (cache.has(clean)) return cache.get(clean) ?? undefined;

  let result: ImageDimensions | null = null;
  try {
    const file = path.join(process.cwd(), "public", clean);
    const fd = fs.openSync(file, "r");
    const buf = Buffer.alloc(30);
    fs.readSync(fd, buf, 0, 30, 0);
    fs.closeSync(fd);
    result = parseWebpHeader(buf);
  } catch {
    result = null;
  }

  cache.set(clean, result);
  return result ?? undefined;
}

function parseWebpHeader(buf: Buffer): ImageDimensions | null {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") {
    return null;
  }
  const chunk = buf.toString("ascii", 12, 16);

  if (chunk === "VP8X") {
    return {
      intrinsicWidth: 1 + buf.readUIntLE(24, 3),
      intrinsicHeight: 1 + buf.readUIntLE(27, 3),
    };
  }
  if (chunk === "VP8L" && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    return {
      intrinsicWidth: 1 + (bits & 0x3fff),
      intrinsicHeight: 1 + ((bits >> 14) & 0x3fff),
    };
  }
  if (chunk === "VP8 ") {
    return {
      intrinsicWidth: buf.readUInt16LE(26) & 0x3fff,
      intrinsicHeight: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  return null;
}
