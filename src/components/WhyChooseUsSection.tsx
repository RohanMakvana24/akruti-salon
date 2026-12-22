'use client';

import React from 'react';
import { Scissors, UserCheck, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../data/barbershopData';
import { useTheme } from '../hooks/useActivity';
import { BlurRevealHeading } from './ui/blur-reveal-heading';

const PILLARS = [
  {
    icon: Scissors,
    title: 'A look that fits your day',
    detail:
      'A soft layer trim, glossy blow-dry, or full bridal transformation. Tell us what you have in mind when you book.',
  },
  {
    icon: UserCheck,
    title: 'Bring your lookbook photo',
    detail:
      'Share an inspiration photo you love. Talk through hair length, balayage tone, skin comfort, and how you style daily.',
  },
  {
    icon: MapPin,
    title: 'Near Indira Circle, Rajkot',
    detail: BUSINESS_INFO.fullAddress,
  },
];

export const WhyChooseUsSection: React.FC = () => {
  const theme = useTheme();
  const isLight = theme === 'light';

  return (
    <section
      id="experience"
      aria-labelledby="why-choose-heading"
      className={`relative py-20 md:py-28 border-b overflow-hidden transition-colors duration-300 ${
        isLight ? 'border-[#DDBACB]/45' : 'border-[#DDBACB]/20'
      }`}
      style={{
        backgroundColor: isLight ? '#FFF9F7' : '#191419',
      }}
    >
      <div className="site-container relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center justify-center gap-2.5 mb-3">
            <span className={`h-[1px] w-6 ${isLight ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'}`} />
            <p
              className={`font-mono text-xs uppercase tracking-[0.26em] ${
                isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]'
              }`}
            >
              THE AKRUTI SALON & ACADEMY STANDARD
            </p>
            <span className={`h-[1px] w-6 ${isLight ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'}`} />
          </div>

          <BlurRevealHeading
            id="why-choose-heading"
            className={`font-display text-4xl sm:text-5xl md:text-[3.5rem] tracking-[-0.01em] leading-tight ${
              isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
            }`}
            segments={[
              { text: 'Luxury care.' },
              {
                text: 'Close to home.',
                className: isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]',
                breakBefore: true,
              },
            ]}
          />

          <p
            className={`mt-4 text-sm sm:text-base leading-relaxed ${
              isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
            }`}
          >
            Your neighbourhood ladies sanctuary for precision haircuts, glowing skin rituals, and bridal artistry.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={index}
                className={`relative flex flex-col rounded-xl p-6 sm:p-7 border transition-colors duration-300 group ${
                  isLight
                    ? 'bg-[#FFFFFF] border-[#DDBACB]/45 shadow-sm hover:shadow-md hover:border-[#BA0057]'
                    : 'bg-[#2B2028] border-[#DDBACB]/20 hover:border-[#FF91BE]/55 hover:bg-[#402A37]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-10 h-10 flex items-center ${isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]'}`}>
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                  </div>

                  <h3
                    className={`font-display text-xl font-bold leading-tight ${
                      isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
                    }`}
                  >
                    {pillar.title}
                  </h3>

                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
                    }`}
                  >
                    {pillar.detail}
                  </p>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
