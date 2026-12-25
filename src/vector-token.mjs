// Lossless 9-character Base-36 codec for 3-letter prefix + 5 integer scores in [40..99]

export const DEFAULT_AXES = ["vocal", "dance", "rap", "presence", "concept"];
const BASE = 60;
const OFFSET = 40;
const MAX_PACKED = BASE ** 5; // 777,600,000 < 36^6 (2,176,782,336)

export function encodeVectorToken(prefix, vec, axes = DEFAULT_AXES) {
  const cleanPrefix = String(prefix || "").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(cleanPrefix)) {
    throw new RangeError("prefix must be exactly 3 ASCII letters");
  }
  let packed = 0;
  for (const ax of axes) {
    const n = Math.max(0, Math.min(BASE - 1, Math.round((vec[ax] ?? 75) - OFFSET)));
    packed = packed * BASE + n;
  }
  return `${cleanPrefix}-${packed.toString(36).toUpperCase().padStart(6, "0")}`;
}

export function decodeVectorToken(token, axes = DEFAULT_AXES) {
  const clean = String(token || "").trim().toUpperCase();
  const m = clean.match(/^([A-Z]{3})-([0-9A-Z]{6})$/);
  if (!m) return null;
  let packed = parseInt(m[2], 36);
  if (Number.isNaN(packed) || packed < 0 || packed >= MAX_PACKED) return null;
  const vals = new Array(axes.length);
  for (let i = axes.length - 1; i >= 0; i--) {
    vals[i] = (packed % BASE) + OFFSET;
    packed = Math.floor(packed / BASE);
  }
  const vec = {};
  axes.forEach((ax, i) => {
    vec[ax] = vals[i];
  });
  return { prefix: m[1], vec, token: clean };
}
