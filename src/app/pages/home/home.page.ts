import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonIcon, IonContent, IonRefresher, IonRefresherContent
} from '@ionic/angular/standalone';
import { BehaviorSubject, combineLatest, Observable, map } from 'rxjs';

import { TaskService } from '../../core/services/task';
import { TaskActionsService } from '../../core/services/task-actions';
import { TaskModalService } from '../../core/services/task-modal.service';
import { LanguageService } from '../../core/services/language';
import { PwaService } from '../../core/services/pwa';
import { Task } from '../../core/models/task.model';

import { SwipeActionsComponent } from '../../shared/swipe-actions/swipe-actions.component';
import { TaskCardComponent } from '../../shared/task-card/task-card.component';
import { SkeletonCardComponent } from '../../shared/skeleton-card/skeleton-card.component';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalDatePipe } from '../../shared/pipes/local-date.pipe';

type FilterType = 'all' | 'today' | 'highPriority';

interface FilterOption {
  id: FilterType;
  icon: string;
}

/** Aviso generado a partir de tareas vencidas o que vencen hoy. */
interface TaskAlert {
  task: Task;
  overdue: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonIcon, IonContent, IonRefresher, IonRefresherContent,
    SwipeActionsComponent,
    TaskCardComponent,
    SkeletonCardComponent,
    EmptyStateComponent,
    TranslatePipe,
    LocalDatePipe,
  ]
})
export class HomePage implements OnInit {
  taskService = inject(TaskService);
  private taskActions = inject(TaskActionsService);
  private taskModal = inject(TaskModalService);
  private language = inject(LanguageService);
  pwa = inject(PwaService);

  /** Invitación a instalar: se ve en el navegador (no instalada) hasta que se instala o se cierra. */
  private readonly INSTALL_CARD_KEY = 'install_card_dismissed';
  private installCardDismissed = !!localStorage.getItem(this.INSTALL_CARD_KEY);

  get installCard(): 'prompt' | 'ios' | null {
    if (this.installCardDismissed || this.pwa.isStandalone) return null;
    if (this.pwa.canInstall) return 'prompt';
    if (this.pwa.isIos) return 'ios';
    return null;
  }

  async installApp() {
    await this.pwa.install();
    if (!this.pwa.canInstall) this.dismissInstallCard();
  }

  dismissInstallCard() {
    this.installCardDismissed = true;
    localStorage.setItem(this.INSTALL_CARD_KEY, '1');
  }

  private readonly DISMISSED_KEY = 'dismissed_alerts';

  isLoading = true;
  currentDate = new Date();

  filters: FilterOption[] = [
    { id: 'all', icon: 'layers-outline' },
    { id: 'today', icon: 'today-outline' },
    { id: 'highPriority', icon: 'flag-outline' }
  ];
  private currentFilterSubject = new BehaviorSubject<FilterType>('all');
  currentFilter$ = this.currentFilterSubject.asObservable();

  filteredTasks$!: Observable<Task[]>;
  pendingCount$!: Observable<number>;

  showAlerts = false;
  private dismissedSubject = new BehaviorSubject<string[]>(this.loadDismissed());
  alerts$!: Observable<TaskAlert[]>;

  /** La ayuda de deslizar se muestra hasta que el usuario hace su primer gesto. */
  private readonly SWIPE_HINT_KEY = 'swipe_hint_seen';
  showSwipeHint = !localStorage.getItem(this.SWIPE_HINT_KEY);

  ngOnInit() {
    this.initializeObservables();
    this.taskService.loadTasks().finally(() => { this.isLoading = false; });
  }

