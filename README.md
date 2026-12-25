# png-phys-300dpi-and-base36-codec

Two zero-dependency JavaScript (ESM) utilities extracted from [IdolTypes](https://idoltypes.com/), a static browser quiz and 55 x 85 mm collector photocard studio:

1. **`injectPngDpi(pngBytes, dpi = 300)`** (`src/png-phys.mjs`): Splices a 21-byte PNG `pHYs` chunk (`11811 px/meter` at 300 DPI, unit `1` = meter, IEEE CRC-32 `0x78a53f76`) at byte offset 33 right after `IHDR` so `canvas.toBlob("image/png")` exports open at true physical print dimensions (650 x 1004 px = 55.03 x 85.01 mm) instead of defaulting to 96 or 72 DPI.
2. **`encodeVectorToken` / `decodeVectorToken`** (`src/vector-token.mjs`): Packs a 3-letter prefix and five integer scores in 40 through 99 into a lossless 9-character Base-36 share code (for example `ACE-AESHT3`) used for zero-backend friend comparisons on [IdolTypes Duo Compatibility](https://idoltypes.com/duo/).

## Run tests

```bash
npm test
```

## Notes and limits

- `injectPngDpi` assumes the input PNG buffer does not already contain a `pHYs` chunk (standard for Chrome and Safari `canvas.toBlob`). For arbitrary user-uploaded PNGs, parse existing chunks and replace any existing `pHYs` before inserting.
- `encodeVectorToken` uses a fixed 5-axis order and 40-point offset without a checksum digit; changing axis order breaks compatibility with older codes.
- Technical write-up: [Writing a 21-Byte PNG pHYs Chunk and a 9-Char Base-36 Score Codec in Plain Browser JS](https://dev.to/jieying_dev/writing-a-21-byte-png-phys-chunk-and-a-9-char-base-36-score-codec-in-plain-browser-js-m9b).

## License

MIT
