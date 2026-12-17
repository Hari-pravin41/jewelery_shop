import {useEffect, useRef, type Ref} from 'react';
import {formatPrice, hero, products} from '../content';
import {scrollToY} from '../lib/scroll';

/** Glide to a point in the film (0–1 of the pinned scroll). */
const toFilm = (u: number) => {
  const film = document.getElementById('film');
  if (film) scrollToY(film.offsetTop + u * (film.offsetHeight - window.innerHeight), false);
};
const toSet = () => {
  const set = document.getElementById('set');
  if (set) scrollToY(set.getBoundingClientRect().top + window.scrollY, false);
};

/**
 * The opening frame's type and actions. Every `[data-out]` node fades as the
 * camera moves. The type drifts with the cursor.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  const live = useRef<HTMLDivElement>(null);
  const piece = products[2];

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.querySelector<HTMLCanvasElement>('#film canvas');
    const film = (t: string) => {
      if (!canvas) return;
      canvas.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.7, 0.1, 1)';
      canvas.style.transform = t;
    };
    const move = (e: PointerEvent) => {
      const el = live.current;
      if (!el || e.pointerType !== 'mouse') return;
      el.style.setProperty('--px', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty('--py', (e.clientY / window.innerHeight - 0.5).toFixed(3));
      if (!still && window.scrollY < window.innerHeight * 0.4) {
        const x = (e.clientX / window.innerWidth - 0.5) * -22;
        const y = (e.clientY / window.innerHeight - 0.5) * -12;
        film(`translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(1.035)`);
      }
    };
    const settle = () => window.scrollY >= window.innerHeight * 0.4 && film('');
    window.addEventListener('pointermove', move);
    window.addEventListener('scroll', settle, {passive: true});
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', settle);
      film('');
    };
  }, []);

  const headline = hero.headline.map((line, li) => (
    <span key={li} data-out className="block">
      {line.map((part, pi) =>
        part.t
          .trim()
          .split(' ')
          .map((word, wi) => (
            <span key={`${pi}-${wi}`} className={`mr-[0.22em] inline-block whitespace-nowrap ${part.i ? 'italic' : 'uppercase'}`}>
              <span className="sr-only">{word}</span>
              {Array.from(word).map((letter, i) => (
                <span key={i} aria-hidden className="hero-letter pointer-events-auto">
                  {letter}
                </span>
              ))}
            </span>
          )),
      )}
    </span>
  ));

  const actions = (
    <div data-out className="mt-5 flex items-center gap-7">
      <button type="button" onClick={() => toFilm(0.18)} className="glint label pointer-events-auto rounded-full bg-[linear-gradient(110deg,#fbe7a8,#e8b04f_40%,#d9793f_72%,#b8466a)] px-7 py-4 text-ink transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgb(232_176_79/0.55)]">
        <span className="relative z-10">Enter the film</span>
      </button>
      <button type="button" onClick={toSet} className="label pointer-events-auto border-b border-bone/40 pb-1 text-bone transition-all duration-300 hover:border-gold hover:tracking-[0.22em] hover:text-gold">
        Skip to the set
      </button>
    </div>
  );

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-10">
      <div ref={live} className="absolute inset-0">
        <div data-out aria-hidden className="absolute inset-0 bg-[linear-gradient(20deg,rgb(18_10_7/0.6),transparent_45%),linear-gradient(95deg,rgb(30_8_24/0.72),rgb(30_8_24/0.4)_24%,transparent_44%)]" />

        <div className="absolute inset-x-0 top-0 px-10 pt-[clamp(120px,21vh,230px)] text-[#e8b04f] [filter:drop-shadow(0_3px_16px_rgb(18_10_7/0.55))] max-md:hidden">
          <h1 className="display text-[clamp(44px,4.6vw,92px)] motion-safe:[transform:translate3d(calc(var(--px,0)*-18px),calc(var(--py,0)*-12px),0)]">
            {headline}
          </h1>
        </div>

        <div className="absolute bottom-0 left-0 px-10 pb-8 text-bone max-md:px-5">
          <h1 className="display mb-3 text-[clamp(30px,8.4vw,46px)] text-gold-soft md:hidden">{headline}</h1>
          <p data-out className="max-w-[34ch] text-[15px] leading-[1.6] text-bone/85 max-md:hidden">{hero.line}</p>
          {actions}
        </div>

        <div data-out className="absolute right-10 bottom-8 max-md:hidden">
          <button type="button" onClick={() => toFilm(0.47)} className="group pointer-events-auto flex items-center gap-4 text-right text-bone transition duration-500 hover:-translate-y-2">
            <span>
              <span className="label block text-bone/60">N°{piece.index}</span>
              <span className="mt-1 block text-[15px]">{piece.name.join(' ')}</span>
              <span className="display mt-1 block text-[26px]">{formatPrice(piece.price)}</span>
            </span>
            <span className="block size-32 overflow-hidden rounded-[22px] ring-1 ring-gold/0 transition duration-500 group-hover:ring-4 group-hover:ring-gold/70">
              <img src={piece.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
