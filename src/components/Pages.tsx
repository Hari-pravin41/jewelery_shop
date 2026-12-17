import {useRef, useState, type ReactNode} from 'react';
import {formatPrice} from '../content';
import {catalog, whatsapp} from '../ornaments';
import {bagStore, useBag} from '../lib/bag';

const btn = 'label rounded-full bg-gradient-to-r from-[#0f5c46] via-[#3d1f4d] to-[#6b2a3a] px-7 py-4 text-bone';
const field = 'mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-[14px]';

function Page({title, children}: {title: string; children: ReactNode}) {
  return (
    <section data-light-zone className="min-h-screen bg-gradient-to-br from-[#fff8ea] via-[#f5dfb6] to-[#d8c0da] px-10 pt-32 pb-24 text-ink max-md:px-5">
      <div className="mx-auto max-w-[1280px]">
        <h1 className="display mb-10 text-[clamp(44px,6vw,88px)]">{title}</h1>
        {children}
      </div>
    </section>
  );
}

function Shop() {
  const [type, setType] = useState('All');
  return (
    <Page title="Shop ornaments">
      <div className="mb-8 flex flex-wrap gap-3">
        {['All', ...new Set(catalog.map((p) => p.type))].map((t) => (
          <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className={`label rounded-full border border-ink/20 px-5 py-3 ${t === type ? 'bg-ink text-bone' : ''}`}>{t}</button>
        ))}
      </div>
      <ul className="grid gap-7 md:grid-cols-3">
        {catalog.filter((p) => type === 'All' || p.type === type).map((p) => (
          <li key={p.id}>
            <a href={`#item-${p.id}`} className="group block">
              <img src={p.image} alt={p.name.join(' ')} className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl transition-transform duration-500 group-hover:-translate-y-1" />
              <p className="display mt-4 text-[30px]">{p.name.join(' ')}</p>
              <p className="text-[14px] text-ink/70">{formatPrice(p.price)}</p>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

function Item({id}: {id: string}) {
  const p = catalog.find((x) => x.id === id);
  if (!p) return <Shop />;
  return (
    <Page title={p.name.join(' ')}>
      <div className="grid gap-12 md:grid-cols-2">
        <img src={p.image} alt={p.name.join(' ')} className="w-full rounded-3xl shadow-2xl" />
        <div>
          <p className="text-[16px] font-medium">{p.material}</p>
          <p className="mt-3 max-w-[52ch] leading-relaxed text-ink/70">{p.description}</p>
          <dl className="mt-6 space-y-2 text-[14px]">
            {p.specs.map(([k, v]) => <div key={k} className="flex justify-between border-b border-ink/10 pb-2"><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="display my-7 text-[44px]">{formatPrice(p.price)}</p>
          <div className="flex flex-wrap gap-4">
            <button type="button" className={btn} onClick={() => {bagStore.add(p.id); bagStore.flash(p.id);}}>Add to bag</button>
            <a className={btn} href="#checkout" onClick={() => bagStore.add(p.id)}>Buy now</a>
            <a className="label rounded-full border border-ink/25 px-7 py-4" href="#book">Book a viewing</a>
          </div>
        </div>
      </div>
    </Page>
  );
}

/** Booking and order form: sends the details to the shop on WhatsApp. */
function Request({order}: {order: boolean}) {
  const bag = useBag();
  const form = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState('');
  const lines = catalog.filter((p) => bag[p.id]);
  const total = lines.reduce((a, p) => a + p.price * bag[p.id], 0);

  const send = () => {
    if (!form.current?.reportValidity()) return;
    const data = [...new FormData(form.current)].map(([k, v]) => `${k}: ${v}`);
    const items = order ? [...lines.map((p) => `${bag[p.id]} x ${p.name.join(' ')}`), `Total: ${formatPrice(total)}`] : [];
    const text = [order ? 'New order request' : 'New viewing booking', ...items, ...data].join('\n');
    setMessage(text);
    if (whatsapp) window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  if (order && !lines.length)
    return <Page title="Checkout"><p>Your bag is empty. <a className="underline" href="#shop">Choose an ornament</a></p></Page>;

  return (
    <Page title={order ? 'Checkout' : 'Book a viewing'}>
      {order && <p className="mb-6">{lines.map((p) => `${bag[p.id]} × ${p.name.join(' ')}`).join(', ')}. Total {formatPrice(total)}</p>}
      <form ref={form} onSubmit={(e) => e.preventDefault()} className="grid max-w-[720px] gap-5 md:grid-cols-2">
        <label>Name<input name="Name" required className={field} /></label>
        <label>Phone<input name="Phone" type="tel" required className={field} /></label>
        {order ? (
          <label className="md:col-span-2">Delivery address<textarea name="Address" required rows={3} className={field} /></label>
        ) : (
          <>
            <label>Ornament<select name="Ornament" className={field}>{catalog.map((p) => <option key={p.id}>{p.name.join(' ')}</option>)}</select></label>
            <label>Date<input name="Date" type="date" required min={new Date().toLocaleDateString('en-CA')} className={field} /></label>
            <label>Time<select name="Time" className={field}>{['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'].map((t) => <option key={t}>{t}</option>)}</select></label>
          </>
        )}
        <button type="button" onClick={send} className={`${btn} md:col-span-2`}>{order ? 'Send order' : 'Request booking'}</button>
      </form>
      {message && (
        <div role="status" className="mt-8 max-w-[720px] rounded-2xl bg-white/70 p-5">
          <p className="font-medium">{whatsapp ? 'Press send in WhatsApp to finish your request.' : 'Nothing was sent: the shop number is not set up yet.'}</p>
          <pre className="mt-3 whitespace-pre-wrap text-[13px]">{message}</pre>
        </div>
      )}
    </Page>
  );
}

export function Pages({route}: {route: string}) {
  if (route === 'shop') return <Shop />;
  if (route === 'book') return <Request key="book" order={false} />;
  if (route === 'checkout') return <Request key="order" order />;
  return <Item id={route.slice(5)} />;
}
