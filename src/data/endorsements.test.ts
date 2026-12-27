import { endorsements } from './endorsements';

describe('endorsements', () => {
  it('should lead with words that are in the quote', () => {
    endorsements.forEach(({ lead, quote }) => expect(quote).toContain(lead));
  });
});
