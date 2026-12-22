/* Spieltag: Anlegen, Mannschaften, Checkliste, Normalisierung */
import { cleanLabel, extraNormalizers, idOrNull, int, isDay, obj, safeId, str } from '../state/normalize';
import type { Kid, Matchday, RoundLog, State, Team } from '../state/types';

export const TEAM_SIZE = 5, TEAM_MIN = 4;
export const teamName = (i: number, count: number) => (count === 1 ? 'Hochstadt' : `Hochstadt ${i + 1}`);

export const CHECKLIST: { key: string; label: string }[] = [
  { key: 'pass', label: 'Spielberechtigung und Pässe geprüft' },
  { key: 'tore', label: '2 Minitore pro Mannschaft' },
  { key: 'baelle', label: 'Bälle Größe 3' },
  { key: 'leibchen', label: 'Leibchen' },
  { key: 'huetchen', label: 'Hütchen' },
  { key: 'trinken', label: 'Trinken' },
  { key: 'eltern', label: 'Treffpunkt an Eltern geschickt' },
];

export function newMatchday(date: string, id = 'md' + Date.now().toString(36)): Matchday {
  return {
    id, date, time: '10:00', place: '', organizer: '', meet: '', teamCount: 1, teams: [], playMin: 7, pauseMin: 3, maxRounds: 7,
    fields: 8, startField: [4, 5], check: {}, log: [], note: '', kidNotes: {}, attendees: null,
  };
}

const avg = (k: Kid) => { const v = Object.values(k.ratings || {}).filter((x): x is number => !!x); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 3; };

/** Mannschaften bilden: Reihenfolge der Liste entscheidet, wer Platz bekommt; Verteilung als Schlange nach Bewertung */
export function buildTeams(kids: Kid[], count: 1 | 2): { teams: Team[]; warnings: string[] } {
  const warnings: string[] = [];
  kids.filter((k) => k.active && !k.eligible).forEach((k) => warnings.push(`${k.name} ist nicht spielberechtigt`));
  const ok = kids.filter((k) => k.active && k.eligible);
  const cap = TEAM_SIZE * count;
  const picked = ok.slice(0, cap), rest = ok.length - picked.length;
  if (rest > 0) warnings.push(count === 1 ? `${rest} Kinder haben keinen Platz – zweite Mannschaft einschalten?` : `${rest} Kinder ohne Platz`);
  const teams: Team[] = Array.from({ length: count }, (_, i) => ({ name: teamName(i, count), order: [] }));
  picked.slice().sort((a, b) => avg(b) - avg(a)).forEach((k, i) => {
    const r = Math.floor(i / count), pos = i % count;
    teams[r % 2 === 0 ? pos : count - 1 - pos].order.push(k.id);
  });
  return { teams, warnings: warnings.concat(teamWarnings(teams)) };
}
export function teamWarnings(teams: Team[]): string[] {
  const w: string[] = [];
  teams.forEach((t) => { if (t.order.length < TEAM_MIN) w.push(`Mannschaft ${t.name} hat nur ${t.order.length} Kinder (mind. ${TEAM_MIN})`); if (t.order.length > TEAM_SIZE) w.push(`Mannschaft ${t.name} hat ${t.order.length} Kinder (höchstens ${TEAM_SIZE})`); });
  return w;
}

/** Wer ist angemeldet? null = alle aktiven */
export const mdAttendees = (md: Matchday, s: State) => (md.attendees ?? s.kids.filter((k) => k.active).map((k) => k.id)).filter((id) => s.kids.some((k) => k.id === id));

/** Einsätze pro Kind über alle Spieltage (für die Reihenfolge: wer selten dran war, kommt zuerst) */
export function appearances(s: State, kidId: string, exceptId?: string): number {
  return s.matchdays.filter((m) => m.id !== exceptId && m.teams.some((t) => t.order.includes(kidId))).length;
}

