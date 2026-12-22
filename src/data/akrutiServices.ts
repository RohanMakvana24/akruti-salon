// Salon and academy listings from ThreeBestRated Rajkot, L’Oréal Professionnel
// (salon 172626) and LocalEye Rajkot (nail art). Confirm rates directly.

export type AkrutiCategory = 'all' | 'hair' | 'skin' | 'bridal' | 'academy';

interface AkrutiService {
  id: string;
  category: Exclude<AkrutiCategory, 'all'>;
  title: string;
  description: string;
  image: string;
  tags: string[];
  word: string;
}

export const AKRUTI_SERVICES: AkrutiService[] = [
  {
    id: 'ladies-haircuts-styling', category: 'hair', title: 'Haircut & Styling',
    description: 'Choose a cut that suits your hair texture and the time you spend styling it each morning.',
    image: 'salon/haircut-styling', tags: ['Haircuts', 'Styling'], word: 'CHIC',
  },
  {
    id: 'hair-color-keratin', category: 'hair', title: 'Hair Colouring',
    description: 'Refresh your current shade or explore a new colour with a stylist.',
    image: 'salon/hair-colouring', tags: ['Hair colour', 'Shade selection'], word: 'COLOUR',
  },
  {
    id: 'hair-treatments-spa', category: 'hair', title: 'Hair Treatments',
    description: 'Discuss dryness, texture and your hair care routine to find a suitable treatment.',
    image: 'salon/hair-treatments-spa', tags: ['Hair care', 'Conditioning'], word: 'CARE',
  },
  {
    id: 'facials-skin-rituals', category: 'skin', title: 'Facials & Skin Care',
    description: 'Explore facials and skin treatments based on your skin type and concerns.',
    image: 'salon/skin-care-facial', tags: ['Facials', 'Skin treatments'], word: 'GLOW',
  },
  {
    id: 'waxing-threading', category: 'skin', title: 'Waxing & Threading',
    description: 'Ask about waxing for larger areas or threading for precise brow shaping.',
    image: 'salon/body-care-waxing', tags: ['Waxing', 'Threading'], word: 'SMOOTH',
  },
  {
    id: 'massage', category: 'skin', title: 'Massage',
    description: 'Take a break with a relaxing massage. Call to check the available options and session lengths.',
    image: 'salon/manicure-pedicure', tags: ['Massage', 'Relaxation'], word: 'CALM',
  },
  {
    id: 'bridal-party-makeup', category: 'bridal', title: 'Bridal Makeup',
    description: 'Plan your wedding makeup and hairstyle around your outfit, jewellery and ceremony.',
    image: 'salon/bridal-makeup', tags: ['Wedding makeup', 'Bridal hair'], word: 'BRIDAL',
  },
  {
    id: 'party-professional-makeup', category: 'bridal', title: 'Occasion Makeup',
    description: 'Pair your party makeup with a hairstyle for an engagement, family function or evening event.',
    image: 'salon/party-professional-makeup', tags: ['Event makeup', 'Hairdos'], word: 'GLAM',
  },
  {
    id: 'nail-care-nail-art', category: 'bridal', title: 'Nail Art',
    description: 'Bring a design you love or choose colours and details to match your outfit.',
    image: 'salon/nail-care-nail-art', tags: ['Nail art', 'Colour details'], word: 'POLISH',
  },
  {
    id: 'makeup-training', category: 'academy', title: 'Makeup Training',
    description: 'Study professional makeup techniques at Akruti Academy in Rajkot. Ask about advanced classes.',
    image: 'akruti/makeup', tags: ['Makeup artistry', 'Advanced training'], word: 'LEARN',
  },
  {
    id: 'hair-training', category: 'academy', title: 'Hairstyling Training',
    description: 'Build your professional hairstyling skills. Ask the academy about techniques covered and entry requirements.',
    image: 'akruti/hair', tags: ['Hairstyling', 'Advanced training'], word: 'STYLE',
  },
];

export function akrutiServicesFor(category: AkrutiCategory) {
  return AKRUTI_SERVICES.filter(service => category === 'all' || service.category === category);
}
