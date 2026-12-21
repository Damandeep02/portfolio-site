export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of v between a and b */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Timeline of the pinned story, measured in viewport heights scrolled. */
export const T = {
  zoom: [0.12, 1.3],
  words: [1.15, 3.0],
  drop: 3.2,
  dark: [3.75, 4.25],
  projector: [4.05, 4.4],
  slides: 4.45,
  perSlide: 0.95,
} as const;

export const storyLength = (slides: number) => T.slides + slides * T.perSlide;

export function scrollToY(y: number) {
  window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });
}
