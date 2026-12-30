import { useEffect, useRef, useState } from 'preact/hooks';
import type { Sketch } from '../../content/sketch';
import { Icon } from '../../ui/icons';
import { SketchView } from '../exercises/SketchView';
import { film, type Play } from './play';

type Api = typeof import('./pitch3d');
let loading: Promise<Api> | null = null;
const api = () => (loading ||= import('./pitch3d').catch((e) => { loading = null; throw e; }));
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Trainingsübung als 3D-Ablauf: läuft durch, ein Schritt lässt sich antippen, „Von oben“ zeigt die Skizze */
export function PitchView({ play, sketch, name }: { play: Play; sketch?: Sketch; name: string }) {
  const [playing, setPlaying] = useState(!reduced());
  const [slow, setSlow] = useState(false), [near, setNear] = useState(false), [plan, setPlan] = useState(false);
  const [step, setStep] = useState(0), [failed, setFailed] = useState(false);
  const box = useRef<HTMLCanvasElement>(null);
  const st = useRef({ sec: 0, near: 0, fx: 50, fy: 32, dirty: true, step: 0, jump: true, playing, slow, wantNear: near, wake: () => {} });
  Object.assign(st.current, { playing, slow, wantNear: near }); st.current.dirty = true;
  useEffect(() => st.current.wake());

  /** Ohne 3D bleibt die Skizze; „Zurück zu 3D“ versucht es noch einmal */
  const fail = () => { setFailed(true); if (sketch) setPlan(true); };
  useEffect(() => {
    const c = box.current; if (!c || plan) return;
    const s = st.current, f = film(play); let raf = 0, live = true, done = () => {}, seen = true, last = performance.now(), lost = 0;
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; s.wake(); }); io?.observe(c);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { s.dirty = true; s.wake(); }); ro?.observe(c);
    s.dirty = true;
    api().then((a) => {
      if (!live) return;
      done = a.hold();
      const tick = (now: number) => {
        // Unsichtbar oder angehalten: Schleife ruht, bis wake() sie weckt
        raf = 0; if (!live || !seen) return;
        const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
        if (s.playing) { s.sec += dt * (s.slow ? 0.5 : 1); if (s.sec >= f.seconds) { s.sec = 0; s.jump = true; } }
        const to = s.wantNear ? 1 : 0, zoom = Math.abs(to - s.near) > 0.002;
        if (!s.playing && !zoom && !s.dirty) return;
        raf = requestAnimationFrame(tick);
        s.near = zoom ? s.near + (to - s.near) * Math.min(1, dt * 5) : to;
        const fr = a.frameAt(play, s.sec), k = fr.kids[Math.max(0, play.kids.findIndex((q) => q.id === play.focus[fr.step]))], q = s.jump ? 1 : Math.min(1, dt * 3.5);
        s.fx += (k.x + Math.cos(k.dir) * 4 - s.fx) * q; s.fy += (k.y + Math.sin(k.dir) * 3 - s.fy) * q; s.jump = false;
        const r = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r);
        if (!w || !h) return;
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        let ok = false;
        try { ok = a.draw(c, play, s.sec, { near: s.near, fx: s.fx, fy: s.fy, font: 'Inter, system-ui, sans-serif' }); } catch (e) { console.warn('3D-Feld', e); live = false; fail(); return; }
        if (!ok) { s.dirty = true; lost ||= now; if (now - lost > 2000) { live = false; fail(); } return; }
        lost = 0;
        s.dirty = false; c.dataset.sec = s.sec.toFixed(2);
        if (fr.step !== s.step) { s.step = fr.step; setStep(fr.step); }
      };
      s.wake = () => { if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      s.wake();
    }).catch(() => { if (live) fail(); });
    return () => { live = false; s.wake = () => {}; done(); cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); };
  }, [play, plan]);

  /** Springt an den Anfang des Schritts und spielt von dort weiter */
  const go = (i: number) => { Object.assign(st.current, { sec: film(play).starts[i] + 0.02, step: i, dirty: true, jump: true }); st.current.wake(); setStep(i); };
  return (
    <figure class="pitch" data-pitch={play.id}>
      {plan && sketch ? <>{failed && <p class="soft small">Die Animation läuft gerade nicht, hier ist die Skizze.</p>}<SketchView sketch={sketch} /></> : <>
        <div class="dr-stage">
          <canvas ref={box} class="pt-canvas" role="img" aria-label={`${name}: ${play.captions[step]}`} />
          {failed && <p class="dr-none">Die Animation läuft auf diesem Gerät nicht. Die Schritte stehen darunter.</p>}
        </div>
      </>}
      <div class="pt-bar">
        {!plan && <>
          <button type="button" class="pt-play" data-pitch-play onClick={() => setPlaying(!playing)} aria-label={playing ? 'Animation anhalten' : 'Animation abspielen'}>{playing ? <Icon name="pause" /> : <Icon name="play" />}</button>
          <button type="button" data-pitch-slow aria-pressed={slow ? 'true' : 'false'} onClick={() => setSlow(!slow)}>Langsam</button>
          <button type="button" data-pitch-near aria-pressed={near ? 'true' : 'false'} onClick={() => setNear(!near)}>Näher ran</button>
        </>}
        {sketch && <button type="button" data-pitch-plan aria-pressed={plan ? 'true' : 'false'} onClick={() => { setFailed(false); setPlan(!plan); }}>{plan ? 'Zurück zu 3D' : 'Von oben'}</button>}
      </div>
      {!plan && <ol class="dr-steps">{play.captions.map((t, i) => <li><button type="button" class={i === step ? 'on' : ''} data-pitch-step={i + 1} onClick={() => go(i)}><b>{i + 1}</b><span>{t}</span></button></li>)}</ol>}
    </figure>
  );
}
