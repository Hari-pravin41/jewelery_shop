import {type Ref} from 'react';
import {outro} from '../content';

/**
 * The last line, large and centred over the dimmed wide shot. Each line rises
 * out of its mask; the Stage drives both the lines and the dimming.
 */
export function Outro({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} style={{visibility: 'hidden'}} className="pointer-events-none absolute inset-0 z-20">
      <div data-fade className="absolute inset-0 bg-ink/45" />
      <div className="absolute inset-0 flex items-center justify-center px-5 text-center">
        <p className="display text-[clamp(40px,9.6vw,200px)]" style={{lineHeight: 0.95}}>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-line className="block whitespace-nowrap uppercase text-bone [transform:translate3d(0,110%,0)]">
              {outro.line1}
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.1em]">
            <span data-line className="block whitespace-nowrap text-[#e8b04f] [transform:translate3d(0,110%,0)]">
              <em className="pr-[0.2em]">{outro.line2[0].trim()}</em>
              <span className="uppercase">{outro.line2[1]}</span>
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
