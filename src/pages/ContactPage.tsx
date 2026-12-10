import { Contact } from '@/components/sections/Contact';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function ContactPage() {
  return (
    <SubpageShell
      route="/contact"
      title={`Contact & Off-Duty — ${person.name}`}
      description="Direct channels, quick project brief composer, availability, and off-duty curiosities."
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