/** Kinder für die Einteilung: angemeldet, wer seltener gespielt hat zuerst */
export function candidates(md: Matchday, s: State): Kid[] {
  const ids = mdAttendees(md, s);
  return s.kids.filter((k) => ids.includes(k.id)).sort((a, b) => appearances(s, a.id, md.id) - appearances(s, b.id, md.id) || a.name.localeCompare(b.name, 'de'));
}

export const upcoming = (s: State, today: string) => s.matchdays.filter((m) => m.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
export const past = (s: State, today: string) => s.matchdays.filter((m) => m.date < today).sort((a, b) => b.date.localeCompare(a.date));

const time = (v: unknown, d: string) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : d);
function normLog(l: unknown): RoundLog | null {
  const o = obj(l);
  const r = int(o.round, 1, 20), t = int(o.team, 0, 1);
  if (r == null || t == null) return null;
  const sec: Record<string, number> = {};
  Object.entries(obj(o.seconds)).slice(0, 30).forEach(([k, v]) => { const id = idOrNull(k), n = int(v, 0, 36000); if (id && n != null) sec[id] = n; });
  return {
    team: t, round: r, field: int(o.field, 1, 30) ?? 1, goalsUs: int(o.goalsUs, 0, 99) ?? 0, goalsThem: int(o.goalsThem, 0, 99) ?? 0,
    lastGoal: o.lastGoal === 'us' || o.lastGoal === 'them' ? o.lastGoal : null, rps: o.rps === 'won' || o.rps === 'lost' ? o.rps : null,
    result: o.result === 'loss' ? 'loss' : 'win', seconds: sec,
  };
}
export function normMatchday(m: unknown, s: State): Matchday | null {
  const o = obj(m);
  if (!isDay(o.date)) return null;
  const kidIds = new Set(s.kids.map((k) => k.id));
  const used = new Set<string>();
  const count = o.teamCount === 2 ? 2 : 1;
  const teams: Team[] = (Array.isArray(o.teams) ? o.teams : []).slice(0, 2).map((t: unknown, i: number) => {
    const x = obj(t);
    const order = (Array.isArray(x.order) ? x.order : []).map(idOrNull).filter((id: string | null): id is string => !!id && kidIds.has(id) && !used.has(id) && !!used.add(id));
    return { name: cleanLabel(x.name, 40) || teamName(i, count), order };
  });
  const sf = Array.isArray(o.startField) ? o.startField.map((v: unknown) => int(v, 1, 30)).filter((v: number | null): v is number => v != null).slice(0, 2) : [];
  const md: Matchday = {
    id: safeId(o.id), date: o.date.slice(0, 10), time: time(o.time, '10:00'), place: cleanLabel(o.place, 120), organizer: cleanLabel(o.organizer, 120),
    meet: cleanLabel(o.meet, 200), teamCount: count, teams, playMin: int(o.playMin, 3, 15) ?? 7, pauseMin: int(o.pauseMin, 0, 15) ?? 3,
    maxRounds: int(o.maxRounds, 1, 12) ?? 7, fields: int(o.fields, 1, 30) ?? 8, startField: sf.length ? sf : [4, 5], check: {},
    log: (Array.isArray(o.log) ? o.log : []).map(normLog).filter((x: RoundLog | null): x is RoundLog => !!x).slice(0, 40),
    note: str(o.note, 2000), kidNotes: {}, attendees: Array.isArray(o.attendees) ? o.attendees.map(idOrNull).filter((id: string | null): id is string => !!id && kidIds.has(id)) : null,
  };
  Object.entries(obj(o.check)).forEach(([k, v]) => { if (CHECKLIST.some((c) => c.key === k)) md.check[k] = !!v; });
  Object.entries(obj(o.kidNotes)).slice(0, 50).forEach(([k, v]) => { const id = idOrNull(k); if (id && kidIds.has(id) && str(v)) md.kidNotes[id] = str(v, 500); });
  return md;
}
extraNormalizers.matchdays = (v, s) => {
  const seen = new Set<string>();
  return (Array.isArray(v) ? v : []).map((m) => normMatchday(m, s)).filter((m): m is Matchday => !!m && !seen.has(m.id) && !!seen.add(m.id)).slice(-100);
};
