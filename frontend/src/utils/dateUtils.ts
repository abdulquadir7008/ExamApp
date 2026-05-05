import { format, parseISO } from 'date-fns';

/** Formats an ISO date string in UTC (for admin views). */
export const formatUtc = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return format(d, "yyyy-MM-dd HH:mm:ss") + ' UTC';
  } catch {
    return iso;
  }
};

/** Formats an ISO date string in the browser local timezone (student views). */
export const formatLocal = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  try {
    return format(parseISO(iso), 'PPpp');
  } catch {
    return iso;
  }
};

/** Formats cooldown end time in local timezone. */
export const formatCooldownTime = (iso: string): string => {
  try {
    return format(parseISO(iso), 'PPpp');
  } catch {
    return iso;
  }
};

/** Converts cooldown minutes to a human-readable string. */
export const formatCooldownDuration = (minutes: number): string => {
  if (minutes === 0) return 'No cooldown';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};