  private initializeObservables() {
    const pending$ = this.taskService.tasks$.pipe(
      map(tasks => tasks.filter(t => t.status === 'pending'))
    );

    this.pendingCount$ = pending$.pipe(map(tasks => tasks.length));

    this.filteredTasks$ = combineLatest([pending$, this.currentFilter$]).pipe(
      map(([tasks, filter]) => {
        const sorted = [...tasks].sort((a, b) => this.dueTime(a) - this.dueTime(b));
        switch (filter) {
          case 'highPriority':
            return sorted.filter(t => t.priority === 'high');
          case 'today': {
            const today = new Date().toDateString();
            return sorted.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === today);
          }
          default:
            return sorted;
        }
      })
    );

    this.alerts$ = combineLatest([pending$, this.dismissedSubject]).pipe(
      map(([tasks, dismissed]) => {
        const now = new Date();
        const endOfToday = new Date(now);
        endOfToday.setHours(23, 59, 59, 999);
        return tasks
          .filter(t => t.dueDate && new Date(t.dueDate) <= endOfToday && !dismissed.includes(this.alertId(t)))
          .sort((a, b) => this.dueTime(a) - this.dueTime(b))
          .map(task => ({ task, overdue: new Date(task.dueDate!) < now }));
      })
    );
  }

  private dueTime(task: Task): number {
    return task.dueDate ? new Date(task.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
  }

  /** El aviso se identifica por tarea + fecha, así reaparece si se pospone. */
  private alertId(task: Task): string {
    return `${task.id}@${task.dueDate}`;
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return this.language.translate('home.greeting.morning');
    if (hour < 18) return this.language.translate('home.greeting.afternoon');
    return this.language.translate('home.greeting.evening');
  }

  setFilter(filter: FilterType) {
    this.currentFilterSubject.next(filter);
  }

  async refreshTasks(event: CustomEvent) {
    this.currentDate = new Date();
    await this.taskService.loadTasks();
    (event.target as HTMLIonRefresherElement).complete();
  }

  // ========== AVISOS ==========

  toggleAlerts() {
    this.showAlerts = !this.showAlerts;
  }

  closeAlerts() {
    this.showAlerts = false;
  }

  alertMessage(alert: TaskAlert): string {
    return this.language.translate(alert.overdue ? 'home.alert.overdue' : 'home.alert.today', {
      title: alert.task.title
    });
  }

  async openAlert(alert: TaskAlert) {
    this.showAlerts = false;
    await this.openCreateTask(alert.task);
  }

  clearAllAlerts(alerts: TaskAlert[]) {
    const dismissed = [...this.dismissedSubject.getValue(), ...alerts.map(a => this.alertId(a.task))];
    // Guardar solo los últimos 200 para no crecer indefinidamente
    const trimmed = dismissed.slice(-200);
    localStorage.setItem(this.DISMISSED_KEY, JSON.stringify(trimmed));
    this.dismissedSubject.next(trimmed);
    this.showAlerts = false;
  }

  private loadDismissed(): string[] {
    try {
      return JSON.parse(localStorage.getItem(this.DISMISSED_KEY) || '[]');
    } catch {
      return [];
    }
  }

  // ========== ACCIONES ==========

  async markAsDone(taskId: string) {
    this.markSwipeHintSeen();
    await this.taskActions.complete(taskId);
  }

  async snoozeTask(taskId: string) {
    this.markSwipeHintSeen();
    await this.taskActions.postpone(taskId);
  }

  async removeTask(taskId: string) {
    this.markSwipeHintSeen();
    await this.taskActions.delete(taskId);
  }

  private markSwipeHintSeen() {
    if (!this.showSwipeHint) return;
    this.showSwipeHint = false;
    localStorage.setItem(this.SWIPE_HINT_KEY, '1');
  }

  async openCreateTask(task?: Task) {
    await this.taskModal.openCreateTask(task);
  }

  trackById(_: number, task: Task): string {
    return task.id;
  }

  get emptyStateTitle(): string {
    return this.language.translate(`home.empty.${this.currentFilterSubject.getValue()}`);
  }

  get emptyStateMessage(): string {
    return this.language.translate(`home.emptyMessage.${this.currentFilterSubject.getValue()}`);
  }
}
