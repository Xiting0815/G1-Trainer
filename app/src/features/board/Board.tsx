import { useEffect, useRef, useState } from 'preact/hooks';
import { bid, boardFromTeam, FIELD, normBoard, resolveBoard, simplify, type Board, type Pt, type Stroke, type Token } from '../../logic/board';
import { fmtDay, todayIso } from '../../logic/plan';
import { upcoming } from '../../logic/match';
import { navigate, route } from '../../router';
import { deleteBoard, getBoardRaw, listBoardsRaw, saveBoardRaw } from '../../state/boards';
import { state } from '../../state/store';
import { Button, Card, Empty, PageHead, Sheet } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { KidAvatar } from '../kids/KidAvatar';
import { BoardField } from './BoardField';
import { ArrowDefs, StrokeView } from './DrawLayer';
import { TokenView } from './Tokens';

export function BoardList() {
  const [boards, setBoards] = useState<Board[] | null>(null);
  const load = () => listBoardsRaw().then((l) => setBoards(l.map(normBoard).filter((b): b is Board => !!b).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))));
  useEffect(() => { load(); }, []);
  const s = state.value, md = upcoming(s, todayIso())[0];
  return (
    <div class="stack-l" data-board-list>
      <PageHead label="Spiele" title="Taktiktafel"><Button variant="primary" icon="plus" href="#/spiele/taktik/neu" data-new-board>Neue Tafel</Button></PageHead>
      {md && md.teams.some((t) => t.order.length) && (
        <section class="stack"><h3 class="label">Spielfest {fmtDay(md.date)}</h3>
          <div class="row wrap">{md.teams.map((t, i) => t.order.length > 0 && <Button variant="secondary" icon="kinder" href={`#/spiele/taktik/neu?md=${md.id}&team=${i}`}>{t.name} aufstellen</Button>)}</div></section>
      )}
      {boards && !boards.length && <Empty icon="field" title="Noch keine Vorlage" text="Stelle die Kinder auf, zeichne Laufwege und speichere die Tafel als Vorlage." />}
      {boards && boards.length > 0 && <section class="stack"><h3 class="label">Vorlagen</h3>
        {boards.map((b) => (
          <Card href={'#/spiele/taktik/' + b.id} data-board={b.id}>
            <div class="row nowrap"><div class="grow"><b>{b.name}</b><div class="soft small">{b.tokens.filter((t) => t.kind === 'kid').length} Kinder · {b.strokes.length} Striche · {new Date(b.updatedAt).toLocaleDateString('de-DE')}</div></div>
              <button type="button" class="icon-btn" aria-label={'Vorlage ' + b.name + ' löschen'} onClick={async (e) => { e.preventDefault(); e.stopPropagation(); if (confirm(`„${b.name}“ löschen?`)) { await deleteBoard(b.id); load(); } }}><Icon name="trash" /></button></div>
          </Card>
        ))}</section>}
    </div>
  );
}

type Tool = 'move' | 'pen' | 'arrow' | 'zone' | 'erase';
const COLOR_LABEL = { accent: 'Gelbgrün', white: 'Weiß', red: 'Rot' } as const;

