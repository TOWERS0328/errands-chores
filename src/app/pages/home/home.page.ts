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

interface LandscapeScene {
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  hill1Top: string;
  hill1Bottom: string;
  hill2Top: string;
  hill2Bottom: string;
  sunX: number;
  sunY: number;
  sunColor: string;
  moonX: number;
  moonY: number;
  cloudColor: string;
  showSun: boolean;
  showMoon: boolean;
  showStars: boolean;
  showClouds: boolean;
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

  landscape!: LandscapeScene;

  ngOnInit() {
    this.buildLandscape();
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

  buildLandscape() {
    const h = new Date().getHours();

    if (h >= 5 && h < 12) {
      this.landscape = {
        skyTop: '#FF6B9D', skyBottom: '#FFB347',
        groundTop: '#C84B8A', groundBottom: '#8B2252',
        hill1Top: '#9B2D6E', hill1Bottom: '#6B1444',
        hill2Top: '#B8407E', hill2Bottom: '#7A2050',
        sunX: 60, sunY: 55, sunColor: '#FFE566',
        moonX: 0, moonY: 0, cloudColor: '#FFD4E8',
        showSun: true, showMoon: false, showStars: false, showClouds: true
      };
    } else if (h >= 12 && h < 17) {
      this.landscape = {
        skyTop: '#4FC3F7', skyBottom: '#81E2C8',
        groundTop: '#2ECC71', groundBottom: '#1A8A4A',
        hill1Top: '#27AE60', hill1Bottom: '#145A32',
        hill2Top: '#52BE80', hill2Bottom: '#1E8449',
        sunX: 290, sunY: 30, sunColor: '#FFEC3D',
        moonX: 0, moonY: 0, cloudColor: '#FFFFFF',
        showSun: true, showMoon: false, showStars: false, showClouds: true
      };
    } else if (h >= 17 && h < 20) {
      this.landscape = {
        skyTop: '#8E44AD', skyBottom: '#E67E22',
        groundTop: '#6C3483', groundBottom: '#4A235A',
        hill1Top: '#5B2C6F', hill1Bottom: '#3B1A47',
        hill2Top: '#7D3C98', hill2Bottom: '#4A235A',
        sunX: 300, sunY: 75, sunColor: '#FF8C00',
        moonX: 0, moonY: 0, cloudColor: '#F0A0C0',
        showSun: true, showMoon: false, showStars: false, showClouds: true
      };
    } else {
      this.landscape = {
        skyTop: '#1A0533', skyBottom: '#2C1654',
        groundTop: '#2C0F5A', groundBottom: '#1A0533',
        hill1Top: '#3D1478', hill1Bottom: '#1F0A3D',
        hill2Top: '#4A1980', hill2Bottom: '#280D50',
        sunX: 0, sunY: 0, sunColor: 'transparent',
        moonX: 70, moonY: 30, cloudColor: 'transparent',
        showSun: false, showMoon: true, showStars: true, showClouds: false
      };
    }
  }

  setFilter(filter: FilterType) {
    this.currentFilterSubject.next(filter);
  }

  async refreshTasks(event: CustomEvent) {
    this.currentDate = new Date();
    this.buildLandscape();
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
    await this.taskActions.complete(taskId);
  }

  async snoozeTask(taskId: string) {
    await this.taskActions.postpone(taskId);
  }

  async removeTask(taskId: string) {
    await this.taskActions.delete(taskId);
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
