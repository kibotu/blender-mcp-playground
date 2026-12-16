const coarse = matchMedia('(pointer: coarse)').matches;

// Getters so the frame loop can re-read them after the watchdog drops the tier.
// shortcut: texture sizes only matter at load, so a mid-session downgrade cannot shrink them.
export const QUALITY = {
  touch: coarse || (navigator.maxTouchPoints || 0) > 0,
  low: coarse || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4,
  get texScale() {
    return this.low ? 0.5 : 1;
  },
  get pixelCap() {
    return this.low ? 1.2 : 1.75;
  },
  get composer() {
    return !this.low;
  },
  get shadowMap() {
    return this.low ? 512 : 1024;
  },
  get dust() {
    return this.low ? 110 : 240;
  },
  get boardHz() {
    return this.low ? 6 : 9;
  },
};
