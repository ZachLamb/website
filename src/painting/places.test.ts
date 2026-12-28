import { readdirSync, readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { places } from './places';

describe('places', () => {
  it.each(places.flatMap((p) => ['wide', 'upright'].map((shape) => [p.id, shape])))(
    '%s has a %s picture the engine can read',
    (id, shape) => {
      const scene = brotliDecompressSync(readFileSync(`src/assets/places/${id}-${shape}.scene.br`));
      expect(scene.subarray(0, 4).toString()).toBe('CYC5');
    },
  );

  it('ships these places and no others', () => {
    const ids = places.map((p) => p.id);
    for (const file of readdirSync('src/assets/places').filter((name) => !name.startsWith('.'))) {
      expect(file.replace(/-(wide|upright)(-(day|night)\.jpg|\.scene\.br)$/, '')).toBeOneOf(ids);
    }
  });
});
