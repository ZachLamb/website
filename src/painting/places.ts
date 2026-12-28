export type Shape = 'wide' | 'upright';
export type PlaceId = 'avalanche-lake' | 'columbine-lake' | 'enchantments' | 'fitz-roy';

/** Which part of each picture stays in view is in global.css, shared by the stills and the engine. */
export type Place = { id: PlaceId; name: string; effectsOff: string[]; effectsOn: string[] };

/** Every painting on its own, filling the window. */
export const PLACES_SITE = 'https://places.snacks-account.workers.dev';

// All have calm water or ground at the lower left, where the name goes.
export const places: readonly Place[] = [
  {
    id: 'avalanche-lake',
    name: 'Avalanche Lake',
    effectsOff: ['snow', 'fallingLeaves', 'birds', 'fireflies', 'sunbeams'],
    effectsOn: ['stars'],
  },
  {
    id: 'columbine-lake',
    name: 'Columbine Lake',
    effectsOff: ['snow', 'fallingLeaves', 'birds', 'fireflies', 'breeze', 'sunbeams', 'dawnMist'],
    effectsOn: ['stars', 'cloudShadows'],
  },
  {
    id: 'enchantments',
    name: 'The Enchantments',
    effectsOff: ['snow', 'fallingLeaves', 'birds', 'fireflies', 'sunbeams'],
    effectsOn: ['stars'],
  },
  {
    id: 'fitz-roy',
    name: 'Fitz Roy',
    effectsOff: ['snow', 'fallingLeaves', 'birds', 'fireflies', 'breeze', 'sunbeams'],
    effectsOn: ['stars'],
  },
];
