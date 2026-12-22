export interface AnimCtrl { play(): void; pause(): void; toggle(): void; isPlaying(): boolean; setSpeed(s: number): void; destroy(): void; el: SVGSVGElement }
declare const Animator: { create(el: HTMLElement, animation: unknown, opts?: { autoplay?: boolean; speed?: number }): AnimCtrl };
export default Animator;
