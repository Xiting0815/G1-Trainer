import type { Season } from '../state/types';
/* Vollständig in Task 15 */
export function defaultSeason(): Season {
  return { start: '2027-01-04', phases: [], blocks: [], holidays: [] };
}
