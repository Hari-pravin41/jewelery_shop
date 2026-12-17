import {createRemap, type Beat} from './timeRemap';
import {DURATION} from './frames';
import {clamp, easeOutCubic, range, smoothstep} from './math';

/**
 * The whole page is one camera move through the temple film. `u` is scroll
 * progress through the pinned stage (0–1); film time is in seconds.
 *
 * Film map (15 s):  0–1.5 wide → 2.2–3.0 earrings → 4.5–5.3 necklace
 *                   → 6.4–7.0 ring → 8.0–8.9 bracelet → 10–11.4 waist belt
 *                   → 12–15 pull back to the wide shot.
 *
 * Each piece has a HOLD (the film drifts slowly while its card is open) and a
 * TRAVEL (faster ramp to the next piece). Monotone-cubic remapping keeps every
 * ramp eased and the film from ever running backwards.
 */

const END = DURATION;

export const BEATS: Beat[] = [
  [0, 0],
  [0.04, 0], // hero holds while its type fades
  [0.12, 2.2], // push in + turn to the earring
  [0.205, 3.0], // hold — earrings
  [0.27, 4.5], // ease down the neck
  [0.36, 5.3], // hold — necklace
  [0.42, 6.4],
  [0.5, 7.0], // hold — ring
  [0.555, 8.0],
  [0.64, 8.9], // hold — bracelet
  [0.69, 10.0],
  [0.8, 11.4], // hold — waist belt
  [0.93, END], // pull back to the wide shot
  [1, END],
];

export const REMAP = createRemap(BEATS, DURATION);

export type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: 0.125, inB: 0.16, outA: 0.2, outB: 0.235, side: 'left'},
  {inA: 0.275, inB: 0.31, outA: 0.355, outB: 0.39, side: 'right'},
  {inA: 0.425, inB: 0.46, outA: 0.495, outB: 0.53, side: 'left'},
  {inA: 0.56, inB: 0.595, outA: 0.635, outB: 0.67, side: 'right'},
  {inA: 0.695, inB: 0.73, outA: 0.795, outB: 0.83, side: 'left'},
];

/** Scroll ranges that light each chapter on the rail. */
export const CHAPTERS: [number, number][] = [
  [0.1, 0.25],
  [0.25, 0.39],
  [0.39, 0.53],
  [0.53, 0.675],
  [0.675, 0.86],
];

/** 0 → 1 as the card slides in (eased out), 1 → 0 as it leaves (eased in). */
export function cardAmount(u: number, w: CardWindow): number {
  if (u <= w.inA || u >= w.outB) return 0;
  if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
  if (u <= w.outA) return 1;
  const t = range(u, w.outA, w.outB);
  return 1 - t * t * t;
}

/** How far through a card's hold we are (for the slow drift while it's open). */
export const holdAmount = (u: number, w: CardWindow) => clamp((u - w.inA) / (w.outB - w.inA));

export const HERO_OUT: [number, number] = [0.004, 0.05];
export const OUTRO_IN: [number, number] = [0.925, 0.97];

/**
 * Where the jewel sits in the 16:9 frame (0–1) at each film second. Used to
 * keep the piece in view when a card narrows the film, and to steer the crop
 * on portrait phones.
 */
export const FOCAL: [t: number, x: number, y: number][] = [
  [0, 0.5, 0.5],
  [1.4, 0.5, 0.46],
  [2.7, 0.52, 0.5],
  [4.9, 0.5, 0.5],
  [6.7, 0.42, 0.52],
  [8.3, 0.54, 0.55],
  [10.7, 0.5, 0.52],
  [13, 0.5, 0.5],
  [END, 0.5, 0.5],
];

export function focalAt(t: number): [number, number] {
  let i = 0;
  while (i < FOCAL.length - 2 && t > FOCAL[i + 1][0]) i++;
  const [t0, x0, y0] = FOCAL[i];
  const [t1, x1, y1] = FOCAL[i + 1];
  const k = smoothstep(clamp((t - t0) / (t1 - t0)));
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
}
