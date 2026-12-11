import { useStudioClock } from '@/lib/studioClock';

type StudioClockProps = {
  showCity?: boolean;
  className?: string;
};

/**
 * Quiet editorial local studio clock (IST / Asia/Kolkata).
 * Uses tabular numerals and a single 1-second interval (zero rAF).
 */
export function StudioClock({ showCity = false, className = '' }: StudioClockProps) {
  const { time, zone, city } = useStudioClock();

  return (
    <span
      className={`inline-flex items-baseline gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-muted ${className}`}
      aria-label={`Local studio time in ${city}: ${time} ${zone}`}
      title={`${city} (${zone}, UTC+05:30)`}
    >
      {showCity && <span className="hidden text-platinum-dim sm:inline">{city}</span>}
      {showCity && (
        <span aria-hidden="true" className="hidden text-white/20 sm:inline">
          ·
        </span>
      )}
      <time dateTime={time} className="tabular-nums text-platinum">
        {time}
      </time>
      <span className="text-platinum-dim">{zone}</span>
    </span>
  );
}
