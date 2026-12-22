'use client';

import { SkeletonImage } from './ui/skeleton-image';
import React, { useState } from 'react';
import {
  ArrowUpRight,
  Mail,
  Phone,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  AKRUTI_SERVICES,

  AkrutiCategory,
  akrutiServicesFor,
} from '../data/akrutiServices';
import { BUSINESS_INFO } from '../data/barbershopData';
import './ServicesSection.css';
import { SalonServiceIcon } from './SalonServiceIcon';
import { useTheme } from '../hooks/useActivity';
import { BlurRevealHeading } from './ui/blur-reveal-heading';

const CATEGORY_TABS: { id: AkrutiCategory; label: string }[] = [
  { id: 'all', label: 'All Services (' + AKRUTI_SERVICES.length + ')' },
  { id: 'hair', label: 'Hair' },
  { id: 'skin', label: 'Skin & Body' },
  { id: 'bridal', label: 'Makeup & Nails' },
  { id: 'academy', label: 'Academy' },
];

export const ServicesSection: React.FC = () => {
  const theme = useTheme();
  const isLight = theme === 'light';
  const [selectedCategory, setSelectedCategory] = useState<AkrutiCategory>('all');
  const [activeCard, setActiveCard] = useState(0);
  const deckRef = React.useRef<HTMLDivElement>(null);
  const dragX = React.useRef(0);
  const dragFrame = React.useRef(0);
  const touchStart = React.useRef<{ x: number; y: number; axis: 'horizontal' | 'vertical' | null } | null>(null);
  const didSwipe = React.useRef(false);
  const visibleServices = akrutiServicesFor(selectedCategory);

  React.useEffect(() => () => cancelAnimationFrame(dragFrame.current), []);
  const paintDrag = () => {
    dragFrame.current = 0;
    const deck = deckRef.current;
    if (!deck) return;
    const x = dragX.current;
    deck.dataset.dragging = String(x !== 0);
    deck.dataset.dragDirection = x > 0 ? 'previous' : 'next';
    deck.style.setProperty('--deck-drag', `${x}px`);
    deck.style.setProperty('--deck-drag-tilt', `${x / 12}deg`);
    deck.style.setProperty('--deck-drag-z', `${-Math.abs(x) * 0.35}px`);
    deck.style.setProperty('--deck-reveal-next', String(x < 0 ? Math.min(1, Math.abs(x) / 72) : 0));
    deck.style.setProperty('--deck-reveal-prev', String(x > 0 ? Math.min(1, Math.abs(x) / 72) : 0));
  };
  const resetDrag = () => {
    cancelAnimationFrame(dragFrame.current);
    dragX.current = 0;
    paintDrag();
    touchStart.current = null;
  };
  const moveCard = (direction: number) => {
    const count = visibleServices.length;
    setActiveCard((current) => (current + direction + count) % count);
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="salon-services relative py-20 md:py-28 border-b border-white/10 overflow-hidden"
    >
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 hidden md:block -translate-x-1/2 w-[900px] h-[380px] rounded-full bg-[#FFC7DE]/[0.05] blur-[100px]"
      />

      <div className="site-container relative z-10">
        {/* Section Header + Category Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className={`h-[1px] w-7 ${isLight ? 'bg-[#BA0057]' : 'bg-[#FFC7DE]'}`} />
              <p className={`font-mono text-xs uppercase tracking-[0.26em] ${isLight ? 'text-[#BA0057]' : 'text-[#FFC7DE]'}`}>
                AKRUTI SALON &amp; ACADEMY · RAJKOT
              </p>
            </div>
            <BlurRevealHeading
              id="services-heading"
              className="salon-services__heading font-display uppercase text-4xl sm:text-5xl md:text-[3.5rem] tracking-[-0.01em] leading-none"
              segments={[
                { text: 'OUR' },
                { text: 'SERVICES', className: 'salon-services__heading-accent' },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div
              role="group"
              aria-label="Filter salon services by category"
              className={`grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 rounded-2xl sm:rounded-full border p-1.5 w-full sm:w-auto self-start lg:self-auto ${
                isLight ? 'border-[#BA0057]/15 bg-white' : 'border-white/15 bg-[#191419]'
              }`}
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    aria-pressed={isActive}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(tab.id);
                      setActiveCard(0);
                      resetDrag();
                      didSwipe.current = false;
                    }}
                    className={`last:col-span-2 px-3 py-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.03em] sm:tracking-[0.06em] text-center transition-all cursor-pointer focus-ring ${
                      isActive
                        ? 'bg-[#BA0057] text-white shadow-[0_4px_16px_rgba(186,0,87,0.28)]'
                        : isLight
                        ? 'text-[#67505D] hover:text-[#BA0057]'
                        : 'text-[#DDBACB] hover:text-[#FFF9F7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Character-led service cards, with mobile swipe navigation. */}
        <div
          ref={deckRef}
          className={`service-deck grid md:grid-cols-2 gap-6 sm:gap-7 ${visibleServices.length === 2 ? 'max-w-4xl mx-auto' : 'lg:grid-cols-3'}`}
          data-dragging="false"
          data-two-cards={visibleServices.length === 2}
          role="region"
          aria-label="Services — swipe left or right on mobile"
          onTouchStart={(event) => {
            resetDrag();
            didSwipe.current = false;
            if (event.touches.length !== 1 || window.innerWidth >= 768) return;
            touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY, axis: null };
          }}
          onTouchMove={(event) => {
            if (!touchStart.current || event.touches.length !== 1) return;
            const dx = event.touches[0].clientX - touchStart.current.x;
            const dy = event.touches[0].clientY - touchStart.current.y;
            if (!touchStart.current.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
              touchStart.current.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
            }
            if (touchStart.current.axis === 'horizontal') {
              didSwipe.current = true;
              dragX.current = Math.max(-120, Math.min(120, dx));
              if (!dragFrame.current) dragFrame.current = requestAnimationFrame(paintDrag);
            }
          }}
          onTouchEnd={() => {
            if (Math.abs(dragX.current) > 36) moveCard(dragX.current < 0 ? 1 : -1);
            resetDrag();
          }}
          onTouchCancel={resetDrag}
          onClickCapture={(event) => {
            if (didSwipe.current) { event.preventDefault(); event.stopPropagation(); }
          }}
        >
          {visibleServices.map((service, index) => {
            const isCourse = service.category === 'academy';
            const enquiry = `mailto:${BUSINESS_INFO.email}` + '?subject=' + encodeURIComponent('Enquiry about ' + service.title);
            const offset = (index - activeCard + visibleServices.length) % visibleServices.length;
            const position = offset > visibleServices.length / 2 ? offset - visibleServices.length : offset;
            return (
              <div
                key={service.id}
                className="service-deck-card"
                data-active={position === 0}
                data-visible={Math.abs(position) <= 1}
                data-pos={position}
                style={{
                  '--deck-position': position,
                  '--deck-depth': Math.abs(position),
                  '--deck-tilt': position === 0 ? 'var(--deck-drag-tilt, 0deg)' : '0deg',
                  '--deck-opacity': position === 0 ? 1 : 0,
                  zIndex: visibleServices.length - Math.abs(position),
                } as React.CSSProperties}
              >
                <article className="service-character-card">
                  <div className="service-character-card__stage">
                    <div className="service-character-card__arch" aria-hidden="true"><span>{service.word}</span></div>
                    <SkeletonImage
                      skeletonVariant={service.id === 'bridal-party-makeup' ? 'standing-bride' : 'standing-girl'}
                      src={`/assets/characters/services/${service.image}.webp`}
                      alt=""
                      loading={Math.abs(position) <= 1 ? 'eager' : 'lazy'}
                      draggable={false}
                      width={560}
                      height={840}
                    />
                  </div>
                  <div className="service-character-card__body">
                    <div className="service-character-card__eyebrow">
                      <span>{isCourse ? 'ACADEMY' : 'SERVICE'} {String(index + 1).padStart(2, '0')}</span>
                      <span>
                        <SalonServiceIcon serviceId={service.id} size={15} />
                      </span>
                    </div>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <div className="service-character-card__tags">
                      {service.tags.map((tag) => <span key={tag}>{tag}</span>)}
                    </div>
                    <div className="service-character-card__actions">
                      <a href={BUSINESS_INFO.phoneHref} aria-label={`Call Akruti about ${service.title}`}>
                        {isCourse ? 'Call about classes' : 'Call to book'} <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                      <a href={enquiry} aria-label={`Email Akruti about ${service.title}`}>
                        {isCourse ? 'Fees & batches' : 'Ask about prices'}
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col items-center gap-4 md:hidden">
          <div className="flex items-center gap-4">
            <button type="button" aria-label="Previous service" onClick={() => moveCard(-1)} className="service-deck-arrow focus-ring">
              <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <div className="flex items-center" role="group" aria-label="Choose a service">
              {visibleServices.map((service, index) => (
                <button key={service.id} type="button" aria-label={`Show ${service.title}`} aria-pressed={activeCard === index} onClick={() => setActiveCard(index)} className="service-deck-dot focus-ring" />
              ))}
            </div>
            <button type="button" aria-label="Next service" onClick={() => moveCard(1)} className="service-deck-arrow focus-ring">
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--service-muted)]" aria-live="polite">Swipe to explore · {activeCard + 1} / {visibleServices.length}</p>
        </div>

        {/* Bottom Custom Consultation & Direct Booking Strip */}
        <div className="salon-services__consultation luxury-card-shadow mt-10 sm:mt-12 rounded-2xl border p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-base sm:text-lg font-bold">
              Planning a salon visit or joining the academy?
            </p>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed">
              Contact Akruti in Rajkot for appointments, current prices, course fees and upcoming batches.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl sm:rounded-full bg-[#BA0057] hover:bg-[#211B20] text-white border border-white/15 font-bold text-xs uppercase tracking-[0.08em] transition-all shadow-[0_8px_24px_rgba(186,0,87,0.28)] focus-ring"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span className="truncate">{BUSINESS_INFO.phoneDisplay}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
            <a
              href={`mailto:${BUSINESS_INFO.email}`}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl sm:rounded-full border font-semibold text-xs uppercase tracking-[0.08em] transition-colors focus-ring ${
                isLight
                  ? 'border-[#BA0057]/30 text-[#BA0057] hover:border-[#BA0057]'
                  : 'border-white/25 text-[#FFF9F7] hover:border-white/60'
              }`}
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Email Akruti</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
