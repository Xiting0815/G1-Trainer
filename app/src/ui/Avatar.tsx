import { useEffect, useState } from 'preact/hooks';
import { cachedPhoto, getPhoto, photoVersion } from '../state/photos';
import type { Kid } from '../state/types';

/** Rundes Kinderbild; ohne Foto die Initialen */
export function Avatar({ kid, size = 40 }: { kid: Pick<Kid, 'id' | 'name'>; size?: number }) {
  const v = photoVersion.value;
  const [url, setUrl] = useState<string | null | undefined>(cachedPhoto(kid.id));
  useEffect(() => { let on = true; getPhoto(kid.id).then((u) => on && setUrl(u)); return () => { on = false; }; }, [kid.id, v]);
  const ini = kid.name.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  return (
    <span class="avatar" style={{ width: size + 'px', height: size + 'px', fontSize: Math.round(size * 0.38) + 'px' }} aria-hidden="true">
      {url ? <img src={url} alt="" /> : ini}
    </span>
  );
}
