import { useEffect, useState } from 'react';

export type StudioClockSnapshot = {
  /** 24-hour HH:MM:SS formatted in Asia/Kolkata (IST) */
  time: string;
  /** Short timezone badge */
  zone: 'IST';
  /** Studio city label */
  city: string;
  /** Fixed UTC offset string */
  offset: '+05:30';
};

const STUDIO_TIME_ZONE = 'Asia/Kolkata';
const STUDIO_CITY = 'Sambhajinagar, IN';

const istFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: STUDIO_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/**
 * Deterministically formats a Date into Indian Standard Time (Asia/Kolkata).
 * Normalizes rare ICU midnight "24:00:00" edge cases to "00:00:00".
 */
export function formatStudioClock(date: Date = new Date()): StudioClockSnapshot {
  const raw = istFormatter.format(date);
  const time = raw.startsWith('24:') ? `00:${raw.slice(3)}` : raw;
  return {
    time,
    zone: 'IST',
    city: STUDIO_CITY,
    offset: '+05:30',
  };
}

/**
 * Lightweight 1-second studio clock hook (zero rAF loops).
 */
export function useStudioClock(intervalMs = 1000): StudioClockSnapshot {
  const [snapshot, setSnapshot] = useState<StudioClockSnapshot>(() => formatStudioClock());

  useEffect(() => {
    setSnapshot(formatStudioClock());
    const id = window.setInterval(() => {
      setSnapshot(formatStudioClock());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return snapshot;
}
