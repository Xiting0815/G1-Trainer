/* Signaltöne für die Halle (Port aus js/app.js). Ein AudioContext für die ganze App. */
let ac: AudioContext | null = null;

export function audio(): AudioContext | null {
  if (ac && ac.state !== 'closed') return ac;
  try { const A = window.AudioContext || (window as any).webkitAudioContext; ac = A ? new A() : null; } catch { ac = null; }
  return ac;
}
/** Nach Neuladen ist Ton gesperrt, bis getippt wird */
export function wakeAudio() { const a = audio(); if (a && a.state !== 'running') a.resume().catch(() => {}); }

/** Kräftiger, pfiffähnlicher Ton; short = Vorwarnung/Überzeit */
export function beep(short = false) {
  try { navigator.vibrate?.(short ? [200] : [400, 150, 400, 150, 700]); } catch { /* */ }
  const a = audio(); if (!a) return;
  try {
    if (a.state !== 'running') a.resume();
    const seq: [number, number, number][] = short ? [[0, 1318, 0.18]] : [[0, 1046, 0.35], [0.45, 1046, 0.35], [0.9, 1568, 0.7]];
    seq.forEach(([d, f, len]) => {
      const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
      o.type = 'square'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 1.5;
      const t0 = a.currentTime + d;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.6, t0 + 0.02);
      g.gain.setValueAtTime(0.6, t0 + len - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      o.connect(g); o2.connect(g); g.connect(a.destination);
      o.start(t0); o2.start(t0); o.stop(t0 + len + 0.02); o2.stop(t0 + len + 0.02);
    });
  } catch { /* */ }
}
