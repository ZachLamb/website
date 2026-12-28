interface SiteLinks {
  resume?: string;
}

interface SiteConfigShape {
  name: string;
  title: string;
  description: string;
  url: string;
  links: SiteLinks;
}

export const siteConfig = {
  name: 'Zach Lamb',
  title: 'Lead UI Developer',
  description:
    'Lead UI Developer at Circadence, where my team builds the interface for RangeGPT, an AI platform that simulates real cyberattacks on live hardware. I also ship full-stack features in React and TypeScript.',
  url: 'https://zachlamb.io',
  links: {
    resume: '/zach-lamb-resume.pdf',
  },
} as const satisfies SiteConfigShape;

export type SiteConfig = typeof siteConfig;

/** The address visitors see: in the contact section, the footer and the privacy policy. */
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'you@zachlamb.io';
