/**
 * Minimal GIF89a encoder (fixed 3-3-2 colour palette + LZW) so the
 * Zalgo page can export a real animated glitch GIF in the browser —
 * no competitor in the 15 Dec 2026 audit offered animated GIF at all.
 * Frames are RGBA pixel buffers (e.g. from canvas getImageData).
 */

export interface GifFrame {
  /** RGBA pixels, width*height*4 bytes. */
  rgba: Uint8ClampedArray;
  /** Frame delay in centiseconds. */
  delayCs?: number;
}

function paletteByte(index: number): [number, number, number] {
  const r = ((index >> 5) & 0x07) * 36;
  const g = ((index >> 2) & 0x07) * 36;
  const b = (index & 0x03) * 85;
  return [Math.min(255, r), Math.min(255, g), Math.min(255, b)];
}

function quantize(rgba: Uint8ClampedArray, pixelCount: number): Uint8Array {
  const indices = new Uint8Array(pixelCount);
  for (let i = 0; i < pixelCount; i += 1) {
    const r = rgba[i * 4] ?? 0;
    const g = rgba[i * 4 + 1] ?? 0;
    const b = rgba[i * 4 + 2] ?? 0;
    indices[i] =
      (Math.round(r / 36) << 5) | (Math.round(g / 36) << 2) | Math.round(b / 85);
  }
  return indices;
}

/** GIF LZW compression of palette indices (min code size 8). */
function lzwEncode(indices: Uint8Array): Uint8Array {
  const minCodeSize = 8;
  const clearCode = 1 << minCodeSize; // 256
  const endCode = clearCode + 1; // 257
  let nextCode = endCode + 1;
  let codeSize = minCodeSize + 1;
  let dictionary = new Map<string, number>();

  const bytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;
  const emit = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  emit(clearCode);
  let prefix = String(indices[0] ?? 0);
  for (let i = 1; i < indices.length; i += 1) {
    const next = indices[i] ?? 0;
    const combined = `${prefix},${next}`;
    if (dictionary.has(combined)) {
      prefix = combined;
      continue;
    }
    emit(
      prefix.includes(",")
        ? (dictionary.get(prefix) ?? 0)
        : Number(prefix),
    );
    if (nextCode < 4096) {
      dictionary.set(combined, nextCode);
      nextCode += 1;
      if (nextCode > (1 << codeSize) && codeSize < 12) codeSize += 1;
    } else {
      emit(clearCode);
      dictionary = new Map();
      nextCode = endCode + 1;
      codeSize = minCodeSize + 1;
    }
    prefix = String(next);
  }
  emit(prefix.includes(",") ? (dictionary.get(prefix) ?? 0) : Number(prefix));
  emit(endCode);
  if (bitCount > 0) bytes.push(bitBuffer & 0xff);
  return new Uint8Array(bytes);
}

export function encodeGif(
  width: number,
  height: number,
  frames: readonly GifFrame[],
): Uint8Array {
  if (width <= 0 || height <= 0 || frames.length === 0) {
    throw new Error("GIF needs positive dimensions and at least one frame");
  }
  const out: number[] = [];
  const push = (...values: number[]) => out.push(...values);
  const pushText = (text: string) => {
    for (const char of text) out.push(char.charCodeAt(0));
  };
  const push16 = (value: number) => push(value & 0xff, (value >> 8) & 0xff);

  pushText("GIF89a");
  push16(width);
  push16(height);
  push(0xf7, 0, 0); // 256-colour global palette, bg 0, aspect 0
  for (let i = 0; i < 256; i += 1) push(...paletteByte(i));

  // NETSCAPE2.0 looping extension (loop forever)
  push(0x21, 0xff, 11);
  pushText("NETSCAPE2.0");
  push(3, 1, 0, 0, 0);

  for (const frame of frames) {
    const delay = frame.delayCs ?? 12;
    // Graphic control extension
    push(0x21, 0xf9, 4, 0, delay & 0xff, (delay >> 8) & 0xff, 0, 0);
    // Image descriptor
    push(0x2c);
    push16(0);
    push16(0);
    push16(width);
    push16(height);
    push(0);
    push(8); // LZW minimum code size
    const compressed = lzwEncode(quantize(frame.rgba, width * height));
    for (let i = 0; i < compressed.length; i += 255) {
      const block = compressed.subarray(i, i + 255);
      push(block.length, ...block);
    }
    push(0); // block terminator
  }

  push(0x3b); // trailer
  return new Uint8Array(out);
}
