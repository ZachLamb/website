export type Shape = 'wide' | 'upright';
export type PlaceId = 'columbine-lake' | 'enchantments' | 'fitz-roy';

/** Which part of each picture stays in view is in global.css, shared by the stills and the engine. */
export type Place = { id: PlaceId; name: string; effectsOff: string[]; effectsOn: string[] };

// All three have calm water or ground at the lower left, where the name goes.
export const places: readonly Place[] = [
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
