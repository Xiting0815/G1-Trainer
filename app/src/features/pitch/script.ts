/* Kurzschrift für Abläufe, damit eine Übung in wenigen Zeilen steht.
 *
 * Kind:   'id farbe x,y [ball] [#Schild] [^] [+]'   ^ = Erwachsener, + = trägt Leibchen
 * Wege:   >22,12>30,9      laufen, mit Ball dribbeln     7>22,12   langsamer oder schneller (Einheiten je Sekunde)
 * Ball:   pass:71,48   shot:98,18   pass:24,8>32,16 (prallt ab)   pass@7:…   (Tempo)
 *         get:b   auf den Ball warten und stoppen     take:b   Ball holen     poke:b>92,56   wegspitzeln     steal:b   erobern   drop   liegen lassen
 *         punt:14 aus der Hand hochschießen und fangen, toss:12 hochwerfen und fangen (vorher pose:hold)
 * Sonst:  tag:i abschlagen   wait:.8   say:Hier!   say@3:Los,_alle!   (_ = Leerzeichen)   cheer   face:50,32   pose:sole   pose:   (wieder normal)   bib:1   bib:0
 * Takt:   | warten, bis alle hier sind     |2 ebenso, danach beginnt Schritt 2     step:2 Schritt 2 ab hier
 *         ~ beim Kind: Leibchen steckt als Schwanz in der Hose, tag zieht es heraus, tail:1 steckt es wieder ein     pose:throw Ball werfen statt schießen
 *         !x Zeichen geben     ?x auf das Zeichen warten (auch ?weg:b, ?gefangen:i) */
import type { Pt } from '../../content/sketch';
import type { Cmd, Kid, Pose, Shirt } from './play';

export const pt = (s: string): Pt => { const p = s.split(',').map(Number); if (p.length !== 2 || p.some((n) => !isFinite(n))) throw new Error('Punkt unlesbar: ' + s); return p as Pt; };
const pts = (s: string) => s.split('>').map(pt);

export function commands(text: string): Cmd[] {
  return text.trim().split(/\s+/).filter(Boolean).flatMap((w): Cmd[] => {
    const run = /^([\d.]*)>(.+)$/.exec(w); if (run) return [['run', pts(run[2]), run[1] ? Number(run[1]) : undefined]];
    if (w[0] === '|') return w.length > 1 ? [['sync'], ['step', Number(w.slice(1)) - 1]] : [['sync']];
    if (w[0] === '!') return [['signal', w.slice(1)]];
    if (w[0] === '?') return [['until', w.slice(1)]];
    if (w === 'cheer' || w === 'drop') return [[w]];
    const m = /^([a-z]+)(?:@([\d.]+))?:(.*)$/.exec(w); if (!m) throw new Error('Befehl unlesbar: ' + w);
    const [, name, n, arg] = m, speed = n ? Number(n) : undefined;
    switch (name) {
      case 'pass': case 'shot': { const p = pts(arg); return [['kick', p[0], name, p[1], speed]]; }
      case 'get': return [['receive', arg]];
      case 'take': case 'steal': return [[name, arg]];
      case 'poke': { const i = arg.indexOf('>'); return [['poke', arg.slice(0, i), pt(arg.slice(i + 1))]]; }
      case 'tag': return [['chase', arg]];
      case 'toss': case 'punt': case 'wait': return [[name, Number(arg)]];
      case 'say': return [['say', arg.replace(/_/g, ' '), speed]];
      case 'face': return [['face', pt(arg)]];
      case 'pose': return [['pose', arg as Pose]];
      case 'bib': return [['bib', arg === '1']];
      case 'tail': return [['tail', arg === '1']];
      case 'step': return [['step', Number(arg) - 1]];
    }
    throw new Error('Befehl unbekannt: ' + w);
  });
}
export function kid(key: string, text: string, balls: string[]): Kid {
  const [id, color, at, ...rest] = key.split(' '), k: Kid = { id, name: id, color: color as Shirt, at: pt(at), cmds: commands(text) };
  rest.forEach((r) => { if (r === '^') k.adult = true; else if (r === '+') k.bib = true; else if (r === '~') k.tail = true; else if (r[0] === '#') k.tag = r.slice(1).replace(/_/g, ' '); else if (r[0] === '@') k.face = pt(r.slice(1)); else if (balls.includes(r)) k.ball = r; else throw new Error(`Angabe unbekannt: ${r} bei ${id}`); });
  return k;
}
