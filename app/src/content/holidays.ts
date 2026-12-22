/* Schulferien Hessen laut Kultusministerium (kultus.hessen.de, Ferientermine; erster und letzter Ferientag) */
export const HOLIDAYS_2027: { from: string; to: string; name: string }[] = [
  { from: '2026-12-23', to: '2027-01-12', name: 'Weihnachtsferien' },
  { from: '2027-03-22', to: '2027-04-02', name: 'Osterferien' },
  { from: '2027-06-28', to: '2027-08-06', name: 'Sommerferien' },
  { from: '2027-10-04', to: '2027-10-16', name: 'Herbstferien' },
  { from: '2027-12-23', to: '2028-01-11', name: 'Weihnachtsferien' },
];

/* Schulferien Hessen 2028 laut Kultusministerium */
export const HOLIDAYS_2028: { from: string; to: string; name: string }[] = [
  { from: '2028-04-03', to: '2028-04-14', name: 'Osterferien' },
  { from: '2028-07-03', to: '2028-08-11', name: 'Sommerferien' },
  { from: '2028-10-09', to: '2028-10-20', name: 'Herbstferien' },
  { from: '2028-12-27', to: '2029-01-12', name: 'Weihnachtsferien' },
];
export const HOLIDAYS = [...HOLIDAYS_2027, ...HOLIDAYS_2028];
