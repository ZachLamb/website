'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { useLocaleContext } from '@/components/providers/LocaleProvider';
import { experiences } from '@/data/experience';
import { cn } from '@/lib/utils';

type Entry = (typeof experiences)[number];

/**
 * One row of the index: dates, role, company and the headline outcome. The
 * rest of the bullets and the stack sit behind a native disclosure, so the
 * whole history scans in one screen and opens without any script.
 */
function IndexRow({ entry, detailsLabel }: { entry: Entry; detailsLabel: string }) {
  // A freelance stint has no separate employer, so company === position;
  // printing both would just repeat the line.
  const showCompany = entry.company !== entry.position;
  const [outcome, ...rest] = entry.description;
  const hasDetails = rest.length > 0 || entry.techStack.length > 0;

  return (
    <li
      className="grid grid-cols-1 gap-x-8 gap-y-2 py-6 sm:grid-cols-[10rem_minmax(0,1fr)]"
      data-testid={`experience-card-${entry.id}`}
    >
      <p className="text-ink-soft text-sm tabular-nums sm:pt-1.5">
        {entry.startDate}
        <span aria-hidden="true"> – </span>
        <span className="sr-only"> to </span>
        {entry.endDate}
      </p>
      <article className="min-w-0">
        <h3 className="text-ink text-xl leading-tight font-semibold sm:text-2xl">
          {entry.position}
        </h3>
        {showCompany && <p className="text-blaze mt-1 font-medium">{entry.company}</p>}
        {outcome && <p className="text-ink mt-3 leading-relaxed">{outcome}</p>}

        {hasDetails && (
          <details className="group mt-2">
            <summary className="text-blaze hover:text-ink focus-visible:ring-blaze -ml-2 inline-flex min-h-11 cursor-pointer touch-manipulation list-none items-center gap-1 rounded-sm px-2 font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              {detailsLabel}
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            {rest.length > 0 && (
              <ul className="text-ink-soft marker:text-blaze mt-2 list-outside list-disc space-y-2 pl-5 leading-relaxed">
                {rest.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {entry.techStack.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {entry.techStack.map((tech) => (
                  <li key={tech}>
                    <Badge>{tech}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </details>
        )}
      </article>
    </li>
  );
}

function Index({ entries, detailsLabel }: { entries: Entry[]; detailsLabel: string }) {
  return (
    <ol className="divide-contour/40 border-contour/40 divide-y border-y">
      {entries.map((entry) => (
        <IndexRow key={entry.id} entry={entry} detailsLabel={detailsLabel} />
      ))}
    </ol>
  );
}

export function Experience() {
  const { messages } = useLocaleContext();
  const [showHistory, setShowHistory] = useState(false);
  const historyId = useId();

  const featured = experiences.filter((e) => e.featured);
  const older = experiences.filter((e) => !e.featured);
  const olderDateRange =
    older.length > 0
      ? `${older[older.length - 1].startDate.split(' ')[1]}–${older[0].endDate === 'Present' ? 'Present' : older[0].endDate.split(' ')[1]}`
      : '';

  return (
    <Section id="experience" surface="paper" after="meadow">
      <SectionHeading sectionId="experience">{messages.sections.experience}</SectionHeading>

      <Reveal className="mt-8 md:mt-10">
        <Index entries={featured} detailsLabel={messages.experience.details} />
      </Reveal>

      <p className="text-ink-soft mt-4 text-sm italic">{messages.experience.tenureNote}</p>

      {older.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            aria-expanded={showHistory}
            aria-controls={historyId}
            className="border-blaze/60 text-ink hover:border-blaze hover:bg-paper-raised focus-visible:ring-blaze flex min-h-14 w-full touch-manipulation items-center justify-between gap-4 rounded-md border border-dashed px-5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <span className="min-w-0">
              <span className="block font-medium">
                {showHistory
                  ? messages.experience.hideHistory
                  : messages.experience.viewFullHistory}
              </span>
              <span className="text-ink-soft mt-0.5 block text-sm">
                {older.length} {messages.experience.earlierRoles} · {olderDateRange}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'text-blaze h-5 w-5 shrink-0 transition-transform duration-200',
                showHistory && 'rotate-180',
              )}
            />
          </button>

          {/* The earlier roles open below the button, so opening or closing
              them never moves what the reader is looking at. */}
          <div id={historyId}>
            {showHistory && (
              <div className="mt-5">
                <Index entries={older} detailsLabel={messages.experience.details} />
              </div>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}
