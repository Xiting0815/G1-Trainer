import { useEffect, useState } from 'preact/hooks';
/** Aktuelle Zeit, die sich alle `ms` erneuert */
export function useNow(ms = 1000, on = true): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!on) return; const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms, on]);
  return now;
}
