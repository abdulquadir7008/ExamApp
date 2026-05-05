import { formatCooldownDuration, formatLocal, formatUtc } from '../utils/dateUtils';

describe('dateUtils', () => {
  describe('formatCooldownDuration', () => {
    it('returns "No cooldown" for 0 minutes', () => {
      expect(formatCooldownDuration(0)).toBe('No cooldown');
    });

    it('returns minutes-only for < 60 minutes', () => {
      expect(formatCooldownDuration(30)).toBe('30m');
    });

    it('returns hours-only for exact hours', () => {
      expect(formatCooldownDuration(120)).toBe('2h');
    });

    it('returns combined hours and minutes', () => {
      expect(formatCooldownDuration(90)).toBe('1h 30m');
    });

    it('handles 1 year (525600 minutes)', () => {
      expect(formatCooldownDuration(525600)).toBe('8760h');
    });
  });

  describe('formatUtc', () => {
    it('returns dash for null', () => {
      expect(formatUtc(null)).toBe('—');
    });

    it('returns dash for undefined', () => {
      expect(formatUtc(undefined)).toBe('—');
    });

    it('formats a valid ISO date string', () => {
      const result = formatUtc('2024-03-15T10:30:00+00:00');
      expect(result).toContain('UTC');
      expect(result).toContain('2024');
    });
  });

  describe('formatLocal', () => {
    it('returns dash for null', () => {
      expect(formatLocal(null)).toBe('—');
    });

    it('formats a valid ISO date string', () => {
      const result = formatLocal('2024-03-15T10:30:00Z');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
  });
});
