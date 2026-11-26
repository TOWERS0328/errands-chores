import { Injectable } from '@angular/core';

/**
 * Vibración háptica vía Web Vibration API.
 * Funciona en Android/Chrome; en iOS Safari no existe y se ignora en silencio.
 */
@Injectable({
  providedIn: 'root'
})
export class HapticService {
  private vibrate(pattern: number | number[]): void {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Algunos navegadores bloquean la vibración sin interacción previa.
    }
  }

  async impactLight(): Promise<void> { this.vibrate(10); }
  async impactMedium(): Promise<void> { this.vibrate(20); }
  async impactHeavy(): Promise<void> { this.vibrate(30); }
  async selectionChanged(): Promise<void> { this.vibrate(5); }
  async success(): Promise<void> { this.vibrate([50, 30, 50]); }
  async error(): Promise<void> { this.vibrate([100, 50, 100]); }
}
