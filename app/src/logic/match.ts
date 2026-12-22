/* Spieltag: Anlegen, Mannschaften, Checkliste, Normalisierung */
import { cleanLabel, extraNormalizers, idOrNull, int, isDay, obj, safeId, str } from '../state/normalize';
import type { Kid, LiveMatch, LiveTeam, Matchday, RoundLog, State, Team } from '../state/types';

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

/** Einsätze pro Kind (für die Reihenfolge: wer selten dran war, kommt zuerst); mit `before` nur Spieltage vor diesem Datum */
export function appearances(s: State, kidId: string, exceptId?: string, before?: string): number {
  return s.matchdays.filter((m) => m.id !== exceptId && (!before || m.date < before) && m.teams.some((t) => t.order.includes(kidId))).length;
}

/** Kinder für die Einteilung: angemeldet, wer seltener gespielt hat zuerst */
export function candidates(md: Matchday, s: State): Kid[] {
  const ids = mdAttendees(md, s);
  return s.kids.filter((k) => ids.includes(k.id)).sort((a, b) => appearances(s, a.id, md.id, md.date) - appearances(s, b.id, md.id, md.date) || a.name.localeCompare(b.name, 'de'));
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

/* ---------- Live: Runden, Rotation, Feldwechsel (alle Funktionen rein, `now` als Parameter) ---------- */

export const ON_FIELD = 3;
const MIN = 60_000;

export function newLive(md: Matchday, now: number): LiveMatch {
  const done = md.log.length ? Math.max(...md.log.map((l) => l.round)) : 0;
  return {
    matchdayId: md.id, round: done + 1, phase: done + 1 > md.maxRounds ? 'done' : 'idle', endsAt: null, pausedLeft: null,
    teams: md.teams.map((t, i) => {
      const last = [...md.log].reverse().find((l) => l.team === i);
      const field = last ? nextField(last.field, last.result, md.fields) : md.startField[i] ?? md.startField[0] ?? 1;
      const seconds: Record<string, number> = {};
      md.log.filter((l) => l.team === i).forEach((l) => Object.entries(l.seconds).forEach(([k, v]) => (seconds[k] = (seconds[k] || 0) + v)));
      const onField = t.order.slice().sort((a, b) => (seconds[a] || 0) - (seconds[b] || 0) || t.order.indexOf(a) - t.order.indexOf(b)).slice(0, ON_FIELD);
      return { order: t.order.slice(), onField: t.order.filter((k) => onField.includes(k)), since: {}, seconds, goalsUs: 0, goalsThem: 0, lastGoal: null, lastEventAt: now, field, outCursor: 0 };
    }),
  };
}
const nextField = (field: number, result: 'win' | 'loss', fields: number) => (result === 'win' ? Math.max(1, field - 1) : Math.min(fields, field + 1));

export function startRound(lm: LiveMatch, md: Matchday, now: number): void {
  if (lm.phase === 'play' || lm.phase === 'done') return;
  lm.phase = 'play'; lm.endsAt = now + md.playMin * MIN; lm.pausedLeft = null;
  lm.teams.forEach((t) => { t.goalsUs = 0; t.goalsThem = 0; t.lastGoal = null; t.lastEventAt = now; t.since = {}; t.onField.forEach((k) => (t.since[k] = now)); });
}

/** Spielzeit (s) eines Kindes bis `now`, laufende Einsatzzeit eingerechnet */
export function playedSec(t: LiveTeam, kid: string, now: number): number {
  return (t.seconds[kid] || 0) + (t.onField.includes(kid) && t.since[kid] != null ? Math.round((now - t.since[kid]) / 1000) : 0);
}

/** Wer geht, wer kommt? Raus: meiste Spielzeit (bei Gleichstand am längsten am Stück); rein: wenigste Spielzeit (bei Gleichstand nach Reihenfolge) */
export function nextSwap(t: LiveTeam, now: number): { out: string; in: string } | null {
  const bench = t.order.filter((k) => !t.onField.includes(k));
  if (!bench.length || !t.onField.length) return null;
  const out = t.onField.slice().sort((a, b) => playedSec(t, b, now) - playedSec(t, a, now) || (t.since[a] ?? now) - (t.since[b] ?? now) || t.onField.indexOf(a) - t.onField.indexOf(b))[0];
  const n = t.order.length, pos = (k: string) => (t.order.indexOf(k) - t.outCursor + n) % n;
  const inn = bench.slice().sort((a, b) => playedSec(t, a, now) - playedSec(t, b, now) || pos(a) - pos(b))[0];
  return { out, in: inn };
}

export function rotate(lm: LiveMatch, ti: number, now: number): void {
  const t = lm.teams[ti]; if (!t) return;
  t.lastEventAt = now;
  if (lm.phase !== 'play') return;
  const sw = nextSwap(t, now); if (!sw) return;
  t.seconds[sw.out] = playedSec(t, sw.out, now);
  delete t.since[sw.out];
  t.onField = t.onField.map((k) => (k === sw.out ? sw.in : k));
  t.since[sw.in] = now;
  t.outCursor = (t.order.indexOf(sw.in) + 1) % t.order.length;
}

export function goal(lm: LiveMatch, ti: number, who: 'us' | 'them', now: number): void {
  const t = lm.teams[ti]; if (!t || lm.phase !== 'play') return;
  if (who === 'us') t.goalsUs++; else t.goalsThem++;
  t.lastGoal = who;
  rotate(lm, ti, now);
}

/** Ergebnis ohne Tabelle: mehr Tore; Gleichstand → letztes Tor; 0:0 → Schere-Stein-Papier */
export function roundResult(t: LiveTeam, rps?: 'won' | 'lost' | null): 'win' | 'loss' {
  if (t.goalsUs !== t.goalsThem) return t.goalsUs > t.goalsThem ? 'win' : 'loss';
  if (t.lastGoal) return t.lastGoal === 'us' ? 'win' : 'loss';
  return rps === 'lost' ? 'loss' : 'win';
}

/** Runde beenden; gibt false zurück, wenn keine Runde lief (z. B. doppelt nach Neuladen) */
export function endRound(lm: LiveMatch, md: Matchday, now: number, rps?: 'won' | 'lost' | (('won' | 'lost' | null)[]) | null): boolean {
  if (lm.phase !== 'play') return false;
  lm.teams.forEach((t, ti) => {
    const before: Record<string, number> = {};
    md.log.filter((l) => l.team === ti).forEach((l) => Object.entries(l.seconds).forEach(([k, v]) => (before[k] = (before[k] || 0) + v)));
    // Uhr der Feldspieler anhalten: in der Pause und nach dem Spieltag läuft keine Spielzeit weiter
    t.onField.forEach((k) => { t.seconds[k] = playedSec(t, k, now); delete t.since[k]; });
    const sec: Record<string, number> = {};
    // auch Kinder, die während der Runde herausgenommen wurden (syncLive), behalten ihre Zeit
    [...new Set([...t.order, ...Object.keys(t.seconds)])].forEach((k) => { const d = (t.seconds[k] || 0) - (before[k] || 0); if (d > 0) sec[k] = d; });
    const r = Array.isArray(rps) ? rps[ti] ?? null : rps ?? null;
    const result = roundResult(t, r);
    md.log.push({ team: ti, round: lm.round, field: t.field, goalsUs: t.goalsUs, goalsThem: t.goalsThem, lastGoal: t.lastGoal, rps: !t.lastGoal && t.goalsUs === t.goalsThem ? r : null, result, seconds: sec });
    t.field = nextField(t.field, result, md.fields);
    t.lastEventAt = now;
  });
  lm.round++;
  lm.phase = lm.round > md.maxRounds ? 'done' : 'pause';
  lm.endsAt = lm.phase === 'pause' ? now + md.pauseMin * MIN : null;
  return true;
}

/** Mannschaften während eines laufenden Spieltags geändert: Live-Stand angleichen.
 *  Neue Kinder kommen auf die Bank, herausgenommene behalten ihre bisherige Zeit, freie Feldplätze werden aufgefüllt. */
export function syncLive(lm: LiveMatch, md: Matchday, now: number, alive?: Set<string>): void {
  const ok = (k: string) => !alive || alive.has(k);
  const play = lm.phase === 'play';
  md.teams.forEach((mt, i) => {
    const order = mt.order.filter(ok);
    let t = lm.teams[i];
    if (!t) {
      t = newLive({ ...md, teams: md.teams.map((x) => ({ ...x, order: x.order.filter(ok) })) }, now).teams[i];
      if (play) t.onField.forEach((k) => (t.since[k] = now));
      lm.teams[i] = t;
      return;
    }
    t.onField.filter((k) => !order.includes(k)).forEach((k) => { t.seconds[k] = playedSec(t, k, now); delete t.since[k]; });
    t.onField = t.onField.filter((k) => order.includes(k));
    t.order = order;
    t.outCursor = order.length ? t.outCursor % order.length : 0;
    while (t.onField.length < ON_FIELD) {
      const bench = order.filter((k) => !t.onField.includes(k)).sort((a, b) => playedSec(t, a, now) - playedSec(t, b, now) || order.indexOf(a) - order.indexOf(b));
      if (!bench.length) break;
      t.onField.push(bench[0]);
      if (play) t.since[bench[0]] = now;
    }
  });
  if (lm.teams.length > md.teams.length) lm.teams.length = md.teams.length;
}

/** Kind endgültig löschen: auch aus Spieltagen, Live-Stand und geplanten Gruppen entfernen */
export function removeKid(s: State, id: string, now: number): void {
  s.kids = s.kids.filter((k) => k.id !== id);
  s.matchdays.forEach((m) => {
    m.teams.forEach((t) => { t.order = t.order.filter((k) => k !== id); });
    if (m.attendees) m.attendees = m.attendees.filter((k) => k !== id);
  });
  const lm = s.liveMatch, md = lm && s.matchdays.find((m) => m.id === lm.matchdayId);
  if (lm && md) syncLive(lm, md, now);
  [...s.planned, ...s.sessions].forEach((p) => {
    if (p.attendees) p.attendees = p.attendees.filter((k) => k !== id);
    if (p.groupOverride) p.groupOverride = p.groupOverride.map((g) => g.filter((k) => k !== id));
  });
  // Spielminuten in den Protokollen bleiben (ohne Namen), damit Ergebnisse und Zeiten stimmen
  s.matchdays.forEach((m) => { delete m.kidNotes[id]; });
  s.attempts = s.attempts.filter((a) => a.kidId !== id);
}

/** Spielminuten von Kindern, die inzwischen gelöscht sind („ehemaliges Kind“) */
export function formerKids(md: Matchday, ti: number, s: State): { id: string; sec: number }[] {
  const sec: Record<string, number> = {};
  md.log.filter((l) => l.team === ti).forEach((l) => Object.entries(l.seconds).forEach(([k, v]) => { if (!s.kids.some((x) => x.id === k)) sec[k] = (sec[k] || 0) + v; }));
  return Object.entries(sec).map(([id, v]) => ({ id, sec: v }));
}

/** Notizen zu einem Kind aus allen Spieltagen, neueste zuerst */
export function kidMatchNotes(s: State, kidId: string): { mdId: string; date: string; text: string }[] {
  return s.matchdays.filter((m) => m.kidNotes[kidId]).map((m) => ({ mdId: m.id, date: m.date, text: m.kidNotes[kidId] })).sort((a, b) => b.date.localeCompare(a.date));
}

/** Läuft schon ein anderer Spieltag live? */
export function liveConflict(s: State, mdId: string): Matchday | null {
  const lm = s.liveMatch;
  if (!lm || lm.matchdayId === mdId) return null;
  return s.matchdays.find((m) => m.id === lm.matchdayId) || null;
}

export function hints(lm: LiveMatch, md: Matchday, now: number, ti?: number): string[] {
  const out: string[] = [];
  if (lm.round > md.maxRounds) out.push('Tageslimit erreicht');
  if (lm.phase !== 'play') return out;
  const idx = ti == null ? lm.teams.map((_, i) => i) : [ti];
  const pre = (i: number) => (ti == null && lm.teams.length > 1 ? (md.teams[i]?.name || 'Mannschaft ' + (i + 1)) + ': ' : '');
  idx.forEach((i) => {
    const t = lm.teams[i]; if (!t) return;
    if (now - t.lastEventAt >= 3 * MIN && t.order.length > t.onField.length) out.push(pre(i) + '3 Minuten ohne Tor – jetzt wechseln');
    if (t.goalsThem - t.goalsUs >= 3) out.push(pre(i) + '3-Tore-Regel: Ihr dürft mit einem Kind mehr spielen');
    if (t.goalsUs - t.goalsThem >= 3) out.push(pre(i) + '3-Tore-Regel: Der Gegner darf mit einem Kind mehr spielen');
  });
  return out;
}

export function totalSeconds(md: Matchday): Record<string, number> {
  const r: Record<string, number> = {};
  md.log.forEach((l) => Object.entries(l.seconds).forEach(([k, v]) => (r[k] = (r[k] || 0) + v)));
  return r;
}

export function seasonMinutes(s: State): Record<string, { minutes: number; matchdays: number }> {
  const r: Record<string, { minutes: number; matchdays: number }> = {};
  s.matchdays.filter((m) => m.log.length).forEach((m) => {
    const sec = totalSeconds(m);
    m.teams.flatMap((t) => t.order).forEach((k) => { const x = (r[k] ||= { minutes: 0, matchdays: 0 }); x.matchdays++; x.minutes += Math.round((sec[k] || 0) / 60); });
  });
  return r;
}

/** Ampel: Abweichung vom Mittel > 20 % */
export function fairness(sec: Record<string, number>, ids: string[]): Record<string, 'ok' | 'low' | 'high'> {
  const v = ids.map((k) => sec[k] || 0), avg = v.reduce((a, b) => a + b, 0) / (v.length || 1);
  const r: Record<string, 'ok' | 'low' | 'high'> = {};
  ids.forEach((k) => { const x = sec[k] || 0; r[k] = !avg || Math.abs(x - avg) <= avg * 0.2 ? 'ok' : x < avg ? 'low' : 'high'; });
  return r;
}

function normLive(v: unknown, s: State): LiveMatch | null {
  const o = obj(v);
  const md = s.matchdays.find((m) => m.id === o.matchdayId);
  if (!md || !Array.isArray(o.teams)) return null;
  const phase = ['idle', 'play', 'pause', 'done'].includes(o.phase) ? o.phase : 'idle';
  const num = (x: unknown) => (typeof x === 'number' && isFinite(x) ? x : null);
  const rec = (x: unknown, ok: Set<string>) => { const r: Record<string, number> = {}; Object.entries(obj(x)).forEach(([k, n]) => { if (ok.has(k) && num(n) != null) r[k] = n as number; }); return r; };
  const teams: LiveTeam[] = md.teams.map((mt, i) => {
    const t = obj(o.teams[i]), ok = new Set(mt.order);
    const onField = (Array.isArray(t.onField) ? t.onField : []).filter((k: unknown): k is string => typeof k === 'string' && ok.has(k)).slice(0, ON_FIELD);
    return {
      order: mt.order.slice(), onField: onField.length ? onField : mt.order.slice(0, ON_FIELD), since: rec(t.since, ok), seconds: rec(t.seconds, ok),
      goalsUs: int(t.goalsUs, 0, 99) ?? 0, goalsThem: int(t.goalsThem, 0, 99) ?? 0, lastGoal: t.lastGoal === 'us' || t.lastGoal === 'them' ? t.lastGoal : null,
      lastEventAt: num(t.lastEventAt) ?? Date.now(), field: int(t.field, 1, md.fields) ?? 1, outCursor: int(t.outCursor, 0, 20) ?? 0,
    };
  });
  return { matchdayId: md.id, round: int(o.round, 1, 20) ?? 1, phase, endsAt: num(o.endsAt), pausedLeft: num(o.pausedLeft), teams };
}
extraNormalizers.liveMatch = (v, s) => normLive(v, s);
