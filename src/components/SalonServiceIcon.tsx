import { Scissors, Palette, Heart, Droplets, Gem, Sparkles, GraduationCap } from 'lucide-react';

export function SalonServiceIcon({ serviceId, size = 16 }: { serviceId: string; size?: number }) {
  if (serviceId === 'makeup-training' || serviceId === 'hair-training') return <GraduationCap size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'massage' || serviceId === 'waxing-threading') return <Sparkles size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'hair-color-keratin') return <Palette size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'facials-skin-rituals' || serviceId === 'hair-treatments-spa') return <Droplets size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'manicure-pedicure-nails' || serviceId === 'nail-care-nail-art') return <Gem size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'party-professional-makeup') return <Sparkles size={size} strokeWidth={1.6} aria-hidden="true" />;
  if (serviceId === 'bridal-party-makeup') return <Heart size={size} strokeWidth={1.6} aria-hidden="true" />;
  return <Scissors size={size} strokeWidth={1.6} aria-hidden="true" />;
}
