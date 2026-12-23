import type { Messages } from '@/lib/i18n';
import { Section } from '@/components/ui/Section';
import { TrailMap } from '@/components/ui/TrailMap';
import { waypoints } from '@/lib/waypoints';

/**
 * A full-width map plate halfway down the page: the change of scale between
 * the reading sections, and an index of where each one is.
 */
export function Interlude({ messages }: { messages: Messages }) {
  const stops = waypoints.map((w) => ({ id: w.id, href: w.href, label: messages.nav[w.key] }));

  return (
    <Section id="trail" surface="meadow" after="night">
      <h2 id="trail-heading" className="sr-only">
        {messages.interlude.heading}
      </h2>
      <TrailMap
        stops={stops}
        title={messages.hero.mapTitle}
        legendLabel={messages.hero.mapLegend}
        className="mx-auto max-w-4xl"
      />
    </Section>
  );
}
