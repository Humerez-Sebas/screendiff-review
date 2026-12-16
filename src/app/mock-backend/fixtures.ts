import type { LayoutElement } from '../interfaces/layout-element';
import type { Recommendation } from '../interfaces/recommendation';
import type { ScreenGroup } from '../interfaces/screen-group';

/** Invented data: a fictional checkout page. Nothing here comes from a real product. */
const BASELINE: readonly LayoutElement[] = [
  { height: 8, id: 'header', label: 'Header', text: 'Logo and cart', width: 90, x: 5, y: 4 },
  { height: 34, id: 'hero', label: 'Hero image', text: 'Product photo', width: 55, x: 5, y: 16 },
  { height: 8, id: 'title', label: 'Title', text: 'Wireless headphones', width: 31, x: 64, y: 16 },
  { height: 6, id: 'subtitle', label: 'Subtitle', text: 'Free shipping', width: 31, x: 64, y: 27 },
  { height: 7, id: 'price', label: 'Price', text: '$129.00', width: 15, x: 64, y: 36 },
  { height: 8, id: 'buy', label: 'Buy button', text: 'Buy now', width: 24, x: 64, y: 46 },
  { height: 8, id: 'trust', label: 'Trust badges', text: '3 badges', width: 40, x: 5, y: 56 },
  { height: 8, id: 'footer', label: 'Footer', text: 'Help and returns', width: 90, x: 5, y: 86 },
];

type Patch = Readonly<Record<string, Partial<LayoutElement>>>;

function derive(patch: Patch, removed: readonly string[]): readonly LayoutElement[] {
  return BASELINE.filter((element) => !removed.includes(element.id)).map((element) => ({
    ...element,
    ...patch[element.id],
  }));
}

const PROMO: LayoutElement = {
  height: 8,
  id: 'promo',
  label: 'Promo banner',
  text: '10% off today',
  width: 45,
  x: 50,
  y: 56,
};

export const CHECKOUT_GROUP: ScreenGroup = {
  baseline: { elements: BASELINE, id: 'v1', label: 'v1' },
  id: 'checkout',
  name: 'Checkout page',
  versions: [
    {
      elements: [
        ...derive({ buy: { y: 68 }, subtitle: { text: 'Free 2-day shipping' } }, ['trust']),
        PROMO,
      ],
      id: 'v2',
      label: 'v2',
    },
    { elements: derive({ price: { text: '$119.00' } }, ['footer']), id: 'v3', label: 'v3' },
  ],
};

export const RECOMMENDATIONS: Readonly<Record<string, Recommendation>> = {
  v2: {
    confidence: 'high',
    decision: 'approve',
    summary: 'The differences look intentional and low impact.',
  },
  v3: {
    confidence: 'medium',
    decision: 'approve',
    summary: 'A price update and a missing footer. Both look like planned content changes.',
  },
};
