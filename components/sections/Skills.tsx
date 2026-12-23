import type { Messages } from '@/lib/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { skillCategories } from '@/data/skills';
import { Credentials } from '@/components/sections/Education';
import { cn } from '@/lib/utils';

type Tier = 'primary' | 'working' | 'emerging';

const tierOf = (years: number): Tier =>
  years >= 5 ? 'primary' : years <= 1 ? 'emerging' : 'working';

const chipClass: Record<Tier, string> = {
  primary: 'border-blaze/70 bg-blaze/10 text-ink font-medium',
  working: 'border-contour/60 text-ink',
  emerging: 'border-contour/50 text-ink-soft border-dashed',
};

/** Key to the three chip styles. Symbols and numbers only, so it needs no
    translation. */
const legend: { tier: Tier; label: string }[] = [
  { tier: 'primary', label: '5y+' },
  { tier: 'working', label: '2–4y' },
  { tier: 'emerging', label: '≤1y' },
];

export function Skills({ messages }: { messages: Messages }) {
  return (
    <Section id="skills" surface="paper" after="meadow">
      <SectionHeading sectionId="skills">{messages.sections.skills}</SectionHeading>

      <p className="text-ink-soft mt-4 max-w-2xl text-lg">{messages.skills.intro}</p>

      <ul
        aria-hidden="true"
        data-skill-legend
        className="text-ink-soft mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm tabular-nums"
      >
        {legend.map(({ tier, label }) => (
          <li key={tier} className="flex items-center gap-2">
            <span className={cn('h-3.5 w-6 rounded-sm border', chipClass[tier])} />
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
        {skillCategories.map((category, i) => (
          <Reveal key={category.id} delay={i * 0.05}>
            <h3 className="text-ink flex items-center gap-3 text-base font-semibold">
              <span className="min-w-0 break-words">{category.name}</span>
              <span aria-hidden="true" className="bg-contour/40 h-px flex-1" />
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <li
                  key={skill.name}
                  data-tier={tierOf(skill.years)}
                  className={cn(
                    'flex items-baseline gap-2 rounded-sm border px-2.5 py-1.5 text-sm',
                    chipClass[tierOf(skill.years)],
                  )}
                >
                  {skill.name}
                  <span className="text-xs tabular-nums opacity-75">{skill.years}y</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <Credentials />
    </Section>
  );
}
