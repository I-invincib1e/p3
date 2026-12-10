import { WorkflowPlayground } from '@/components/sections/WorkflowPlayground';
import { LiquidGateway } from '@/components/sections/LiquidGateway';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

export function WorkflowsPage() {
  return (
    <SubpageShell
      title={`AI Workflows & Live Shader — ${person.name}`}
      description="Interactive AI voice and automation pipeline simulator paired with the live Liquid Matter GPU shader."
      index="04"
      label="AI Workflows & Lab Gateway · Uranus & Saturn"
      defaultTint={0.6}
      defaultCalm={0.25}
      nextRoute={{
        to: '/contact',
        eyebrow: 'Next chapter · Neptune',
        label: 'Off-Duty & Open Signal',
      }}
    >
      <WorkflowPlayground />
      <LiquidGateway />
    </SubpageShell>
  );
}