export function BoardEditor({ id }: { id: string }) {
  const s = state.value;
  const [b, setB] = useState<Board | null>(null);
  const [missing, setMissing] = useState(false);
  const [tool, setTool] = useState<Tool>('move');
  const [color, setColor] = useState<Stroke['color']>('accent');
  const [names, setNames] = useState(true);
  const [show, setShow] = useState(false);
  const [kidsOpen, setKidsOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const [cur, setCur] = useState<Pt[] | null>(null);
  const hist = useRef<string[]>([]);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let on = true;
    hist.current = []; setDirty(false); setMissing(false);
    if (id === 'neu') {
      const q = route.value.query, md = s.matchdays.find((m) => m.id === q.get('md')), team = md?.teams[+(q.get('team') || 0)];
      setB(team ? boardFromTeam(team, s.kids) : { id: bid('b'), name: 'Neue Tafel', updatedAt: new Date().toISOString(), tokens: [{ id: 'ball', kind: 'ball', x: 50, y: 40 }], strokes: [] });
    } else getBoardRaw(id).then((raw) => { if (!on) return; const nb = normBoard(raw); if (nb) setB(resolveBoard(nb, s.kids)); else setMissing(true); });
    return () => { on = false; };
  }, [id]);

  // Automatisch speichern: kurz nach jeder Änderung und beim Verlassen der Seite
  const latest = useRef<{ b: Board | null; dirty: boolean }>({ b: null, dirty: false });
  latest.current = { b, dirty };
  const persist = async (x: Board) => {
    const out = { ...x, name: x.name.trim() || 'Taktik', updatedAt: new Date().toISOString() };
    const ok = await saveBoardRaw(out.id, out);
    setMsg(ok ? '' : 'Speichern nicht möglich (Speicher gesperrt).');
    if (ok && !location.hash.endsWith('/taktik/' + out.id)) history.replaceState(null, '', '#/spiele/taktik/' + out.id);
    return ok;
  };
  useEffect(() => {
    if (!b || !dirty || drag.current) return;
    const t = setTimeout(() => { persist(b).then((ok) => { if (ok && latest.current.b === b) setDirty(false); }); }, 600);
    return () => clearTimeout(t);
  }, [b, dirty]);
  useEffect(() => () => { const l = latest.current; if (l.dirty && l.b) persist(l.b); }, [id]);

  if (missing) return <Empty icon="alert" title="Tafel nicht gefunden"><Button href="#/spiele/taktik">Zu den Vorlagen</Button></Empty>;
  if (!b) return null;
  const change = (fn: (x: Board) => Board) => { hist.current = [JSON.stringify(b), ...hist.current].slice(0, 50); setB(fn(b)); setDirty(true); };
  const toPt = (e: PointerEvent): Pt => {
    const m = svg.current!.getScreenCTM(); if (!m) return [0, 0];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10];
  };
  const clamp = (x: number, y: number): Pt => [Math.min(FIELD.w, Math.max(0, x)), Math.min(FIELD.h, Math.max(0, y))];
  const onTokenDown = (e: PointerEvent, t: Token) => {
    if (tool !== 'move') return;
    e.stopPropagation(); (e.target as Element).setPointerCapture?.(e.pointerId);
    const [x, y] = toPt(e);
    hist.current = [JSON.stringify(b), ...hist.current].slice(0, 50);
    drag.current = { id: t.id, dx: t.x - x, dy: t.y - y, moved: false };
  };
  const onDown = (e: PointerEvent) => {
    if (tool === 'move' || tool === 'erase') return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setCur([toPt(e)]);
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (d) {
      const [x, y] = toPt(e), [nx, ny] = clamp(x + d.dx, y + d.dy);
      d.moved = true;
      setB({ ...b, tokens: b.tokens.map((t) => (t.id === d.id ? { ...t, x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 } : t)) });
      return;
    }
    if (cur) { const p = toPt(e), last = cur[cur.length - 1]; if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.5) setCur([...cur, p]); }
  };
  const onUp = () => {
    const d = drag.current;
    if (d) { drag.current = null; if (d.moved) setDirty(true); else hist.current = hist.current.slice(1); return; }
    if (!cur) return;
    const pts = tool === 'arrow' ? [cur[0], cur[cur.length - 1]] : simplify(cur);
    const long = Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) >= 3 || pts.length > 2;
    setCur(null);
    if (pts.length >= 2 && long) change((x) => ({ ...x, strokes: [...x.strokes, { id: bid('s'), tool: tool as Stroke['tool'], color, points: pts }] }));
  };
  const undo = () => { const last = hist.current[0]; if (!last) return; hist.current = hist.current.slice(1); setB(JSON.parse(last)); setDirty(true); };
  const freeSpot = (x0: number): Pt => { for (let i = 0; i < 40; i++) { const p: Pt = [x0 + (i % 5) * 9, 12 + Math.floor(i / 5) * 12]; if (!b.tokens.some((t) => Math.hypot(t.x - p[0], t.y - p[1]) < 8)) return p; } return [x0, 40]; };
  const addKid = (kidId: string) => change((x) => { const [px, py] = freeSpot(20); return { ...x, tokens: [...x.tokens, { id: bid('t'), kind: 'kid', kidId, x: px, y: Math.min(py, FIELD.h) }] }; });
  const addOpp = () => change((x) => { const [px, py] = freeSpot(62); return { ...x, tokens: [...x.tokens, { id: bid('t'), kind: 'opponent', x: px, y: Math.min(py, FIELD.h) }] }; });
  const toggleBall = () => change((x) => (x.tokens.some((t) => t.kind === 'ball') ? { ...x, tokens: x.tokens.filter((t) => t.kind !== 'ball') } : { ...x, tokens: [...x.tokens, { id: bid('t'), kind: 'ball', x: 50, y: 40 }] }));
  const onBoard = new Set(b.tokens.map((t) => t.kidId));
  const kidById = (kid?: string) => s.kids.find((k) => k.id === kid);
  const T = (t: Tool, icon: string, label: string) => <button type="button" class={'bt' + (tool === t ? ' on' : '')} data-tool={t} aria-pressed={tool === t ? 'true' : 'false'} aria-label={label} title={label} onClick={() => setTool(t)}><Icon name={icon} /></button>;

  return (
    <div class={'board-page' + (show ? ' show' : '')} data-board-editor={b.id}>
      {!show && (
        <div class="board-bar" data-toolbar>
          <Button variant="ghost" icon="left" aria-label="Zu den Vorlagen" href="#/spiele/taktik" />
          <input class="input board-name" id="boardName" aria-label="Name der Tafel" value={b.name} onInput={(e) => { setB({ ...b, name: (e.target as HTMLInputElement).value.slice(0, 60) }); setDirty(true); }} />
          <div class="bt-group">{T('move', 'move', 'Verschieben')}{T('pen', 'pen', 'Stift')}{T('arrow', 'arrow', 'Pfeil')}{T('zone', 'zone', 'Zone')}{T('erase', 'eraser', 'Radierer: Strich antippen')}</div>
          <div class="bt-group">{(['accent', 'white', 'red'] as const).map((c) => <button type="button" class={'bt sw sw-' + c + (color === c ? ' on' : '')} data-color={c} aria-pressed={color === c ? 'true' : 'false'} aria-label={'Farbe ' + COLOR_LABEL[c]} onClick={() => setColor(c)}><i /></button>)}</div>
          <div class="bt-group">
            <button type="button" class="bt txt" data-add-kids onClick={() => setKidsOpen(true)}><Icon name="kinder" />Kinder</button>
            <button type="button" class="bt txt" data-add-opp onClick={addOpp}><Icon name="plus" />Gegner</button>
            <button type="button" class="bt txt" data-ball onClick={toggleBall}><Icon name="ball" />Ball</button>
            <button type="button" class={'bt txt' + (names ? ' on' : '')} data-names aria-pressed={names ? 'true' : 'false'} onClick={() => setNames(!names)}>Namen</button>
          </div>
          <div class="bt-group">
            <button type="button" class="bt" data-undo aria-label="Rückgängig" disabled={!hist.current.length} onClick={undo}><Icon name="undo" /></button>
            <button type="button" class="bt" data-clear aria-label="Zeichnung löschen" disabled={!b.strokes.length} onClick={() => change((x) => ({ ...x, strokes: [] }))}><Icon name="trash" /></button>
            <button type="button" class="bt txt" data-show onClick={() => setShow(true)}><Icon name="expand" />Zeigen</button>
          </div>
          <span class="soft small" role="status" data-save-status={msg ? 'error' : dirty ? 'pending' : 'saved'}>{msg || (dirty ? 'Wird gespeichert …' : 'Gespeichert')}</span>
        </div>
      )}
      {show && <button type="button" class="board-exit" data-show-exit aria-label="Vollbild beenden" onClick={() => setShow(false)}><Icon name="x" /></button>}
      <div class="board-stage">
        <svg ref={svg} class={'board-svg tool-' + tool} viewBox={`-6 -6 ${FIELD.w + 12} ${FIELD.h + 12}`} data-board-svg
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <ArrowDefs />
          <BoardField />
          {b.strokes.map((st) => <StrokeView s={st} erase={tool === 'erase'} onErase={(sid) => change((x) => ({ ...x, strokes: x.strokes.filter((y) => y.id !== sid) }))} />)}
          {cur && cur.length > 1 && <StrokeView s={{ id: 'cur', tool: tool as Stroke['tool'], color, points: tool === 'arrow' ? [cur[0], cur[cur.length - 1]] : cur }} />}
          {b.tokens.map((t) => <TokenView t={t} kid={kidById(t.kidId)} names={names} onDown={onTokenDown} />)}
        </svg>
      </div>
      <Sheet open={kidsOpen} onClose={() => setKidsOpen(false)} title="Kinder auf die Tafel">
        <div class="stack">
          {s.kids.filter((k) => k.active || onBoard.has(k.id)).sort((x, y) => x.name.localeCompare(y.name, 'de')).map((k) => (
            <button type="button" class="ch-kid" data-pick-kid={k.id} disabled={onBoard.has(k.id)} onClick={() => addKid(k.id)}>
              <KidAvatar kid={k} size={36} /><span class="grow">{k.name}</span>{onBoard.has(k.id) ? <Icon name="check" /> : <Icon name="plus" />}
            </button>
          ))}
          {!s.kids.length && <p class="soft">Noch keine Kinder angelegt.</p>}
        </div>
      </Sheet>
    </div>
  );
}
