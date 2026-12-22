/* Fake-localStorage für Unit-Tests */
export function fakeStorage(opts: { failKey?: (k: string) => boolean } = {}) {
  const mem: Record<string, string> = {};
  const ls = {
    getItem: (k: string) => (k in mem ? mem[k] : null),
    setItem: (k: string, v: string) => { if (opts.failKey && opts.failKey(k)) throw new Error('QuotaExceededError'); mem[k] = String(v); },
    removeItem: (k: string) => { delete mem[k]; },
    key: (i: number) => Object.keys(mem)[i] ?? null,
    get length() { return Object.keys(mem).length; },
    clear: () => { for (const k of Object.keys(mem)) delete mem[k]; },
  };
  (globalThis as any).localStorage = ls;
  return { mem, opts };
}
export const PNG = 'data:image/png;base64,iVBORw0KGgo=';
