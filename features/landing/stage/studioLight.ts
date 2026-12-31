import type * as Three from "three";

// Reflections of a photo studio for the metal leaves, worked out ahead of time from three's
// RoomEnvironment and PMREMGenerator. Doing that on every visit froze the page for a third of a
// second. The file fits the pinned version of three; bake it again if three is upgraded.
const URL = "/images/studio-light.bin.gz";
const SIZE = 256;
/** Levels 1 to 5, each blurrier than the last. Level 0 is only for mirrors, which we have none of. */
const BAKED_LEVELS = [128, 64, 32, 16, 8];

export async function fetchStudioLight() {
  const response = await fetch(URL);
  if (!response.ok || !response.body) throw new Error(`Studio light: HTTP ${response.status}`);
  const bytes = new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  // Stored as differences, low bytes first and then high bytes, because that packs small.
  const values = new Uint16Array(bytes.length / 2);
  let value = 0;
  for (let i = 0; i < values.length; i++) {
    value = (value + bytes[i] + (bytes[values.length + i] << 8)) & 0xffff;
    values[i] = value;
  }
  return values;
}

export function createStudioLight(THREE: typeof Three, values: Uint16Array) {
  const face = (size: number, start = -1) => {
    const data = new Uint16Array(size * size * 4);
    const count = size * size;
    if (start >= 0) {
      for (let i = 0; i < count; i++) {
        data[i * 4] = values[start + i];
        data[i * 4 + 1] = values[start + count + i];
        data[i * 4 + 2] = values[start + count * 2 + i];
        data[i * 4 + 3] = 0x3c00; // 1 as a half float
      }
    }
    return new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  };
  const cube = (size: number, start?: number) =>
    Array.from({ length: 6 }, (_, i) => face(size, start === undefined ? -1 : start + i * size * size * 3));

  let start = 0;
  const levels = BAKED_LEVELS.map((size) => {
    const image = cube(size, start);
    start += size * size * 18;
    return { width: SIZE, height: SIZE, image };
  });
  // three counts one level more than it samples, so the last one is only a filler.
  levels.push({ width: SIZE, height: SIZE, image: cube(4) });

  const texture = new THREE.CubeTexture(cube(SIZE) as never);
  texture.format = THREE.RGBAFormat;
  texture.type = THREE.HalfFloatType;
  texture.mipmaps = levels as never;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  // Tells three that the levels are already blurred by roughness.
  return Object.assign(texture, { isPMREMTexture: true });
}
