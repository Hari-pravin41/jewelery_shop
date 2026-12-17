/**
 * The film runs off a WebP frame sequence rather than a <video>: scrubbing a
 * <video> means async seeks that stutter and drop under fast scrolling, while a
 * pre-decoded bitmap makes picking a frame an array lookup.
 *
 * Memory: 360 decoded 1600×900 frames would be ~2 GB, so only a rolling window
 * around the playhead (plus every 6th frame as a permanent safety net) is kept
 * decoded. Compressed blobs for all frames are kept (~25 MB).
 *
 * Source: one 15 s, 24 fps film – wide → earrings → necklace → ring → bracelet
 * → waist belt → wide.
 */

export const FRAME_COUNT = 360;
export const FPS = 24;
export const DURATION = (FRAME_COUNT - 1) / FPS;

export type FrameSet = 'd' | 'm';

export const frameUrl = (set: FrameSet, i: number) =>
  `${import.meta.env.BASE_URL}frames/${set}/c${String(i + 1).padStart(3, '0')}.webp`;

const KEY = 6; // permanent keyframe stride
const AHEAD = 45;
const BEHIND = 10;
const KEEP_AHEAD = 70;
const KEEP_BEHIND = 40;
const FETCHERS = 8;
const DECODERS = 8;

export class FrameStore {
  private blobs: (Blob | undefined)[] = new Array(FRAME_COUNT);
  readonly bitmaps: (ImageBitmap | undefined)[] = new Array(FRAME_COUNT);
  private fetching = new Set<number>();
  private decoding = new Set<number>();
  private queue: number[] = [];
  private cancelled = false;
  private keysLoaded = 0;
  private keysTotal = 0;
  /** Bumped whenever a new bitmap becomes available so the Stage repaints. */
  version = 0;

  constructor(
    private set: FrameSet,
    private onKeyProgress: (done: number) => void,
  ) {}

  start() {
    const keys: number[] = [];
    for (let i = 0; i < FRAME_COUNT; i += KEY) keys.push(i);
    if (keys[keys.length - 1] !== FRAME_COUNT - 1) keys.push(FRAME_COUNT - 1);
    this.keysTotal = keys.length;
    const isKey = new Set(keys);
    const rest: number[] = [];
    for (let i = 0; i < FRAME_COUNT; i++) if (!isKey.has(i)) rest.push(i);
    this.queue = [...keys, ...rest];
    for (let k = 0; k < FETCHERS; k++) void this.worker();
  }

  stop() {
    this.cancelled = true;
    this.bitmaps.forEach((b) => b?.close());
  }

  private isKey = (i: number) => i % KEY === 0 || i === FRAME_COUNT - 1;

  private async worker() {
    while (!this.cancelled && this.queue.length) {
      const i = this.queue.shift()!;
      if (this.blobs[i] || this.fetching.has(i)) continue;
      this.fetching.add(i);
      try {
        const res = await fetch(frameUrl(this.set, i));
        if (!res.ok) throw new Error(String(res.status));
        this.blobs[i] = await res.blob();
        if (this.isKey(i)) {
          await this.decode(i);
          this.keysLoaded++;
          this.onKeyProgress(this.keysLoaded / this.keysTotal);
        }
      } catch {
        // A missing frame just means its neighbour is painted instead.
        if (this.isKey(i)) {
          this.keysLoaded++;
          this.onKeyProgress(this.keysLoaded / this.keysTotal);
        }
      } finally {
        this.fetching.delete(i);
      }
    }
  }

  private async decode(i: number) {
    const blob = this.blobs[i];
    if (!blob || this.bitmaps[i] || this.decoding.has(i)) return;
    this.decoding.add(i);
    try {
      const bmp = await createImageBitmap(blob, window.innerWidth < 768 ? {resizeWidth: 1200, resizeQuality: 'medium'} : {});
      if (this.cancelled) return bmp.close();
      this.bitmaps[i] = bmp;
      this.version++;
    } catch {
      /* ignore */
    } finally {
      this.decoding.delete(i);
    }
  }

  /** Keep a window around the playhead decoded; drop the rest (except keyframes). */
  focus(center: number) {
    const c = Math.round(center);
    const lo = Math.max(0, c - BEHIND);
    const hi = Math.min(FRAME_COUNT - 1, c + AHEAD);
    const urgent: number[] = [];
    const order: number[] = [];
    for (let d = 0; d <= AHEAD; d++) {
      if (c + d <= hi) order.push(c + d);
      if (d && c - d >= lo) order.push(c - d);
    }
    for (const i of order) {
      if (this.bitmaps[i]) continue;
      if (this.blobs[i]) {
        if (this.decoding.size < DECODERS) void this.decode(i);
      } else if (!this.fetching.has(i)) urgent.push(i);
    }
    if (urgent.length) this.queue = [...urgent, ...this.queue.filter((q) => !urgent.includes(q))];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const b = this.bitmaps[i];
      if (b && !this.isKey(i) && (i < c - KEEP_BEHIND || i > c + KEEP_AHEAD)) {
        b.close();
        this.bitmaps[i] = undefined;
      }
    }
    // The workers may have drained and exited; wake enough of them for urgent work.
    if (urgent.length && this.fetching.size < FETCHERS) for (let k = this.fetching.size; k < FETCHERS; k++) void this.worker();
  }

  exact(i: number) {
    return this.bitmaps[i];
  }

  nearest(i: number) {
    for (let d = 0; d < FRAME_COUNT; d++) {
      const a = this.bitmaps[i - d];
      if (a) return a;
      const b = this.bitmaps[i + d];
      if (b) return b;
    }
    return undefined;
  }
}
