import type { Season } from '../state/types';
/* Vollständig in Task 15 */
export function defaultSeason(): Season {
  return { start: '2027-01-04', phases: [], blocks: [], holidays: [] };
}
/** Stub bis Task 15 */
export function seasonFocus(_s: Season, _day: string): import('../state/types').TechArea | null { return null; }
