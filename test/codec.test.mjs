import test from "node:test";
import assert from "node:assert/strict";
import { buildPhysChunk, injectPngDpi, encodeVectorToken, decodeVectorToken } from "../src/index.mjs";

test("buildPhysChunk creates valid 21-byte 300 DPI pHYs chunk with IEEE CRC-32", () => {
  const chunk = buildPhysChunk(300);
  assert.equal(chunk.length, 21);
  const dv = new DataView(chunk.buffer);
  assert.equal(dv.getUint32(0, false), 9);
  assert.equal(String.fromCharCode(...chunk.subarray(4, 8)), "pHYs");
  assert.equal(dv.getUint32(8, false), 11811);
  assert.equal(dv.getUint32(12, false), 11811);
  assert.equal(chunk[16], 1);
  assert.equal(dv.getUint32(17, false), 0x78a53f76);
});

test("injectPngDpi splices pHYs right after PNG signature + IHDR (byte 33)", () => {
  const stub = new Uint8Array(45);
  stub.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  stub.set([0, 0, 0, 13, 73, 72, 68, 82], 8);
  const out = injectPngDpi(stub, 300);
  assert.equal(out.length, 66);
  assert.equal(String.fromCharCode(...out.subarray(37, 41)), "pHYs");
});

test("encodeVectorToken and decodeVectorToken round-trip 5 integer axes losslessly", () => {
  const vec = { vocal: 88, dance: 74, rap: 62, presence: 83, concept: 91 };
  const token = encodeVectorToken("ACE", vec);
  assert.equal(token, "ACE-AESHT3");
  const decoded = decodeVectorToken(token);
  assert.deepEqual(decoded, { prefix: "ACE", vec, token: "ACE-AESHT3" });
});

test("decodeVectorToken rejects out-of-range base-36 payloads", () => {
  assert.equal(decodeVectorToken("ACE-ZZZZZZ"), null);
  assert.equal(decodeVectorToken("bad"), null);
});
