// Zero-dependency PNG pHYs chunk injector (default: 11811 px/meter = 300.00 DPI)

export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildPhysChunk(dpi = 300) {
  const ppm = Math.round(dpi / 0.0254); // 300 DPI -> 11811 pixels per meter
  const phys = new Uint8Array(21);
  const dv = new DataView(phys.buffer);
  dv.setUint32(0, 9, false);
  phys[4] = 0x70; // p
  phys[5] = 0x48; // H
  phys[6] = 0x59; // Y
  phys[7] = 0x73; // s
  dv.setUint32(8, ppm, false);
  dv.setUint32(12, ppm, false);
  phys[16] = 1; // unit specifier: meter
  dv.setUint32(17, crc32(phys.subarray(4, 17)), false);
  return phys;
}

/**
 * Splices a 21-byte PNG pHYs chunk immediately after the 8-byte PNG signature
 * and 25-byte IHDR chunk (byte offset 33). Intended for freshly encoded
 * browser canvas.toBlob("image/png") buffers that omit physical density.
 */
export function injectPngDpi(pngBytes, dpi = 300) {
  const bytes = pngBytes instanceof Uint8Array ? pngBytes : new Uint8Array(pngBytes);
  if (bytes.length < 33 || bytes[0] !== 137 || bytes[1] !== 80 || bytes[2] !== 78 || bytes[3] !== 71) {
    return bytes;
  }
  const phys = buildPhysChunk(dpi);
  const out = new Uint8Array(bytes.length + 21);
  out.set(bytes.subarray(0, 33), 0);
  out.set(phys, 33);
  out.set(bytes.subarray(33), 54);
  return out;
}
