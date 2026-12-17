/**
 * All copy lives here. SVARNA is a placeholder concept brand for this demo —
 * the pieces, prices and specs are invented. Swap names, copy and prices freely.
 */

export const brand = {
  name: 'SVARNA',
  collection: 'The Temple Collection',
  tagline: 'Heirloom gold for the sanctum',
};

export const nav = ['Collections', 'Atelier', 'The Temple Collection', 'Journal'];

export const hero = {
  // Headline lines: roman parts render as capitals, italic parts stay lower-case.
  headline: [
    [{t: 'Cast', i: true}, {t: ' in'}],
    [{t: 'temple gold.'}],
    [{t: 'Worn '}, {t: 'with', i: true}, {t: ' grace.'}],
  ],
  line: 'Antique-finish gold, emerald beads and sanctum motifs — five heirloom pieces.',
};

export type Product = {
  id: string;
  index: string;
  eyebrow: string;
  name: [string, string];
  material: string;
  description: string;
  image: string;
  /** Where the jewel sits in the photo (CSS object-position), so cropping keeps it in view. */
  focus: string;
  motif: string;
  specs: [label: string, value: string][];
  price: number;
};

const media = (f: string) => `${import.meta.env.BASE_URL}media/${f}`;

export const products: Product[] = [
  {
    id: 'gopuram-jhumkas',
    index: '01',
    eyebrow: 'Temple earrings',
    name: ['Gopuram', 'Jhumkas'],
    material: '22K antique gold, emerald beads & seed pearls',
    description:
      'Bell-shaped jhumkas crowned with a sunburst stud, hand-chased by temple artisans and hung with a fringe of polished emerald drops.',
    image: media('earrings.webp'),
    focus: '50% 68%',
    motif: 'Gopuram',
    specs: [
      ['Emeralds', '14 ct, 8 drops'],
      ['Gold', '22K · 38 g'],
      ['Drop', '62 mm'],
    ],
    price: 186000,
  },
  {
    id: 'sannidhi-haram',
    index: '02',
    eyebrow: 'Long necklace',
    name: ['Sannidhi', 'Haram'],
    material: '22K antique gold, rubies & emerald beads',
    description:
      'A sanctum-shrine pendant set within a frieze of nakshi vines, falling in a cascade of emerald beads and ruby-set lotus drops.',
    image: media('necklace.webp'),
    focus: '50% 60%',
    motif: 'Sanctum',
    specs: [
      ['Length', '18 + 3 in'],
      ['Gold', '22K · 96 g'],
      ['Stones', 'Ruby & emerald'],
    ],
    price: 624000,
  },
  {
    id: 'padma-ring',
    index: '03',
    eyebrow: 'Cocktail ring',
    name: ['Padma', 'Ring'],
    material: '22K gold, emerald cabochon & kemp stones',
    description:
      'An open lotus of beaded petals around a single emerald cabochon — sized to the finger and finished by hand on both sides.',
    image: media('ring.webp'),
    focus: '50% 45%',
    motif: 'Lotus',
    specs: [
      ['Centre', 'Emerald, 0.9 ct'],
      ['Gold', '22K · 9 g'],
      ['Face', '24 mm'],
    ],
    price: 92000,
  },
  {
    id: 'devi-kada',
    index: '04',
    eyebrow: 'Bangle bracelets',
    name: ['Devi', 'Kada'],
    material: '22K antique gold & ruby-set medallions',
    description:
      'A pair of hinged bracelets carrying a procession of goddess medallions, each ringed in beaded gold and set with ruby between.',
    image: media('bracelet.webp'),
    focus: '35% 50%',
    motif: 'Devi',
    specs: [
      ['Medallions', '5 per bangle'],
      ['Gold', '22K · 54 g'],
      ['Inner Ø', '58 / 62 mm'],
    ],
    price: 298000,
  },
  {
    id: 'oddiyanam-belt',
    index: '05',
    eyebrow: 'Bridal waist belt',
    name: ['Oddiyanam', 'Belt'],
    material: '22K antique gold & south-sea pearl drops',
    description:
      'A hip belt of seated deities under a central shrine arch, finished with a hem of pearl drops that sway with every step.',
    image: media('belt.webp'),
    focus: '50% 58%',
    motif: 'Oddiyanam',
    specs: [
      ['Deities', '9 panels'],
      ['Gold', '22K · 142 g'],
      ['Waist', 'Adjustable 26–34 in'],
    ],
    price: 842000,
  },
];

export const outro = {
  line1: 'Five jewels.',
  line2: ['One ', 'heirloom.'],
};

export const closing = {
  eyebrow: 'The complete bridal set',
  title: ['Take the whole', 'temple'],
  body: 'Earrings, haram, ring, kada and oddiyanam — cast in one pour of 22K gold and hand-finished in the atelier so every motif answers the next. Delivered in a single teak case.',
  setNote: 'Set of five',
};

export const footer = {
  columns: [
    ['Shop', ['The Temple Collection', 'Earrings', 'Necklaces', 'Rings', 'Bangles', 'Waist belts']],
    ['Atelier', ['Our artisans', 'Bespoke', 'Care & repairs', 'Book a viewing']],
    ['House', ['Journal', 'Stockists', 'Contact', 'Careers']],
  ] as [string, string[]][],
  concept: 'SVARNA is a concept brand made for a design study. Pieces, prices and imagery are fictional.',
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 0}).format(n);
