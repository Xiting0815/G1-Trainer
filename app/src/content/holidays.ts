/* Schulferien Hessen 2027 (Herbst laut Kultusministerium noch unbestätigt) */
export const HOLIDAYS_2027: { from: string; to: string; name: string }[] = [
  { from: '2027-03-22', to: '2027-04-02', name: 'Osterferien' },
  { from: '2027-06-28', to: '2027-08-06', name: 'Sommerferien' },
  { from: '2027-10-04', to: '2027-10-16', name: 'Herbstferien (unbestätigt)' },
  { from: '2027-12-23', to: '2028-01-08', name: 'Weihnachtsferien' },
];

/* Schulferien Hessen 2028 (Stand Dez. 2026, noch nicht amtlich bestätigt; Ostern laut einer Quelle 08.–19.04.) */
export const HOLIDAYS_2028: { from: string; to: string; name: string }[] = [
  { from: '2028-04-03', to: '2028-04-14', name: 'Osterferien (unbestätigt)' },
  { from: '2028-07-03', to: '2028-08-11', name: 'Sommerferien' },
  { from: '2028-10-09', to: '2028-10-20', name: 'Herbstferien' },
  { from: '2028-12-27', to: '2029-01-12', name: 'Weihnachtsferien' },
];
export const HOLIDAYS = [...HOLIDAYS_2027, ...HOLIDAYS_2028];
