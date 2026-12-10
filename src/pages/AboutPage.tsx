import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function AboutPage() {
  return (
    <SubpageShell
      route="/about"
      title={`About & Experience — ${person.name}`}
      description="Biography, BAMU MCA credentials, engineering principles, and career timeline."
      desktopBreadcrumbLabel="About & Experience · Mercury & Earth"
      defaultTint={0.14}
      nextRoute={{
        to: '/work',
        label: 'Work & Technical Stack',
      }}
    >
      <About />
      <Experience />
      <a href="/lab/mental-os" className="relative mx-5 inline-flex min-h-[44px] items-center py-8 text-platinum">Explore the playful side of my interests in Mental OS →</a>
    </SubpageShell>
  );
}
