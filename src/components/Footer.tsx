import type {CSSProperties} from 'react';
import {brand, footer} from '../content';
import {useFitText} from '../hooks/useFitText';
import {useReveals} from '../hooks/useReveals';
import {Divider} from './Ornaments';

export function Footer() {
  const ref = useReveals<HTMLElement>();
  const word = useFitText<HTMLSpanElement>();

  return (
    <footer ref={ref} className="relative overflow-hidden bg-[linear-gradient(170deg,#2a1020_0%,#1c110c_45%,#120a07_100%)] px-5 pt-[clamp(64px,10vh,120px)] pb-8 text-bone md:px-10">
      <div className="mx-auto max-w-[1760px]">
        <Divider className="mb-[clamp(40px,7vh,80px)] text-gold" />
        <div className="grid gap-10 md:grid-cols-12">
          <div data-reveal className="md:col-span-5">
            <p className="display text-[clamp(34px,3.6vw,56px)]">
              Book a private <em className="text-gold">darshan</em>
            </p>
            <form className="mt-6 flex max-w-[440px] items-center border-b border-bone/25 pb-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                required
                placeholder="Your email"
                aria-label="Email"
                className="flex-1 bg-transparent py-2 text-[14px] text-bone placeholder:text-bone/35 focus:outline-none"
              />
              <button type="submit" className="glint label rounded-full bg-gold px-5 py-3 text-ink">
                Request →
              </button>
            </form>
          </div>
          {footer.columns.map(([title, links], i) => (
            <div key={title} data-reveal style={{'--d': `${(i + 1) * 90}ms`} as CSSProperties} className="md:col-span-2 md:col-start-auto">
              <p className="label text-gold">{title}</p>
              <ul className="mt-4 space-y-2.5">
                {links.map((l) => (
                  <li key={l}>
                    <a href="#set" className="text-[13.5px] text-bone/75 transition-colors hover:text-gold">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div data-reveal className="mx-auto mt-[clamp(56px,9vh,104px)] max-w-[760px] pt-6 text-center" aria-hidden>
          {/* Lower optical size + heavier weight keeps the fine strokes visible. */}
          <span
            ref={word}
            className="display inline-block bg-[linear-gradient(180deg,#fff1c4_0%,#f3d891_38%,#e0ad45_70%,#b8801f_100%)] bg-clip-text leading-none whitespace-nowrap text-transparent"
            style={{fontVariationSettings: "'opsz' 14", fontWeight: 600, letterSpacing: '0.06em'}}
          >
            JEWEL <em className="bg-[linear-gradient(180deg,#8ff0c8_0%,#2fbf8f_45%,#0f7152_100%)] bg-clip-text pr-[0.06em] text-transparent">ONE</em>
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-gold/20 pt-6 text-[11.5px] text-bone/55 md:flex-row md:justify-between">
          <p>
            © 2026 {brand.name} · {brand.collection}
          </p>
          <p className="max-w-[60ch]">{footer.concept}</p>
        </div>
      </div>
    </footer>
  );
}
