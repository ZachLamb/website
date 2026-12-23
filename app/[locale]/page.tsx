import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Projects } from '@/components/sections/Projects';
import { Endorsements } from '@/components/sections/Endorsements';
import { Skills } from '@/components/sections/Skills';
import { Services } from '@/components/sections/Services';
import { Education } from '@/components/sections/Education';
import { Contact } from '@/components/sections/Contact';
import { getMessages, type Locale } from '@/lib/i18n';

// Each section draws its own top edge (see the `after` prop on Section), so
// there are no separate divider elements between them. Projects renders
// nothing until a project is published.
//
// Hero, About, Services, Projects and Skills are server components: they get
// their copy as props, so their markup ships as HTML with no client code.
// app/[locale]/layout.tsx has already rejected unknown locales.
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(locale as Locale);
  return (
    <>
      <Hero locale={locale as Locale} messages={messages} />
      <About messages={messages} />
      <Services messages={messages} />
      <Experience />
      <Projects messages={messages} />
      <Endorsements />
      <Skills messages={messages} />
      <Education />
      <Contact />
    </>
  );
}
