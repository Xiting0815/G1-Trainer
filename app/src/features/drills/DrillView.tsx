import { useEffect, useRef, useState } from 'preact/hooks';
import type { Drill } from '../../content/drills';
import { Icon } from '../../ui/icons';
import { MOTIONS } from './motions';
import { bodyAt, motionMs, stepMs } from './rig';

type Scene = typeof import('./scene');
let loading: Promise<Scene> | null = null;
/** 3D-Teil erst laden, wenn er gebraucht wird; nach einem Fehlschlag erneut versuchen */
const scene = () => (loading ||= import('./scene').catch((e) => { loading = null; throw e; }));
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const EL = 20, SPEED = 0.7, SLOW = 0.35;
/** Leinwand auf die Größe am Bildschirm bringen; false, solange sie nicht sichtbar ist */
function fit(c: HTMLCanvasElement): boolean {
  const r = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r);
  if (!w || !h) return false;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return true;
}

/** Standbild für Listen, gezeichnet sobald es ins Bild kommt */
export function DrillThumb({ drill }: { drill: Drill }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, m = MOTIONS[drill.id];
    if (!c || typeof IntersectionObserver === 'undefined') return;
    let live = true;
    const o = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      o.disconnect();
      scene().then((s) => { if (live && fit(c)) s.draw(c, m, stepMs(m, m.thumb ?? 1), { az: m.az, el: EL, whole: !!m.tall }); }).catch(() => {});
    }, { rootMargin: '200px' });
    o.observe(c);
    return () => { live = false; o.disconnect(); };
  }, [drill]);
  return <canvas ref={ref} class="dr-thumb" aria-hidden="true" />;
}

/** Animierte Übung: läuft in Schleife, die drei Schritte leuchten mit. Tippen auf einen Schritt hält dort an. */
export function DrillView({ drill, autoplay = true }: { drill: Drill; autoplay?: boolean }) {
  const m = MOTIONS[drill.id];
  const [playing, setPlaying] = useState(autoplay && !reduced());
  const [slow, setSlow] = useState(false);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLCanvasElement>(null);
  // Alles, was sich in jedem Bild ändert, liegt außerhalb der Oberfläche
  const st = useRef({ ms: 0, az: m.az, to: m.az, dirty: true, playing, slow, step: 0 });
  Object.assign(st.current, { playing, slow });

  useEffect(() => {
    const c = box.current!, s = st.current;
    let raf = 0, live = true, seen = true, last = performance.now(), x0: number | null = null, lost = 0;
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; });
    io?.observe(c);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { s.dirty = true; });
    ro?.observe(c);
    const dn = (e: PointerEvent) => { x0 = e.clientX; try { c.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } };
    const mv = (e: PointerEvent) => { if (x0 == null) return; s.az -= (e.clientX - x0) * 0.6; s.to = s.az; x0 = e.clientX; s.dirty = true; };
    const upp = () => { x0 = null; };
    c.addEventListener('pointerdown', dn); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', upp); c.addEventListener('pointercancel', upp);
    scene().then((api) => {
      const tick = (now: number) => {
        if (!live) return;
        raf = requestAnimationFrame(tick);
        const dt = now - last;
        if (dt < 15) return;
        last = now;
        if (!seen) return;
        if (Math.abs(s.to - s.az) > 0.3) { s.az += (s.to - s.az) * Math.min(1, dt / 110); s.dirty = true; }
        if (!s.playing && !s.dirty) return;
        if (s.playing) s.ms = (s.ms + Math.min(100, dt) * (s.slow ? SLOW : SPEED)) % motionMs(m);
        if (!fit(c)) return;
        let ok = false;
        try { ok = api.draw(c, m, s.ms, { az: s.az, el: EL, whole: !!m.tall }); } catch { live = false; setFailed(true); return; }
        // Grafik kurz weg (z. B. nach dem Wechsel in eine andere App): weiter versuchen, erst nach 2 s Bescheid geben
        if (!ok) { s.dirty = true; lost ||= now; if (now - lost > 2000) setFailed(true); return; }
        if (lost) { lost = 0; setFailed(false); }
        s.dirty = false;
        c.dataset.ms = String(Math.round(s.ms));
        const n = bodyAt(m, s.ms).key.step;
        if (s.playing && n !== s.step) { s.step = n; setStep(n); }
      };
      if (live) raf = requestAnimationFrame(tick);
    }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); c.removeEventListener('pointerdown', dn); c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', upp); c.removeEventListener('pointercancel', upp); };
  }, [m]);

  const hold = (i: number) => { setPlaying(false); setStep(i); Object.assign(st.current, { ms: stepMs(m, i), step: i, dirty: true }); };
  const turn = (az: number) => { st.current.to = az; };
  return (
    <figure class="drill" data-drill={drill.id} data-playing={playing ? '1' : '0'}>
      <div class="dr-stage">
        <canvas ref={box} class="dr-canvas" role="img" aria-label={`${drill.name}: ${drill.steps[step]}`} />
        {failed && <p class="dr-none" data-drill-failed>Die Animation läuft auf diesem Gerät nicht. Die Schritte stehen darunter.</p>}
        <div class="dr-ctrl">
          <button type="button" onClick={() => setPlaying(!playing)} data-drill-play aria-label={playing ? 'Animation anhalten' : 'Animation abspielen'}><Icon name={playing ? 'pause' : 'play'} /></button>
          <button type="button" class="dr-slow" aria-pressed={slow ? 'true' : 'false'} data-drill-slow onClick={() => setSlow(!slow)}>Langsam</button>
        </div>
      </div>
      <div class="dr-views" role="group" aria-label="Blickrichtung">
        {([['Schräg', m.az], ['Vorne', 0], ['Seite', 90], ['Hinten', 180]] as const).map(([t, a]) => <button type="button" data-drill-view={a} onClick={() => turn(a)}>{t}</button>)}
      </div>
      <p class="dr-key soft small"><span><i style={{ background: '#e8392c' }} />rechter Fuß</span><span><i style={{ background: '#2467e8' }} />linker Fuß</span></p>
      <ol class="dr-steps">{drill.steps.map((t, i) => <li><button type="button" class={i === step ? 'on' : ''} data-drill-step={i + 1} onClick={() => hold(i)}><b>{i + 1}</b><span>{t}</span></button></li>)}</ol>
    </figure>
  );
}
