import { Contact } from '@/components/sections/Contact';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function ContactPage() {
  return (
    <SubpageShell
      title={`Contact & Off-Duty — ${person.name}`}
      description="Direct channels, quick project brief composer, availability, and off-duty curiosities."
      index="06"
      label="Contact · Neptune"
      defaultTint={0.05}
      defaultCalm={1}
      nextRoute={{
        to: '/',
        eyebrow: 'Return to origin · Sol',
        label: 'Back to Home Overview',
      }}
    >
      <Contact />
    </SubpageShell>
  );
}
