import { Avatar } from '../../ui/Avatar';
import type { Kid } from '../../state/types';

/** Foto des Kindes, sonst Initialen */
export function KidAvatar({ kid, size = 40 }: { kid: Pick<Kid, 'id' | 'name'>; size?: number }) {
  return <Avatar kid={kid} size={size} />;
}

/** Bild aus Datei laden, quadratisch zuschneiden, auf 512 px verkleinern, JPEG 0.8 */
export function resizePhoto(file: File, max = 512): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const m = Math.min(img.naturalWidth, img.naturalHeight), S = Math.min(max, m);
      const c = document.createElement('canvas'); c.width = c.height = S;
      c.getContext('2d')!.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, S, S);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Das Bild konnte nicht gelesen werden.')); };
    img.src = url;
  });
}
