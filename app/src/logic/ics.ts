/* Kalendertermin (RFC 5545) für einen Spieltag */
import type { Matchday } from '../state/types';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** Zeilen auf 75 Oktette falten (vereinfachend: Zeichen) */
const fold = (l: string) => { const out: string[] = []; let s = l; while (s.length > 75) { out.push(s.slice(0, 75)); s = ' ' + s.slice(75); } out.push(s); return out.join('\r\n'); };
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function matchdayIcs(md: Matchday, now = new Date()): string {
  const day = md.date.replace(/-/g, ''), [h, m] = md.time.split(':').map(Number);
  const endH = Math.min(23, h + 3);
  const pad = (n: number) => String(n).padStart(2, '0');
  const desc = [md.meet && 'Treffpunkt: ' + md.meet, md.organizer && 'Veranstalter: ' + md.organizer].filter(Boolean).join('\n');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//G1 Trainer//Spieltag//DE', 'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Berlin',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:' + md.id, 'DTSTAMP:' + stamp(now),
    `DTSTART;TZID=Europe/Berlin:${day}T${pad(h)}${pad(m)}00`, `DTEND;TZID=Europe/Berlin:${day}T${pad(endH)}${pad(m)}00`,
    'SUMMARY:' + esc('Spielfest G1' + (md.place ? ' – ' + md.place : '')),
    md.place && 'LOCATION:' + esc(md.place), desc && 'DESCRIPTION:' + esc(desc),
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean) as string[];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** .ics teilen (iPhone-App: Teilen-Blatt mit „Zum Kalender“), sonst herunterladen */
type ShareNav = { canShare?: (d: { files: File[] }) => boolean; share?: (d: { files: File[]; title?: string }) => Promise<void> };
export async function shareIcs(md: Matchday, nav: ShareNav = navigator as unknown as ShareNav, fallback: (md: Matchday) => void = downloadIcs): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const name = `spielfest-${md.date}.ics`;
  try {
    const file = new File([matchdayIcs(md)], name, { type: 'text/calendar' });
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], title: 'Spielfest G1' }); return 'shared'; } catch (e) { if ((e as Error)?.name === 'AbortError') return 'cancelled'; }
    }
  } catch { /* File nicht verfügbar → herunterladen */ }
  fallback(md);
  return 'downloaded';
}

/** .ics-Datei herunterladen */
export function downloadIcs(md: Matchday) {
  const url = URL.createObjectURL(new Blob([matchdayIcs(md)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `spielfest-${md.date}.ics`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
