'use client';

import { BUSINESS_INFO, FAITHFUL_REVIEWS } from '../data/barbershopData';
import { TestimonialsMarquee } from './ui/testimonials-with-marquee';
import type { MarqueeTestimonial } from './ui/testimonials-with-marquee-utils/animated-testimonials';

const salonTestimonials: MarqueeTestimonial[] = FAITHFUL_REVIEWS.map((review) => ({
  id: review.id,
  name: review.reviewerName,
  handle: 'Google review',
  description: review.verbatimQuote,
}));

export function CustomerReviewsSection() {
  return (
    <TestimonialsMarquee
      id="reviews"
      eyebrow="CLIENT REVIEWS · RAJKOT, GUJARAT"
      title="Trusted by our clients in Rajkot"
      subtitle="Selected Google reviews on makeup, hair, skin care and nails."
      testimonials={salonTestimonials}
      ctaLabel="View Google reviews"
      ctaHref={BUSINESS_INFO.googleReviewsUrl}
    />
  );
}

export default CustomerReviewsSection;
