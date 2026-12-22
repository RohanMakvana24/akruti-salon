'use client';

import { useState } from 'react';
import { ArrowUpRight, Shuffle } from 'lucide-react';
import { BUSINESS_INFO } from '../data/barbershopData';
import { SPECIAL_OFFERS, formatINR } from '../data/specialOffersData';
import { useTheme } from '../hooks/useActivity';
import { FoilScratchCode } from './offers/FoilScratchCode';
import { CardPack, type Pack } from './ui/card-pack';

// Local Unsplash photos keyed by offer so reordering the pack keeps the correct artwork.
const photos: Record<string, string> = {
  'bridal-prep-suite': '1610173827043-9db50e0d8ef9',
  'nanoplastia-ritual': '1560869713-7d0a29430803',
  'skin-detan-ritual': '1570172619644-dfd03ed5d881',
  'sangeet-party-duo': '1709477542170-f11ee7d471a0',
  'first-visit-trio': '1564141696939-9eb6e957ccfc',
};

const packs: Pack[] = [{
  name: 'Akruti',
  color: '#AD105A',
  cards: SPECIAL_OFFERS.map(offer => ({
    src: `/assets/offers/photo-${photos[offer.id]}.webp`,
    alt: offer.shortTitle,
    name: offer.shortTitle,
    no: offer.index,
    caption: `${formatINR(offer.offerPrice)} · ${offer.savingsHeadline}`,
    rare: offer.category === 'welcome',
    tone: offer.category === 'welcome' ? '#FFE5ED' : '#fffaf7',
  })),
}];

export function SpecialOffersSection() {
  const isLight = useTheme() === 'light';
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [extras, setExtras] = useState<Record<string, string[]>>({});
  const offer = SPECIAL_OFFERS[selected];
  const chosen = offer.addOns.filter(item => extras[offer.id]?.includes(item.id));
  const price = chosen.reduce((sum, item) => sum + item.price, offer.offerPrice);
  const regular = chosen.reduce((sum, item) => sum + item.regularPrice, offer.regularPrice);
  const message = [
    'Hello Akruti Salon & Academy, can you confirm availability and pricing for',
    [offer.title, ...chosen.map(item => item.label)].join(' + '),
    `(preview total ${formatINR(price)})?`,
    revealed[offer.id] ? `Preview code: ${offer.code}` : '',
  ].join(' ').trim();

  function toggle(id: string) {
    setExtras(prev => {
      const ids = prev[offer.id] ?? [];
      return { ...prev, [offer.id]: ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id] };
    });
  }

  return (
    <section id="offers" aria-labelledby="offers-heading" className="overflow-hidden bg-background text-foreground">
      <div className="site-container flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs uppercase tracking-[.24em] text-primary dark:text-[#FF91BE]">Akruti Salon &amp; Academy</p>
          <h2 id="offers-heading" className="font-display text-4xl font-semibold uppercase leading-none tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Special <span className="text-primary dark:text-[#FF91BE]">Offers</span>
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground sm:text-right">
          {open ? 'Pick a card to see what’s included and reveal its code.' : 'Drag across the top or tap the foil pack to reveal five salon offers.'}
        </p>
      </div>
      <div className="relative mx-auto mt-4 h-[clamp(430px,95vw,510px)] max-w-[1440px] overflow-hidden bg-[radial-gradient(ellipse_at_center,var(--muted),transparent_69%)] sm:h-[510px]">
        <CardPack packs={packs} selected={open ? selected : undefined} onSelect={setSelected} onDeal={setOpen}
          className="[--again:#BA0057] [--card:min(12rem,37vw)] [--pack-y:45%] [--pack:min(15rem,54vw)]" />
      </div>
      {open && (
        <div className="site-container">
          <div className="mb-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose an offer">
            {SPECIAL_OFFERS.map((item, index) => (
              <button key={item.id} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
                className="focus-ring min-h-10 rounded-full border border-border px-4 text-xs font-semibold aria-pressed:bg-primary aria-pressed:text-white">
                {item.shortTitle}
              </button>
            ))}
            <button type="button" className="focus-ring inline-flex items-center gap-2 rounded-full px-3 text-xs"
              onClick={() => setSelected((selected + 1 + Math.floor(Math.random() * (SPECIAL_OFFERS.length - 1))) % SPECIAL_OFFERS.length)}>
              <Shuffle size={15} aria-hidden /> Surprise me
            </button>
          </div>
          <article className="mx-auto grid max-w-5xl gap-7 rounded-3xl border border-border bg-card p-5 sm:p-8 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{offer.durationLabel} · {offer.validityLabel}</p>
              <h3 className="mt-3 font-display text-3xl font-semibold" aria-live="polite">{offer.title}</h3>
              <p className="mt-3 text-sm leading-relaxed">{offer.subtitle}</p>
              <ul className="my-5 list-disc space-y-2 pl-5 text-sm marker:text-primary">
                {offer.highlights.map(text => <li key={text}>{text}</li>)}
              </ul>
              <FoilScratchCode key={offer.id} offerId={offer.id} code={offer.code} isLight={isLight}
                isRevealed={!!revealed[offer.id]} onReveal={id => setRevealed(prev => ({ ...prev, [id]: true }))} />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Optional extras</h4>
                <button type="button" disabled={!chosen.length} onClick={() => setExtras(prev => ({ ...prev, [offer.id]: [] }))}
                  className="focus-ring text-xs underline disabled:opacity-45">Reset</button>
              </div>
              {offer.addOns.map(item => (
                <label key={item.id} className="flex cursor-pointer items-center gap-3 border-b border-border py-3 text-sm">
                  <input type="checkbox" className="size-4 shrink-0 accent-[#BA0057]" checked={chosen.includes(item)} onChange={() => toggle(item.id)} />
                  <span className="flex-1">{item.label}</span> {item.price ? `+${formatINR(item.price)}` : "Free"}
                </label>
              ))}
              <p className="my-5 flex flex-wrap items-baseline gap-3" aria-live="polite">
                <strong className="text-2xl">{formatINR(price)}</strong>
                <s className="text-sm text-muted-foreground">{formatINR(regular)}</s>
                <span className="text-sm text-primary dark:text-[#FF91BE]">Save {formatINR(regular - price)}</span>
              </p>
              <a href={`${BUSINESS_INFO.bookingUrl}?text=${encodeURIComponent(message)}`}
                target="_blank" rel="noopener noreferrer" className="focus-ring flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white">
                Check on WhatsApp <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
          </article>
        </div>
      )}
      <p className="px-5 text-center text-xs text-muted-foreground mt-4">Preview offers · Confirm prices and voucher validity with the salon before booking.</p>
    </section>
  );
}
