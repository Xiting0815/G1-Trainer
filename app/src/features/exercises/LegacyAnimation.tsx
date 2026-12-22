import { useEffect, useRef } from 'preact/hooks';
import Animator, { type AnimCtrl } from '../../legacy/animator.js';

/** Alte v1-Animation; wird erst gebaut, wenn sie in die Nähe des Bildschirms kommt */
export function LegacyAnimation({ animation, autoplay = false }: { animation: unknown; autoplay?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || !animation) return;
    let ctrl: AnimCtrl | null = null;
    const mount = () => { if (ctrl) return; try { ctrl = Animator.create(el, animation, { autoplay, speed: 1 }); } catch (e) { console.warn('Animation fehlgeschlagen', e); } };
    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io!.disconnect(); mount(); } }, { rootMargin: '300px 0px' });
      io.observe(el);
    } else mount();
    return () => { io?.disconnect(); ctrl?.destroy(); };
  }, [animation]);
  return <div class="legacy-anim" ref={ref} data-legacy-anim />;
}
