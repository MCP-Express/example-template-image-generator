import { initWasm, Resvg } from "@resvg/resvg-wasm";
import UPNG from "upng-js";
import { RESVG_WASM } from "../assets/resvg-wasm.js";

let ready: Promise<void> | undefined;

/** Re-encodes losslessly with a colour palette where possible: far smaller for flat designs. */
function compress(png: Uint8Array): Buffer {
  const image = UPNG.decode(new Uint8Array(png).buffer);
  // The last argument is the number of colours to reduce to: 0 keeps every pixel exact.
  const packed = Buffer.from(UPNG.encode(UPNG.toRGBA8(image), image.width, image.height, 0));
  return packed.length < png.length ? packed : Buffer.from(png);
}

export async function svgToPng(svg: string): Promise<Buffer> {
  await (ready ??= initWasm(Buffer.from(RESVG_WASM, "base64")));
  const renderer = new Resvg(svg);
  const image = renderer.render();
  try {
    return compress(image.asPng());
  } finally {
    image.free();
    renderer.free();
  }
}
