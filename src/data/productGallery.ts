// Stock photography, not a live inventory. Originals: https://images.unsplash.com/photo-{id}
function photo(id: string, label: string, alt: string) {
  return { src: `/assets/products/gallery/${id}.webp`, label, alt };
}

export const productGallery = [
  photo('1747098393451-6b985f62a2c2', 'Hair Care', 'Shampoo and conditioner in pump bottles'),
  photo('1601049541289-9b1b7bbbfe19', 'Face Cream', 'An open jar of cream held in a hand'),
  photo('1596462502278-27bfdc403348', 'Lip Colour', 'Rose and coral lip colours with makeup brushes'),
  photo('1608571423902-eed4a5ad8108', 'Beauty Oils', 'Amber dropper bottle in sunlight'),
  photo('1527799820374-dcf8d9d4a388', 'Styling Tools', 'Dryer, irons and a paddle brush'),
  photo('1608248597279-f99d160bfcbc', 'Hydration', 'Mint green skin care tubes and jar'),
  photo('1598440947619-2c35fc9aa908', 'Skin Care', 'Assorted skin care jars and tubes'),
  photo('1556229010-6c3f2c9ca5f8', 'Face Wash', 'Violet bottle beside a pastel green tube'),
  photo('1620916566398-39f1143ab7be', 'Moisturiser', 'White moisturising cream tube'),
  photo('1571875257727-256c39da42af', 'Makeup Brushes', 'Brushes and cosmetics framed by flowers'),
  photo('1522335789203-aabd1fc54bc9', 'Makeup Palettes', 'Neutral eyeshadow and blush palettes'),
  photo('1631729371254-42c2892f0e6e', 'Body Care', 'Three white lotion bottles beside a plant'),
];
