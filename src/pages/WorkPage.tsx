import { Projects } from '@/components/sections/Projects';
import { Arsenal } from '@/components/sections/Arsenal';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function WorkPage() {
  return (
    <SubpageShell
      route="/work"
      title={`Work & Technical Stack — ${person.name}`}
      description="Selected AI, SaaS, Shopify, and GPU case studies, GitHub repositories, and interactive skill constellation."
      desktopBreadcrumbLabel="Work & Stack · Mars & Jupiter"
      defaultTint={0.35}
      nextRoute={{
        to: '/workflows',
        label: 'AI Workflows & Live Shader',
      }}
    >
      <Projects />
      <Arsenal />
    </SubpageShell>
  );
}
