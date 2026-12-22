'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  AnimatedTestimonials,
  type MarqueeTestimonial,
} from '@/components/ui/testimonials-with-marquee-utils/animated-testimonials';
import { useTheme } from '@/hooks/useActivity';
import { cn } from '@/lib/utils';
import { BlurRevealHeading } from '@/components/ui/blur-reveal-heading';

export interface TestimonialsMarqueeProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  testimonials: MarqueeTestimonial[];
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

export function TestimonialsMarquee({
  id = 'reviews',
  eyebrow = 'CLIENT LOVE · RAJKOT, GUJARAT',
  title = 'Loved by our clients across Rajkot',
  subtitle = 'Reviews of Akruti Salon & Academy in Rajkot.',
  testimonials,
  ctaLabel = 'Read all reviews on Google',
  ctaHref,
  className,
}: TestimonialsMarqueeProps) {
  const theme = useTheme();
  const isLight = theme === 'light';

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(
        'relative w-full overflow-hidden border-y py-20 md:py-28 transition-colors duration-300',
        isLight
          ? 'bg-[#FFF9F7] border-[#211B20]/14 text-[#211B20]'
          : 'bg-[#191419] border-[#DDBACB]/15 text-[#FFF9F7]',
        className
      )}
    >
      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Section Header with Word-by-Word Motion Reveal */}
        <div className="site-container mx-auto flex max-w-3xl flex-col items-center gap-4 text-center pb-10 md:pb-14">
          {eyebrow && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="inline-flex items-center justify-center gap-2.5"
            >
              <span
                className={cn(
                  'h-px w-6',
                  isLight ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'
                )}
              />
              <p
                className={cn(
                  'font-mono text-[11px] uppercase tracking-[0.26em]',
                  isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]'
                )}
              >
                {eyebrow}
              </p>
              <span
                className={cn(
                  'h-px w-6',
                  isLight ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'
                )}
              />
            </motion.div>
          )}

          <BlurRevealHeading
            id={`${id}-heading`}
            text={title}
            className={cn(
              'font-display uppercase text-3xl sm:text-5xl md:text-[3.5rem] font-semibold tracking-[-0.02em] leading-[1.06]',
              isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
            )}
          />

          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.35 }}
              className={cn(
                'max-w-2xl text-sm sm:text-base leading-relaxed',
                isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
              )}
            >
              {subtitle}
            </motion.p>
          )}
        </div>

        {/* Full-Width Dual-Row Animated Testimonials Marquee */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.45 }}
          className="w-full"
        >
          <AnimatedTestimonials data={testimonials} />
        </motion.div>

        {/* Unified Primary CTA */}
        {ctaHref && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.55 }}
            className="mt-10 px-5 text-center"
          >
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] transition-all focus-ring',
                isLight
                  ? 'bg-[#BA0057] text-[#FFFFFF] hover:bg-[#211B20] shadow-[0_10px_24px_-12px_rgba(33,27,32,0.5)]'
                  : 'bg-[#BA0057] text-[#FFFFFF] border border-[#FF91BE]/35 hover:bg-[#211B20] shadow-[0_10px_26px_-12px_rgba(0,0,0,0.65)]'
              )}
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default TestimonialsMarquee;
