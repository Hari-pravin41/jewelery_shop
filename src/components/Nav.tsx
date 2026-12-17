import {useEffect, useState} from 'react';
import {brand} from '../content';
import {onFrame} from '../lib/scroll';
import {ChapterRail} from './ChapterRail';
import {bagCount, bagStore, useBag, useFlash} from '../lib/bag';

/**
 * Transparent: the film runs full-bleed behind it. Light text with a soft halo
 * over the film, ink text over the ivory shop sheet.
 */
export function Nav({film}: {film: boolean}) {
  const bag = useBag();
  const flash = useFlash();
  const count = bagCount(bag);
  const [bump, setBump] = useState(0);

  // Clear over the film; a frosted bar (ivory or dark) once page text scrolls under it.
  useEffect(() => {
    let was = false;
    let wasDark = false;
    return onFrame(() => {
      const zones = document.querySelectorAll<HTMLElement>('[data-light-zone]');
      let over = false;
      zones.forEach((z) => {
        const r = z.getBoundingClientRect();
        if (r.top < 36 && r.bottom > 36) over = true;
      });
      if (over !== was) {
        was = over;
        document.querySelector('[data-header]')?.toggleAttribute('data-on-light', over);
      }
      const footer = document.querySelector('footer');
      const dark = !!footer && footer.getBoundingClientRect().top < 36;
      if (dark !== wasDark) {
        wasDark = dark;
        document.querySelector('[data-header]')?.toggleAttribute('data-on-dark', dark);
      }
    });
  }, []);

  useEffect(() => {
    if (flash) setBump(flash.at);
  }, [flash]);

  return (
    <header data-header className="site-header fixed inset-x-0 top-0 z-40 text-bone">
      <div className="mx-auto flex h-16 max-w-[1760px] items-center justify-between px-5 md:h-[72px] md:px-10">
        <a href="#top" className="flex items-baseline gap-3" aria-label={`${brand.name} home`}>
          <span className="display text-[22px] tracking-[0.18em] md:text-[24px]">{brand.name}</span>
        </a>

        <nav className="flex items-center gap-8 max-md:hidden" aria-label="Primary">
          {[['Home', '#top'], ['Collection', '#film'], ['Shop', '#shop'], ['Book a viewing', '#book']].map(([n, to]) => (
            <a key={n} href={to} className="text-[12.5px] tracking-[0.02em] hover:text-gold">{n}</a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <span className="h-4 w-px bg-bone/25 max-md:hidden" />
          <button type="button" aria-label="Account" className="text-bone/80 hover:text-gold max-md:hidden">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <circle cx="8" cy="5.2" r="2.7" />
              <path d="M2.8 14c.6-2.8 2.7-4.3 5.2-4.3s4.6 1.5 5.2 4.3" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => bagStore.setOpen(true)}
            className="label flex items-center gap-2 text-bone/85 hover:text-gold"
            aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M3 5.5h10l-.8 8.5H3.8L3 5.5Z" />
              <path d="M5.6 5.5V4.4a2.4 2.4 0 0 1 4.8 0v1.1" />
            </svg>
            <span>Bag</span>
            <span key={bump} className={`inline-block tabular-nums ${bump ? 'bump' : ''}`}>
              ({count})
            </span>
          </button>
        </div>
      </div>
      {film && <ChapterRail />}
    </header>
  );
}
