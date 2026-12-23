import { ArrowRight } from 'lucide-react';
import type { Messages } from '@/lib/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { hasPublishedProjects } from '@/data/projects';

/** The backlog figures from the Circadence role (data/experience.ts). */
const BEFORE = 409;
const AFTER = 10;

/**
 * The page's one big-number moment: the backlog before and after, as a
 * matched pair at one scale so the drop reads at a glance.
 */
export function Proof({ messages }: { messages: Messages }) {
  const { proof } = messages;
  const figure =
    'font-display block text-[clamp(5rem,24vw,13rem)] leading-[0.8] font-black tracking-tight tabular-nums';

  return (
    // Selected Work (meadow) sits above this band once a project is published.
    <Section id="proof" surface="night" after={hasPublishedProjects ? 'meadow' : 'paper'}>
      <SectionHeading sectionId="proof" onNight>
        {proof.heading}
      </SectionHeading>

      <Reveal className="mt-10 sm:mt-14">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3 sm:gap-10">
          <p className="min-w-0">
            <span className={`${figure} text-paper/55`}>{BEFORE}</span>
            <span className="text-stone mt-3 block text-base sm:text-lg">{proof.before}</span>
          </p>
          <ArrowRight
            aria-hidden="true"
            className="text-blaze-bright mb-12 h-8 w-8 sm:mb-16 sm:h-12 sm:w-12"
          />
          <p className="min-w-0">
            <span className={`${figure} text-blaze-bright`}>{AFTER}</span>
            <span className="text-paper mt-3 block text-base sm:text-lg">{proof.after}</span>
          </p>
        </div>
        <p className="text-paper/90 mt-10 max-w-2xl text-lg leading-relaxed">{proof.caption}</p>
      </Reveal>
    </Section>
  );
}
