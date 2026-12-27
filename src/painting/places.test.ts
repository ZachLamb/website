import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { places } from './places';

describe('places', () => {
  it.each(places.flatMap((p) => ['wide', 'upright'].map((shape) => [p.id, shape])))(
    '%s has a %s picture the engine can read',
    (id, shape) => {
      const scene = gunzipSync(readFileSync(`public/places/${id}/${shape}.cycz`));
      expect(scene.subarray(0, 4).toString()).toBe('CYC5');
    },
  );

  it('ships these places and no others', () => {
    const ids = places.map((p) => p.id);
    expect(
      readdirSync('public/places')
        .filter((name) => !name.startsWith('.'))
        .sort(),
    ).toEqual(ids);
    for (const still of readdirSync('src/assets/places').filter((name) => !name.startsWith('.'))) {
      expect(still.replace(/-(wide|upright)-(day|night)\.jpg$/, '')).toBeOneOf(ids);
    }
  });
});
