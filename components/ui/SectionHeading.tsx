import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
  /** When set, the title is an anchor to this section id (shareable link). */
  sectionId?: string;
  /** Set on the night surface. */
  onNight?: boolean;
}

/**
 * A section title in the poster's display face. No eyebrow, kicker or
 * number above it: the title alone names the section.
 */
export function SectionHeading({
  children,
  as: Tag = 'h2',
  className,
  sectionId,
  onNight = false,
}: SectionHeadingProps) {
  return (
    <Tag
      id={sectionId ? `${sectionId}-heading` : undefined}
      className={cn(
        // The size follows the column width on phones so the longest single
        // word ("Raccomandazioni", "Qualifikationen") never splits mid-word.
        'font-display text-[clamp(2.25rem,13vw-0.375rem,3.75rem)] leading-[0.88] font-black tracking-tight text-balance break-words uppercase sm:text-7xl lg:text-8xl',
        onNight ? 'text-paper' : 'text-ink',
        className,
      )}
    >
      {sectionId != null ? (
        <a
          href={`#${sectionId}`}
          className={cn(
            'rounded-sm no-underline transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
            onNight
              ? 'hover:text-blaze-bright focus-visible:ring-blaze-bright focus-visible:ring-offset-night'
              : 'hover:text-blaze focus-visible:ring-blaze focus-visible:ring-offset-paper',
          )}
        >
          {children}
        </a>
      ) : (
        children
      )}
    </Tag>
  );
}
