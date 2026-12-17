import {useEffect, useRef} from 'react';
import {FPS, FRAME_COUNT, FrameStore, type FrameSet} from '../lib/frames';
import {BLEND} from '../lib/blendMask';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {CARDS, CHAPTERS, HERO_OUT, OUTRO_IN, REMAP, cardAmount, focalAt, holdAmount} from '../lib/timeline';
import {products} from '../content';
import {HeroCopy} from './HeroCopy';
import {ProductCard} from './ProductCard';
import {Outro} from './Outro';

type Props = {onProgress: (loaded: number) => void};

/** Playhead smoothing rate (1/s). Higher = tighter to the scroll, lower = floatier. */
const FOLLOW = 14;

export function Stage({onProgress}: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false})!;
    const debug = location.search.includes('debug');

    const mobile = () => window.innerWidth < 768;
    const set: FrameSet = 'd';
    const store = new FrameStore(set, onProgress);
    store.start();

    // ---- canvas sizing -------------------------------------------------
    let W = 0;
    let H = 0;
    let dirty = true;
    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      // Cap the backing store: the source frames are 1600 px wide, more pixels only cost fill rate.
      const dpr = Math.min(1.5, window.devicePixelRatio || 1, Math.max(1, 1600 / Math.max(1, W)));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /** Cover-fit a frame into a rect, cropping around the jewel rather than the centre. */
    const draw = (img: ImageBitmap, rx: number, ry: number, rw: number, rh: number, fx: number, fy: number, zoom: number) => {
      const iw = img.width;
      const ih = img.height;
      const s = Math.max(rw / iw, rh / ih) * zoom;
      const vw = rw / s;
      const vh = rh / s;
      const sx = clamp(fx * iw - vw / 2, 0, iw - vw);
      const sy = clamp(fy * ih - vh / 2, 0, ih - vh);
      ctx.drawImage(img, sx, sy, vw, vh, rx, ry, rw, rh);
    };

    // ---- per-frame state ------------------------------------------------
    let playhead = 0;
    let first = true;
    let last = performance.now();
    let lastKey = '';
    let rest = 1; // 0 while the film is moving, 1 once it has settled on a whole frame
    const cardE = [0, 0, 0, 0, 0];
    const heroEls = () => Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-out]') ?? []);
    let heroNodes = heroEls();
    let heroK = -1;
    let outroK = -1;
    let railState = '';
    let under = '';

    const styleCard = (el: HTMLElement, e: number, side: 'left' | 'right', isMobile: boolean) => {
      const off = (1 - e) * 100;
      el.style.transform = isMobile
        ? `translate3d(0, ${off}%, 0)`
        : `translate3d(${side === 'left' ? -off : off}%, 0, 0)`;
      el.style.visibility = e < 0.002 ? 'hidden' : 'visible';
      el.style.pointerEvents = e > 0.6 ? 'auto' : 'none';
      const nodes = el.querySelectorAll<HTMLElement>('[data-k]');
      nodes.forEach((n, i) => {
        const step = 0.25 / Math.max(1, nodes.length - 1);
        const t = clamp((e - 0.3 - i * step) / 0.45);
        n.style.opacity = String(t);
        n.style.transform = `translate3d(0, ${(1 - t) * 22}px, 0)`;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
      last = now;
      const {p: u, rect} = pinProgress(section);
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      const isMobile = mobile();

      // The playhead eases toward the remapped target (critically damped, frame-rate independent).
      const target = REMAP.at(u);
      if (first) {
        playhead = target;
        first = false;
      } else {
        const diff = target - playhead;
        playhead = Math.abs(diff) < 2e-4 ? target : playhead + diff * (1 - Math.exp(-dt * FOLLOW));
      }

      // Cards
      let active = -1;
      let activeE = 0;
      CARDS.forEach((w, i) => {
        const e = cardAmount(u, w);
        const el = cardRefs.current[i];
        if (e !== cardE[i]) {
          cardE[i] = e;
          if (el) styleCard(el, e, w.side, isMobile);
          dirty = true;
        }
        if (e > activeE) {
          activeE = e;
          active = i;
        }
      });

      // Hero copy fades in a stagger (desktop); the mobile panel lifts away.
      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      if (hk !== heroK) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = heroEls();
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          n.style.opacity = String(1 - k);
          n.style.transform = `translate3d(0, ${(-k * 22).toFixed(1)}px, 0)`;
        });
        if (heroRef.current) heroRef.current.style.visibility = hk >= 1 ? 'hidden' : 'visible';
        dirty = true;
      }

      // Outro lines rise out of their masks (desktop); the mobile panel slides up.
      const ok = range(u, OUTRO_IN[0], OUTRO_IN[1]);
      if (ok !== outroK && outroRef.current) {
        outroK = ok;
        outroRef.current.style.visibility = ok <= 0 ? 'hidden' : 'visible';
        outroRef.current.querySelectorAll<HTMLElement>('[data-line]').forEach((n, i) => {
          const t = clamp((ok - i * 0.18) / 0.7);
          const e = 1 - Math.pow(1 - t, 3);
          n.style.transform = `translate3d(0, ${(1 - e) * 110}%, 0)`;
        });
        outroRef.current.querySelectorAll<HTMLElement>('[data-fade]').forEach((n) => {
          const t = clamp((ok - 0.4) / 0.6);
          n.style.opacity = String(t);
        });
        dirty = true;
      }

      // Tell the header which of its ends sits on an open card, so it turns ink there.
      const side = !isMobile && activeE > 0.6 ? CARDS[active].side : '';
      if (side !== under) {
        under = side;
        document.querySelector('[data-header]')?.setAttribute('data-card', side);
      }

      // Chapter rail
      let chapter = -1;
      CHAPTERS.forEach(([a, b], i) => {
        if (u >= a && u < b) chapter = i;
      });
      const fill = range(u, CHAPTERS[0][0], CHAPTERS[CHAPTERS.length - 1][1]);
      const rs = `${chapter}|${fill.toFixed(3)}`;
      const rail = document.querySelector<HTMLElement>('[data-rail]');
      if (rs !== railState && rail) {
        railState = rs;
        rail.style.opacity = chapter < 0 ? '0' : '1';
        document.documentElement.toggleAttribute('data-chapter', chapter >= 0);
        rail.style.setProperty('--fill', fill.toFixed(4));
        rail.querySelectorAll<HTMLElement>('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      if (!onScreen || !W) return;

      if (debug) canvas.dataset.t = playhead.toFixed(5);
      const f = clamp(playhead * FPS, 0, FRAME_COUNT - 1);
      store.focus(f);

      // The film's rectangle: full-bleed, narrowed only beside an open card.
      let rx = 0;
      let ry = 0;
      let rw = W;
      let rh = H;
      if (active >= 0) {
        const card = cardRefs.current[active];
        if (isMobile) {
          rh -= (card?.offsetHeight ?? H * 0.6) * activeE;
        } else {
          const cw = (card?.offsetWidth ?? W * 0.36) * activeE;
          rw = W - cw;
          if (CARDS[active].side === 'left') rx = cw;
        }
      }
      rh = Math.max(40, rh);

      const [fx, fy] = focalAt(playhead);
      // A slow breathing push-in through each hold; none while travelling.
      const hold = active >= 0 ? holdAmount(u, CARDS[active]) : 0;
      const zoom = 1 + 0.03 * hold * activeE;

      // Between two frames, cross-fade them where the motion is tiny (the slow holds, where
      // stepping shows most). Fast shots stay on whole frames, and at rest we settle on one.
      const moving = Math.abs(target - playhead) * FPS > 0.05;
      rest = moving ? 0 : Math.min(1, rest + dt * 6);
      const whole = Math.round(f);
      let pos = f + (whole - f) * rest;
      if (BLEND[Math.floor(pos)] !== '1') pos = Math.round(pos);
      const i0 = Math.floor(pos);
      const b = pos > i0 ? store.exact(i0 + 1) : undefined;
      const a = store.exact(i0) ?? store.nearest(i0);
      const mix = b && store.exact(i0) ? Math.round((pos - i0) * 32) / 32 : 0;
      const key = `${i0}|${mix}|${store.version}|${rx.toFixed(1)}|${ry.toFixed(1)}|${rw.toFixed(1)}|${rh.toFixed(1)}|${zoom.toFixed(4)}|${fx.toFixed(4)}|${fy.toFixed(4)}`;
      if (!dirty && key === lastKey) return;
      lastKey = key;
      if (!a) return;
      dirty = false;

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#120a07';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      draw(a, rx, ry, rw, rh, fx, fy, zoom);
      if (b && mix > 0) {
        ctx.globalAlpha = mix;
        draw(b, rx, ry, rw, rh, fx, fy, zoom);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    };

    const off = onFrame(tick);
    const onResize = () => {
      cardE.fill(-1);
      heroK = -1;
      outroK = -1;
      dirty = true;
    };
    window.addEventListener('resize', onResize);
    return () => {
      off();
      document.querySelector('[data-header]')?.removeAttribute('data-card');
      store.stop();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [onProgress]);

  return (
    <section ref={root} id="film" aria-label="The Temple Collection — film" className="relative h-[1900svh] max-md:h-[1700svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        <div aria-hidden className="film-glow pointer-events-none absolute inset-0" />
        <HeroCopy ref={heroRef} />
        <Outro ref={outroRef} />
        {products.map((p, i) => (
          <ProductCard
            key={p.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            product={p}
            side={CARDS[i].side}
          />
        ))}
      </div>
    </section>
  );
}
