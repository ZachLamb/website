import type { Messages } from '@/lib/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { services } from '@/data/services';

/**
 * How I lead: the statement and the four practices in one reading column.
 * The practices are a ruled list, not a card grid, so the section reads top
 * to bottom like the rest of the page.
 */
export function About({ messages }: { messages: Messages }) {
  const statement = messages.about.body[0] ?? '';
  // Years and industries stay here; the backlog figure gets its own band
  // further down and the certification sits with the credentials.
  const [years, industries] = messages.about.stats;

  return (
    <Section id="about" surface="paper" after="paper">
      <div className="max-w-3xl">
        <SectionHeading sectionId="about">{messages.about.heading}</SectionHeading>

        <Reveal className="mt-8">
          <p className="text-ink text-xl leading-relaxed sm:text-2xl">{statement}</p>
          {years && industries && (
            <p className="text-ink-soft mt-4 text-base">
              <span className="text-blaze font-semibold">{years.value}</span> {years.label}
              <span aria-hidden="true"> · </span>
              <span className="text-blaze font-semibold">{industries.value}</span>{' '}
              {industries.label}
            </p>
          )}
        </Reveal>

        <Reveal className="mt-12">
          <h3 className="text-ink text-lg font-semibold">{messages.sections.services}</h3>
          <dl className="divide-contour/40 border-contour/40 mt-4 divide-y border-y">
            {services.map((service) => (
              <div
                key={service.id}
                className="grid grid-cols-1 gap-x-8 gap-y-1 py-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
              >
                <dt className="text-ink font-semibold">{service.title}</dt>
                <dd className="text-ink-soft leading-relaxed">{service.description}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <p className="text-ink-soft border-contour/50 mt-10 border-l-2 pl-4 text-base italic">
          {messages.about.personalNote}
        </p>
      </div>
    </Section>
  );
}
