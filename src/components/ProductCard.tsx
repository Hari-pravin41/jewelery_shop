import {useState, type Ref} from 'react';
import {brand, formatPrice, products, type Product} from '../content';
import {bagStore} from '../lib/bag';

type Props = {product: Product; side: 'left' | 'right'; ref?: Ref<HTMLElement>};

/**
 * The add-to-cart card that slides in once the camera has landed on a piece.
 * Desktop: a full-height ivory panel from the left or right edge (the Stage
 * narrows the film so the jewel stays in view). Phones: a bottom sheet.
 * The Stage drives `transform` and the `[data-k]` stagger directly.
 */
export function ProductCard({product, side, ref}: Props) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const add = () => {
    bagStore.add(product.id, qty);
    bagStore.flash(product.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  };

  return (
    <aside
      ref={ref}
      aria-label={`${product.name.join(' ')} — add to bag`}
      style={{visibility: 'hidden'}}
      className={`absolute z-30 flex flex-col bg-bone text-ink will-change-transform
        max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-[26px] max-md:px-6 max-md:pt-6 max-md:pb-6
        md:top-0 md:bottom-0 md:w-[clamp(420px,41vw,820px)] md:px-[clamp(32px,3vw,58px)] md:pt-[clamp(84px,12vh,124px)] md:pb-[clamp(24px,3.4vh,40px)]
        ${side === 'left' ? 'md:left-0' : 'md:right-0'}`}
    >
      <div data-k className="label relative flex items-center justify-between text-ink/45">
        <span>
          N°{product.index} <span className="text-ink/25">/ 0{products.length}</span>
        </span>
        <span>{brand.collection}</span>
      </div>

      <div className="relative mt-[clamp(10px,2.2vh,24px)]">
        <div className="min-w-0 flex-1">
          <p data-k className="label text-gold-deep">
            {product.eyebrow}
          </p>
          <h3 data-k className="display mt-2 text-[clamp(40px,min(4.8vw,9vh),96px)] max-md:text-[38px]">
            {product.name[0]} <em>{product.name[1]}</em>
          </h3>
          <p data-k className="mt-2 text-[13px] font-medium text-ink/70">
            {product.material}
          </p>
        </div>
      </div>

      <p data-k className="relative mt-3 max-w-[46ch] text-[13px] leading-[1.55] text-ink/60 max-md:line-clamp-3 max-md:text-[12.5px] md:mb-4 md:[@media(max-height:760px)]:hidden">
        {product.description}
      </p>

      {/* Desktop only: the piece's photo, between its story and the buying row. */}
      <figure
        data-k
        className="relative mt-[clamp(12px,2.2vh,22px)] min-h-[150px] max-h-[clamp(395px,35vw,600px)] flex-1 overflow-hidden rounded-[24px] bg-[radial-gradient(ellipse_at_center,#e9d9b8,#d9c6a2)] md:my-auto max-md:hidden"
      >
        {/* Fills the frame edge to edge, cropped around the jewel. */}
        <img
          src={product.image}
          alt={`${product.name.join(' ')}, ${product.material}`}
          style={{objectPosition: product.focus}}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="label absolute top-4 right-5 text-bone [text-shadow:0_1px_6px_rgb(18_10_7)]">0{Number(product.index)}</span>
        <span className="label absolute bottom-4 left-5 text-bone [text-shadow:0_1px_6px_rgb(18_10_7)]">22K · Hand-finished</span>
      </figure>

      <dl data-k className="relative mt-4 grid grid-cols-3 gap-3 border-t border-ink/10 pt-3">
        {product.specs.map(([k, v]) => (
          <div key={k}>
            <dt className="label text-ink/40">{k}</dt>
            <dd className="mt-1 text-[12.5px] font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div data-k className="relative mt-4 flex items-center gap-3 max-md:flex-wrap">
        <button
          type="button"
          onClick={add}
          className="glint label h-12 flex-1 rounded-full bg-[linear-gradient(110deg,#0b4434,#3d1546_55%,#6b1f36)] px-5 text-bone transition duration-500 hover:brightness-125"
        >
          <span className="relative z-10 inline-flex items-center gap-2">
            {added ? (
              <>
                <span className="inline-block size-1.5 rounded-full bg-gold" /> Added to bag
              </>
            ) : (
              'Add to bag'
            )}
          </span>
        </button>
        <div className="label flex h-12 items-center rounded-full border border-ink/15 text-ink/70">
          <button type="button" aria-label="Decrease quantity" className="h-full px-3.5" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <span className="w-4 text-center tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button type="button" aria-label="Increase quantity" className="h-full px-3.5" onClick={() => setQty((q) => Math.min(9, q + 1))}>
            +
          </button>
        </div>
        <p className="display ml-1 text-[clamp(22px,1.9vw,32px)] whitespace-nowrap max-md:ml-auto">{formatPrice(product.price * qty)}</p>
      </div>
    </aside>
  );
}
