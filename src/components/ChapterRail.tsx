import {products} from '../content';

/**
 * Chapter marker that lives inside the header bar (never over the film): five
 * diamonds, the current one lit with its piece name, and a gold line along the
 * header's lower edge that fills as the camera travels. While it is showing the
 * menu links step aside. `--fill` and `[data-on]` are written by the Stage.
 */
export function ChapterRail() {
  return (
    <div
      data-rail
      aria-hidden
      style={{opacity: 0}}
      className="pointer-events-none absolute inset-0 transition-opacity duration-700"
    >
      <span className="absolute bottom-0 left-0 h-px w-full origin-left bg-gold [transform:scaleX(var(--fill,0))]" />
      <div className="absolute inset-0 flex items-center justify-center gap-5 max-md:justify-center">
        <div className="flex items-center gap-2.5">
          {products.map((p) => (
            <span key={p.id} data-ch className="group flex items-center gap-3">
              <svg width="10" height="10" viewBox="-5 -5 10 10" className="text-bone/30 transition-colors duration-500 group-data-[on]:text-gold" fill="currentColor">
                <path d="M0 -4.5 L4.5 0 L0 4.5 L-4.5 0Z" />
              </svg>
              <span className="label hidden w-0 overflow-hidden whitespace-nowrap text-gold opacity-0 transition-all duration-700 ease-silk group-data-[on]:ml-0 group-data-[on]:w-auto group-data-[on]:opacity-100 group-data-[on]:max-md:hidden md:group-data-[on]:inline">
                N°{p.index} · {p.name.join(' ')}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
