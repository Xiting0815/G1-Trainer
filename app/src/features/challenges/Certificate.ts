/* Urkunde als PNG (1080×1350), lokal gezeichnet */
import type { Level } from '../../content/challenges';

const LEVEL: Record<NonNullable<Level>, { label: string; color: string }> = {
  bronze: { label: 'Bronze', color: '#c08552' }, silber: { label: 'Silber', color: '#c9cdd2' }, gold: { label: 'Gold', color: '#e3b341' },
};
const BG = '#15171a', CARD = '#22262b', INK = '#f3f3f0', SOFT = '#9da3aa', ACCENT = '#e9ff70';

function shield(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const h = w * 1.15;
  c.beginPath();
  c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * 0.55);
  c.quadraticCurveTo(x + w, y + h * 0.85, x + w / 2, y + h);
  c.quadraticCurveTo(x, y + h * 0.85, x, y + h * 0.55); c.closePath();
}

/** Text auf eine Breite kleiner setzen */
function fit(c: CanvasRenderingContext2D, text: string, weight: number, size: number, family: string, max: number) {
  let s = size;
  do { c.font = `${weight} ${s}px ${family}`; s -= 4; } while (c.measureText(text).width > max && s > 28);
}

export async function certificatePng(kidName: string, title: string, level: Level, date: string, club: string): Promise<Blob> {
  try { await Promise.all([document.fonts.load('700 96px Archivo'), document.fonts.load('500 40px Inter')]); } catch { /* Systemschrift */ }
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  const head = 'Archivo, system-ui, sans-serif', body = 'Inter, system-ui, sans-serif';
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  c.fillStyle = CARD; c.beginPath(); c.roundRect(60, 60, W - 120, H - 120, 48); c.fill();
  // Wappen
  c.fillStyle = INK; shield(c, W / 2 - 60, 130, 120); c.fill();
  c.fillStyle = BG; c.font = `700 56px ${head}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G1', W / 2, 192);
  c.fillStyle = SOFT; c.font = `500 36px ${body}`; c.fillText(club, W / 2, 330);
  c.fillStyle = INK; c.font = `700 110px ${head}`; c.fillText('Urkunde', W / 2, 450);
  c.fillStyle = ACCENT; c.fillRect(W / 2 - 60, 520, 120, 8);
  fit(c, kidName, 700, 120, head, W - 240); c.fillStyle = INK; c.fillText(kidName, W / 2, 640);
  c.fillStyle = SOFT; c.font = `500 40px ${body}`; c.fillText('hat geschafft:', W / 2, 740);
  fit(c, title, 700, 60, head, W - 240); c.fillStyle = INK; c.fillText(title, W / 2, 815);
  // Medaille
  const lv = level ? LEVEL[level] : null;
  if (lv) {
    c.fillStyle = lv.color; c.beginPath(); c.arc(W / 2, 1010, 120, 0, Math.PI * 2); c.fill();
    c.strokeStyle = BG; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, 1010, 92, 0, Math.PI * 2); c.stroke();
    c.fillStyle = BG; c.font = `700 52px ${head}`; c.fillText(lv.label, W / 2, 1012);
  }
  c.fillStyle = SOFT; c.font = `500 34px ${body}`; c.fillText(date, W / 2, 1200);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Bild konnte nicht erstellt werden'))), 'image/png'));
}
