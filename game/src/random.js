/* Reproducible mulberry32 streams; scenery, courses and effects never share a stream. */
export function createRandom(seed = 1) {
  let state = seed >>> 0;
  return function mulberry32() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}
export const between = (rng, min, max) => min + (max - min) * rng();
export const choose = (rng, values) => values[Math.floor(rng() * values.length)];
export function seedFromLocation(search = location.search) {
  const seed = Number(new URLSearchParams(search).get('seed') ?? 1987);
  return Number.isFinite(seed) ? seed >>> 0 : 1987;
}
export function noiseAt(index, seed = 1) {
  let n = Math.imul(index ^ seed, 1597334677);
  n = Math.imul(n ^ n >>> 16, 2246822507);
  return ((n ^ n >>> 13) >>> 0) / 4294967296;
}
