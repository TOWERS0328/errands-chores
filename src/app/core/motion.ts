/**
 * Movimiento de la app: curvas y duraciones compartidas + respeto a "reducir movimiento".
 * Las mismas curvas existen en CSS como --ease-out / --ease-in-out / --ease-drawer (global.scss).
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/** Resorte suave para lo que sigue al dedo (vuelta de la tarjeta al soltar). */
export const SPRING_SNAP = { type: 'spring', duration: 0.45, bounce: 0.2 } as const;

let disabledForTests = false;

/** Las pruebas desactivan las animaciones para que los gestos resuelvan al instante. */
export function disableMotionForTests(): void {
  disabledForTests = true;
}

/** false = sin animaciones JS (pruebas). */
export function motionEnabled(): boolean {
  return !disabledForTests && typeof window !== 'undefined';
}

/** Con "reducir movimiento" se quitan desplazamientos y escalas; se conservan los fundidos. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
