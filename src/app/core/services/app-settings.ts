import { Injectable } from '@angular/core';

/** Preferencias simples del usuario guardadas en localStorage. */
@Injectable({ providedIn: 'root' })
export class AppSettingsService {
  private readonly DEFAULT_TIME_KEY = 'default_task_time';
  private readonly ONBOARDING_KEY = 'hasSeenOnboarding';

  /** Hora por defecto ("HH:mm") para tareas nuevas. */
  get defaultTime(): string {
    return localStorage.getItem(this.DEFAULT_TIME_KEY) || '09:00';
  }

  set defaultTime(value: string) {
    localStorage.setItem(this.DEFAULT_TIME_KEY, value);
  }

  /** Próxima fecha con la hora predeterminada: hoy si aún no pasó, si no mañana. */
  nextDefaultDueDate(): Date {
    const [h, m] = this.defaultTime.split(':').map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    if (date <= new Date()) {
      date.setDate(date.getDate() + 1);
    }
    return date;
  }

  get hasSeenOnboarding(): boolean {
    return localStorage.getItem(this.ONBOARDING_KEY) === 'true';
  }

  completeOnboarding(): void {
    localStorage.setItem(this.ONBOARDING_KEY, 'true');
  }
}
