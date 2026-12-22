/* Teilen: fertiger Text für die Eltern-Gruppe */
import type { Kid, Matchday, State } from '../state/types';
import { firstName, fmtDay } from './plan';

export const FAIR_PLAY = ['Bitte mindestens 3 Meter Abstand zum Feld', 'Die Kinder entscheiden selbst – bitte nicht reinrufen', 'Nach dem Spiel gibt es den Handshake'];
export const KID_BRING = ['Sportkleidung (Trikot, falls vorhanden)', 'Hallenschuhe bzw. Fußballschuhe', 'Schienbeinschoner', 'Trinkflasche'];

export function matchdayText(md: Matchday, s: State): string {
  const day = fmtDay(md.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const out = [`Spielfest der G1 am ${day}`, ''];
  out.push(`Treffpunkt: ${md.meet || md.time + ' Uhr'}`);
  out.push(`Beginn: ${md.time} Uhr`);
  if (md.place) out.push(`Ort: ${md.place}`);
  if (md.organizer) out.push(`Veranstalter: ${md.organizer}`);
  const teams = md.teams.filter((t) => t.order.length);
  if (teams.length) {
    out.push('');
    const kids = teams.flatMap((t) => t.order).map((id) => s.kids.find((k) => k.id === id)).filter((k): k is Kid => !!k);
    const dup = (k: Kid) => kids.filter((x) => firstName(x) === firstName(k)).length > 1;
    const nm = (k: Kid) => firstName(k) + (dup(k) && k.name.split(' ')[1] ? ' ' + k.name.split(' ')[1][0] + '.' : '');
    teams.forEach((t) => out.push(`${t.name}: ${t.order.map((id) => kids.find((k) => k.id === id)).filter((k): k is Kid => !!k).map(nm).join(', ')}`));
  }
  out.push('', 'Bitte mitbringen:', ...KID_BRING.map((x) => '• ' + x));
  out.push('', 'Fair Play am Spielfeldrand:', ...FAIR_PLAY.map((x) => '• ' + x + '.'));
  return out.join('\n');
}

/** Web Share, sonst Zwischenablage. true = erfolgreich */
export async function shareText(text: string, title = 'Spielfest'): Promise<boolean> {
  try { if (navigator.share) { await navigator.share({ title, text }); return true; } } catch (e) { if ((e as Error).name === 'AbortError') return false; }
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export type ShareResult = 'shared' | 'downloaded' | 'cancelled';
/** Datei teilen (z. B. Urkunde), sonst herunterladen */
export async function shareFile(blob: Blob, filename: string, title = 'Urkunde'): Promise<ShareResult> {
  const file = new File([blob], filename, { type: blob.type });
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }); return 'shared'; } } catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
