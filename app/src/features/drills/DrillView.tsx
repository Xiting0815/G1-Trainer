import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { loopMs, stepFrame, type Drill, type Pose, type Touch } from '../../content/drills';
import { Icon } from '../../ui/icons';
import { BALL_R, cam, drawPose, poseAt, proj, touchPoint, VIEWBOX, type El } from './figure';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const Shape = ({ e }: { e: El }) => e.k === 'path' ? <path d={e.d} fill={e.fill || 'none'} stroke={e.c} stroke-width={e.w} stroke-linecap="round" stroke-linejoin="round" />
  : e.k === 'ell' ? <ellipse cx={e.x} cy={e.y} rx={e.rx} ry={e.ry} fill={e.c} opacity={e.o ?? 1} stroke={e.stroke} stroke-width={e.sw} transform={e.rot ? `rotate(${e.rot} ${e.x} ${e.y})` : undefined} />
  : <text x={e.x} y={e.y} class="dr-foot">{e.t}</text>;

/** Eine Pose als Bild */
export function DrillFigure({ drill, pose, touch, to, label }: { drill: Drill; pose: Pose; touch?: Touch; to?: Pose | null; label?: string }) {
  const k = cam(drill.view), P = (v: [number, number, number]) => proj(k, v), { ground, body } = drawPose(pose, drill.view);
  const vb = VIEWBOX[drill.view], tp = touchPoint(pose, touch || null), t = tp && P(tp);
  // Angehaltener Schritt: Pfeil und gestrichelter Ball zeigen, wohin der Ball als Nächstes geht
  const a = pose.ball && P(pose.ball), z = to?.ball ? P(to.ball) : null, dist = a && z ? Math.hypot(z[0] - a[0], z[1] - a[1]) : 0, show = !!a && !!z && dist > 5;
  const at = (d: number): [number, number] => [a![0] + ((z![0] - a![0]) * d) / dist, a![1] + ((z![1] - a![1]) * d) / dist];
  const rows: number[] = [];
  if (drill.frames.some((f) => f.pose.ground)) for (let y = -60; y <= 60; y += 20) rows.push(y - (pose.ground % 20));
  const ln = drill.line === 'quer' ? [P([-60, 0, 0]), P([60, 0, 0])] : drill.line === 'laengs' ? [P([0, -40, 0]), P([0, 40, 0])] : null;
  return (
    <svg viewBox={vb.join(' ')} role="img" aria-label={label || drill.name} class="dr-svg">
      {rows.map((y) => { const Y = P([0, y, 0])[1]; return <line x1="-60" x2="60" y1={Y} y2={Y} class="dr-row" />; })}
      {ln && <line x1={ln[0][0]} y1={ln[0][1]} x2={ln[1][0]} y2={ln[1][1]} class="dr-line" />}
      {ground.map((e) => <Shape e={e} />)}
      {show && <circle cx={z![0]} cy={z![1]} r={BALL_R} class="dr-ghost" />}
      {body.map((e) => <Shape e={e} />)}
      {show && (() => { const e = at(dist + 1), m = at(dist - 5), nx = -(z![1] - a![1]) / dist, ny = (z![0] - a![0]) / dist; return <g class="dr-trail" data-trail><line x1={a![0]} y1={a![1]} x2={m[0]} y2={m[1]} /><path d={`M${e[0]} ${e[1]}L${m[0] + nx * 4} ${m[1] + ny * 4}L${m[0] - nx * 4} ${m[1] - ny * 4}Z`} /></g>; })()}
      {t && <circle cx={t[0]} cy={t[1]} r="3" class="dr-touch" data-touch />}
    </svg>
  );
}

/** Animierte Übung: läuft in Schleife, die drei Schritte leuchten mit. Tippen auf einen Schritt hält dort an. */
export function DrillView({ drill, autoplay = true }: { drill: Drill; autoplay?: boolean }) {
  const [playing, setPlaying] = useState(autoplay && !reduced());
  const [slow, setSlow] = useState(false);
  const [ms, setMs] = useState(0);
  const [held, setHeld] = useState<number | null>(playing ? null : 0);
  const clock = useRef(0), box = useRef<HTMLElement>(null), seen = useRef(true);
  const starts = useMemo(() => { let t = 0; return drill.frames.map((f) => { const s = t; t += f.ms; return s; }); }, [drill]);
  useEffect(() => { clock.current = 0; setMs(0); }, [drill]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !box.current) return;
    const o = new IntersectionObserver((e) => { seen.current = e[e.length - 1].isIntersecting; });
    o.observe(box.current); return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 30) { const d = Math.min(100, now - last); last = now; if (seen.current) { clock.current = (clock.current + d * (slow ? 0.4 : 0.8)) % loopMs(drill); setMs(clock.current); } }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, slow, drill]);

  const fi = held != null ? stepFrame(drill, held) : -1;
  const now = held != null ? { pose: drill.frames[fi].pose, frame: drill.frames[fi], touch: drill.frames[fi].touch } : poseAt(drill.frames, ms);
  const step = held ?? now.frame.step;
  const hold = (i: number) => { setPlaying(false); setHeld(i); clock.current = starts[stepFrame(drill, i)]; };
  const toggle = () => { if (playing) { setPlaying(false); return; } setHeld(null); setPlaying(true); };
  return (
    <figure class="drill" data-drill={drill.id} data-playing={playing ? '1' : '0'} ref={box as any}>
      <div class="dr-stage">
        <DrillFigure drill={drill} pose={now.pose} touch={now.touch} to={held != null ? drill.frames[(fi + 1) % drill.frames.length].pose : null} label={`${drill.name}: ${drill.steps[step]}`} />
        <div class="dr-ctrl">
          <button type="button" onClick={toggle} data-drill-play aria-label={playing ? 'Animation anhalten' : 'Animation abspielen'}><Icon name={playing ? 'pause' : 'play'} /></button>
          <button type="button" class="dr-slow" aria-pressed={slow ? 'true' : 'false'} data-drill-slow onClick={() => setSlow(!slow)}>Langsam</button>
        </div>
      </div>
      <ol class="dr-steps">{drill.steps.map((t, i) => <li><button type="button" class={i === step ? 'on' : ''} data-drill-step={i + 1} onClick={() => hold(i)}><b>{i + 1}</b><span>{t}</span></button></li>)}</ol>
    </figure>
  );
}
