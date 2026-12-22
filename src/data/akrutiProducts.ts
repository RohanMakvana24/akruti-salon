export const akrutiProducts = [
  {
    id: 'silk', title: 'Silk Styling', subtitle: 'Cream', category: 'styling',
    categoryLabel: 'Hair Styling', finish: 'Soft hold · Satin finish', accent: '#dc7894',
    description: 'A finishing cream for sleek bridal buns and soft waves. Ask your stylist how to smooth the hairline while keeping movement through the lengths.',
    benefits: ['Soft definition for waves', 'A polished hairline for updos'],
  },
  {
    id: 'rose', title: 'Rose', subtitle: 'Hair Oil', category: 'hair',
    categoryLabel: 'Hair Care', finish: 'Light oil · Glossy finish', accent: '#d83b72',
    description: 'For a glossy finish on loose curls, warm a drop between your palms and lightly skim the ends. Start small on fine hair.',
    benefits: ['Shine on dry ends', 'Soft separation for curls'],
  },
  {
    id: 'velvet', title: 'Velvet', subtitle: 'Cleanser', category: 'skin',
    categoryLabel: 'Skin & Glow', finish: 'Cream wash · Soft finish', accent: '#e79d89',
    description: 'A creamy cleansing step for the evening. Massage onto damp skin, rinse with lukewarm water and follow with your usual moisturiser.',
    benefits: ['Rinses away daily buildup', 'Prepares skin for moisturiser'],
  },
  {
    id: 'dew', title: 'Dew', subtitle: 'Mist', category: 'skin',
    categoryLabel: 'Skin & Glow', finish: 'Fine mist · Dewy finish', accent: '#eeb2bb',
    description: 'A light facial mist for a fresh finish between appointments. Close your eyes and spritz from an arm’s length away.',
    benefits: ['Light, even application', 'A dewy touch over makeup'],
  },
].map(product => ({
  ...product,
  name: product.title + ' ' + product.subtitle,
  image: '/assets/products/akruti/' + product.id + '.webp',
}));
