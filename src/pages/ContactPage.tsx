import { Contact } from '@/components/sections/Contact';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function ContactPage() {
  return (
    <SubpageShell
      route="/contact"
      title={`Contact & Off-Duty — ${person.name}`}
      description="Get in touch about AI engineering opportunities, collaborations, or a shared curiosity."
      desktopBreadcrumbLabel="Contact · Neptune"
      defaultTint={0.05}
      defaultCalm={1}
      nextRoute={{
        to: '/',
        prefix: 'Return to origin',
        label: 'Back to Home Overview',
      }}
    >
      <Contact />
    </SubpageShell>
  );
}
