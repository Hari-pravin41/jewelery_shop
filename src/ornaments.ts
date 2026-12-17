import {products, type Product} from './content';

/** Client's WhatsApp number with country code, digits only, e.g. '919876543210'. */
export const whatsapp = '';

/**
 * ADD NEW ORNAMENTS HERE. Put the photo in public/media/, copy the block below
 * into the list, remove the // marks and change the details.
 * New pieces appear in the shop and booking pages (not in the scroll film).
 */
export const newOrnaments: (Product & {type: string})[] = [
  // {
  //   id: 'lakshmi-vanki', type: 'Armlets', index: '06', eyebrow: 'Armlet',
  //   name: ['Lakshmi', 'Vanki'], material: '22K antique gold',
  //   description: 'Describe the piece here.',
  //   image: '/media/vanki.webp', focus: '50% 50%', motif: 'Lakshmi',
  //   specs: [['Gold', '22K · 30 g']], price: 150000,
  // },
];

const types = ['Earrings', 'Necklaces', 'Rings', 'Bangles', 'Waist belts'];
export const catalog = [...products.map((p, i) => ({...p, type: types[i] ?? 'Other'})), ...newOrnaments];
