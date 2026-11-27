import { Injectable, inject } from '@angular/core';
import { Task } from '../models/task.model';
import { LanguageService } from './language';

export type NotificationState = 'granted' | 'denied' | 'prompt' | 'unsupported';

/**
 * Recordatorios de tareas con la Web Notifications API.
 *
 * Limitación de la web: sin un servidor de push, los recordatorios se programan
 * con temporizadores, así que solo se disparan mientras la app está abierta o en
 * segundo plano. Al abrir la app se reprograman todos los pendientes.
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private language = inject(LanguageService);

  private readonly ENABLED_KEY = 'notifications_enabled';
  private readonly ASKED_KEY = 'notifications_asked';
  /** setTimeout no admite retrasos mayores a ~24.8 días. */
  private readonly MAX_DELAY = 2_147_483_647;

  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  get isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  getState(): NotificationState {
    if (!this.isSupported) return 'unsupported';
    const permission = Notification.permission;
    return permission === 'default' ? 'prompt' : permission;
  }

  /** Permiso concedido y no desactivado por el usuario dentro de la app. */
  isEnabled(): boolean {
    return this.getState() === 'granted' && localStorage.getItem(this.ENABLED_KEY) !== 'false';
  }

  /** Si ya se le preguntó al usuario (para no insistir al guardar cada tarea). */
  get hasAsked(): boolean {
    return localStorage.getItem(this.ASKED_KEY) === 'true';
  }

  markAsked(): void {
    localStorage.setItem(this.ASKED_KEY, 'true');
  }

  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) return false;
    this.markAsked();
    const result = await Notification.requestPermission();
    const granted = result === 'granted';
    if (granted) {
      localStorage.setItem(this.ENABLED_KEY, 'true');
    }
    return granted;
  }

  disable(): void {
    localStorage.setItem(this.ENABLED_KEY, 'false');
    this.cancelAll();
  }

  /** Reprograma los recordatorios de todas las tareas pendientes. */
  syncAll(tasks: Task[]): void {
    this.cancelAll();
    tasks.forEach(task => this.schedule(task));
  }

  schedule(task: Task): void {
    this.cancel(task.id);
    if (!this.isEnabled() || task.completed || !task.dueDate) return;

    const delay = new Date(task.dueDate).getTime() - Date.now();
    if (delay <= 0 || delay > this.MAX_DELAY) return;

    this.timers.set(task.id, setTimeout(() => this.show(task), delay));
  }

  cancel(taskId: string): void {
    const timer = this.timers.get(taskId);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(taskId);
    }
  }

  cancelAll(): void {
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }

  private async show(task: Task): Promise<void> {
    this.timers.delete(task.id);
    if (!this.isEnabled()) return;

    const title = this.language.translate('notif.reminderTitle');
    const options: NotificationOptions = {
      body: this.language.translate('notif.reminderBody', { title: task.title }),
      icon: 'icons/icon-192x192.png',
      // Silueta transparente: Android dibuja la insignia solo con el canal alfa
      badge: 'icons/badge-96x96.png',
      tag: task.id,
      data: {
        taskId: task.id,
        // Angular service worker: al tocar la notificación, enfocar/abrir la app
        onActionClick: {
          default: { operation: 'focusLastFocusedOrOpen', url: '/tabs/home' }
        }
      }
    };

    try {
      // En Android/Chrome las notificaciones deben mostrarse desde el service worker.
      const registration = await navigator.serviceWorker?.getRegistration();
      if (registration) {
        await registration.showNotification(title, options);
      } else {
        new Notification(title, options);
      }
    } catch {
      // El navegador rechazó la notificación; no hay nada más que hacer.
    }
  }
}
