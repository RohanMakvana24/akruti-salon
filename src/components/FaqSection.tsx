'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Minus, PhoneCall } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { SALON_FAQS, SalonFaqItem } from '../data/salonFaqs';
import { BUSINESS_INFO } from '../data/barbershopData';
import { useTheme } from '../hooks/useActivity';
import { BlurRevealHeading } from './ui/blur-reveal-heading';

type FaqCategory = 'all' | SalonFaqItem['category'];

const FAQ_CATEGORIES: { id: FaqCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'booking', label: 'Booking' },
  { id: 'services', label: 'Services' },
  { id: 'hygiene', label: 'Hygiene' },
  { id: 'location', label: 'Location' },
];

export const FaqSection: React.FC = () => {
  const theme = useTheme();
  const isLight = theme === 'light';
  const [category, setCategory] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string | null>(SALON_FAQS[0]?.id ?? null);

  const visibleFaqs = useMemo(() => {
    if (category === 'all') return SALON_FAQS;
    return SALON_FAQS.filter((item) => item.category === category);
  }, [category]);

  const handleCategoryChange = (next: FaqCategory) => {
    setCategory(next);
    const first = next === 'all' ? SALON_FAQS[0] : SALON_FAQS.find((f) => f.category === next);
    setOpenId(first?.id ?? null);
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SALON_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-20 md:py-28 border-b transition-colors duration-300"
      style={{
        backgroundColor: isLight ? '#FFF9F7' : '#191419',
        borderColor: isLight ? 'rgba(33, 27, 32, 0.14)' : 'rgba(221, 186, 203, 0.18)',
      }}
    >
      <div className="site-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Column: Title, Category Filters & Concierge Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className={`h-[1px] w-7 ${isLight ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'}`} />
              <p
                className={`font-mono text-xs uppercase tracking-[0.26em] ${
                  isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]'
                }`}
              >
                EVERYTHING YOU NEED TO KNOW
              </p>
            </div>

            <BlurRevealHeading
              id="faq-heading"
              className={`font-display uppercase text-4xl sm:text-5xl md:text-[3.25rem] tracking-[-0.01em] leading-[1.02] ${
                isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
              }`}
              segments={[
                { text: 'FREQUENTLY ASKED' },
                { text: 'QUESTIONS', className: isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]' },
              ]}
            />

            <p
              className={`mt-4 text-sm sm:text-base leading-relaxed max-w-md ${
                isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
              }`}
            >
              Quick answers on bridal trials, hair &amp; skin treatments, hygiene, and booking at Akruti Salon & Academy, Rajkot.
            </p>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter FAQs by topic"
              className="mt-6 flex flex-wrap gap-2"
            >
              {FAQ_CATEGORIES.map((tab) => {
                const isActive = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-[0.04em] transition-all cursor-pointer focus-ring ${
                      isActive
                        ? isLight
                          ? 'bg-[#BA0057] text-[#FFFFFF] shadow-[0_4px_12px_rgba(33,27,32,0.22)]'
                          : 'bg-[#BA0057] text-[#FFFFFF] border border-[#FF91BE]/40 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                        : isLight
                        ? 'bg-[#FFFFFF] text-[#67505D] border border-[#211B20]/15 hover:text-[#211B20] hover:border-[#BA0057]'
                        : 'bg-[#2B2028] text-[#DDBACB] border border-[#DDBACB]/20 hover:text-[#FFF9F7] hover:border-[#FF91BE]/45'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Direct Concierge Box */}
            <div
              className={`mt-8 p-6 rounded-2xl border transition-colors ${
                isLight
                  ? 'bg-[#FFFFFF] border-[#211B20]/14 shadow-[0_8px_24px_rgba(33,27,32,0.05)]'
                  : 'bg-[#2B2028] border-[#DDBACB]/20'
              }`}
            >
              <p
                className={`font-display text-lg font-bold leading-snug ${
                  isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
                }`}
              >
                Still have a specific question?
              </p>
              <p
                className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${
                  isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
                }`}
              >
                Message our stylists directly on WhatsApp or call us for instant slot &amp; bridal consultation details.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={BUSINESS_INFO.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-10 items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs uppercase tracking-wider transition-colors focus-ring ${
                    isLight
                      ? 'bg-[#BA0057] hover:bg-[#211B20] text-[#FFFFFF]'
                      : 'bg-[#BA0057] hover:bg-[#211B20] text-[#FFFFFF] border border-[#FF91BE]/35'
                  }`}
                >
                  <FaWhatsapp size={15} />
                  <span>WhatsApp Us</span>
                </a>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 px-5 py-2.5 rounded-full border font-semibold text-xs uppercase tracking-wider transition-colors focus-ring ${
                    isLight
                      ? 'bg-[#F8E5EC] hover:bg-[#E1DDD0] text-[#211B20] border-[#211B20]/20'
                      : 'bg-[#402A37] hover:bg-[#211B20] text-[#FFF9F7] border-[#DDBACB]/25'
                  }`}
                >
                  <PhoneCall size={14} />
                  <span>Call Salon</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Numbered Editorial Accordion */}
          <div className="lg:col-span-7 space-y-3">
            {visibleFaqs.map((faq, idx) => {
              const isOpen = openId === faq.id;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? isLight
                        ? 'bg-[#FFFFFF] border-[#BA0057]/45 shadow-[0_12px_30px_-12px_rgba(33,27,32,0.14)]'
                        : 'bg-[#2B2028] border-[#FF91BE]/40 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.55)]'
                      : isLight
                      ? 'bg-[#FFFFFF]/80 border-[#211B20]/12 hover:bg-[#FFFFFF] hover:border-[#BA0057]/30'
                      : 'bg-[#2B2028]/70 border-[#DDBACB]/16 hover:border-[#DDBACB]/32'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId((prev) => (prev === faq.id ? null : faq.id))}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer focus-ring rounded-2xl"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold pt-1 shrink-0 ${
                          isOpen
                            ? isLight
                              ? 'text-[#BA0057]'
                              : 'text-[#FF91BE]'
                            : isLight
                            ? 'text-[#67505D]/75'
                            : 'text-[#DDBACB]/70'
                        }`}
                      >
                        {num}
                      </span>
                      <span
                        className={`font-display text-base sm:text-lg font-semibold leading-snug transition-colors ${
                          isOpen
                            ? isLight
                              ? 'text-[#211B20]'
                              : 'text-[#FFF9F7]'
                            : isLight
                            ? 'text-[#211B20]/90'
                            : 'text-[#FFF9F7]/90'
                        }`}
                      >
                        {faq.question}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? isLight
                            ? 'bg-[#BA0057] text-[#FFFFFF]'
                            : 'bg-[#BA0057] text-[#FFFFFF] border border-[#FF91BE]/40'
                          : isLight
                          ? 'bg-[#F8E5EC] text-[#211B20]'
                          : 'bg-[#402A37] text-[#FFF9F7]'
                      }`}
                    >
                      {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                    </span>
                  </button>

                  {/* Smooth Grid-Row Accordion Body */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`px-5 sm:px-6 pb-5 sm:pb-6 pl-[3.25rem] sm:pl-[3.5rem] text-xs sm:text-sm leading-relaxed ${
                          isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
                        }`}
                      >
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Structured Data for Google FAQ Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
    </section>
  );
};
