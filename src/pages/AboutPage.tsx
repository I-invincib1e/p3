import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function AboutPage() {
  return (
    <SubpageShell
      title={`About & Experience — ${person.name}`}
      description="Biography, BAMU MCA credentials, engineering principles, and career timeline."
      index="03"
      label="About & Experience · Mercury & Earth"
      defaultTint={0.14}
      nextRoute={{
        to: '/work',
        eyebrow: 'Next chapter · Mars & Jupiter',
        label: 'Work & Technical Stack',
      }}
    >
      <About />
      <Experience />
    </SubpageShell>
  );
}
