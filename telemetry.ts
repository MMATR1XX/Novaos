import type { KernelSettings } from "./types";

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export interface KernelPrediction {
  fps: number;
  frameMs: number;
  low: number;
  latency: number;
  lowRatio: number;
  score: number;
  gpu: number;
}

/**
 * The NovaGX performance model. Every control in the studio feeds this function,
 * so tuning a setting visibly changes the simulated frame budget.
 */
export function predict(k: KernelSettings): KernelPrediction {
  let fps = 152;

  if (!k.drivers.radv) fps *= 0.52;
  if (!k.drivers.vkd3d) fps *= 0.78;
  if (k.drivers.zink) fps *= 0.9;
  if (k.drivers.nine) fps *= 0.95;

  if (k.shaderCache) fps *= 1.05;
  else fps *= 0.87;
  if (k.gameMode) fps *= 1.07;
  if (k.hdr) fps *= 0.955;
  if (k.vrr) fps *= 1.012;

  fps *= 1 - (k.quantum - 6) * 0.011;

  if (k.preemption === "off") fps *= 1.035;
  else if (k.preemption === "thread") fps *= 1.012;
  if (k.framePacing) fps *= 0.996;

  let lowRatio =
    0.7 +
    (k.framePacing ? 0.1 : -0.07) +
    k.priorityBoost * 0.028 +
    (k.gameMode ? 0.04 : -0.02) -
    (k.quantum - 6) * 0.007 +
    (k.shaderCache ? 0.03 : -0.11) +
    (k.preemption === "off" ? -0.19 : k.preemption === "thread" ? -0.06 : 0) +
    (k.hdr ? -0.02 : 0);

  lowRatio = clamp(lowRatio, 0.32, 0.94);
  fps = clamp(fps, 18, 420);

  const low = fps * lowRatio;
  const latency =
    2.3 +
    k.quantum * 0.31 +
    (k.preemption === "off" ? 2.9 : k.preemption === "thread" ? 0.8 : 0) -
    (k.gameMode ? 0.9 : 0) +
    (k.framePacing ? -0.3 : 0.4) +
    (k.hdr ? 0.4 : 0);
  const gpu = clamp(58 + (fps / 420) * 32 + (k.hdr ? 6 : 0), 20, 99);

  return {
    fps,
    frameMs: 1000 / fps,
    low,
    latency,
    lowRatio,
    gpu,
    score: Math.round(fps * 52 + low * 14 - latency * 38 + (k.drivers.radv ? 600 : 0)),
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [76, 194, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function shade(hex: string, amount: number) {
  const [r, g, b] = hexToRgb(hex);
  const mix = (v: number) => Math.round(v * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}
