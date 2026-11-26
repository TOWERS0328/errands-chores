import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { formatDate } from '@angular/common';
import {
  IonContent, IonIcon, IonSearchbar, IonButton, IonHeader, IonToolbar, IonTitle, IonButtons,
  ModalController
} from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';

import { TaskService } from '../../core/services/task';
import { TaskActionsService } from '../../core/services/task-actions';
import { LanguageService } from '../../core/services/language';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalDatePipe } from '../../shared/pipes/local-date.pipe';
import { Task } from '../../core/models/task.model';

import { TaskCardComponent } from '../../shared/task-card/task-card.component';
import { SwipeActionsComponent } from '../../shared/swipe-actions/swipe-actions.component';
import { TaskModalService } from '../../core/services/task-modal.service';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state.component';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  hasTasks: boolean;
  taskCount: number;
  completedCount: number;
}

type PriorityFilter = 'all' | 'high' | 'medium' | 'low';
type ViewMode = 'history' | 'day-detail';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.page.html',
  styleUrls: ['./calendar.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent, IonIcon, IonSearchbar, IonButton,
    TaskCardComponent,
    SwipeActionsComponent,
    EmptyStateComponent,
    TranslatePipe,
    LocalDatePipe,
  ]
})
export class CalendarPage implements OnInit, OnDestroy {
  private taskService = inject(TaskService);
  private taskActions = inject(TaskActionsService);
  private modalCtrl = inject(ModalController);
  private taskModal = inject(TaskModalService);
  private language = inject(LanguageService);

  calendarGrid: CalendarDay[] = [];

  viewDate: Date = new Date();
  selectedDate: Date | null = null;

  allTasks: Task[] = [];
  filteredTasks: Task[] = [];
  agendaTasks: Task[] = [];

  // Filtros y búsqueda
  searchQuery: string = '';
  activePriorityFilter: PriorityFilter = 'all';
  viewMode: ViewMode = 'history';
  showSearch: boolean = false;

  private subs = new Subscription();

  ngOnInit() {
    this.subs.add(this.taskService.tasks$.subscribe(tasks => {
      this.allTasks = tasks;
      this.generateCalendar();
      this.applyFilters();
    }));
    // El primer día de la semana depende del idioma
    this.subs.add(this.language.currentLanguage$.subscribe(() => this.generateCalendar()));
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  /** 0 = domingo (inglés), 1 = lunes (español). */
  private get firstDayOfWeek(): number {
    return this.language.getCurrentLanguage() === 'es' ? 1 : 0;
  }

  get weekDays(): string[] {
    // El 1 de enero de 2023 fue domingo
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(2023, 0, 1 + ((i + this.firstDayOfWeek) % 7));
      const label = formatDate(day, 'EEE', this.language.locale).replace('.', '');
      return label.charAt(0).toUpperCase() + label.slice(1);
    });
  }

  // ==========================================
  // BÚSQUEDA
  // ==========================================

  toggleSearch(): void {
    this.showSearch = !this.showSearch;
    if (!this.showSearch) {
      this.clearSearch();
    }
  }

  clearSelection(): void {
    this.selectedDate = null;
    this.viewMode = 'history';
    this.generateCalendar();
    this.applyFilters();
  }

  // ==========================================
  // CALENDARIO
  // ==========================================

  generateCalendar() {
    this.calendarGrid = [];
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startingDayIndex = (firstDayOfMonth.getDay() - this.firstDayOfWeek + 7) % 7;

    // Días mes anterior
    for (let i = 0; i < startingDayIndex; i++) {
      const d = new Date(year, month, 0 - (startingDayIndex - 1 - i));
      this.calendarGrid.push(this.createDayObject(d, false));
    }

    // Días mes actual
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const d = new Date(year, month, i);
      this.calendarGrid.push(this.createDayObject(d, true));
    }

    // Completar grid (6 filas x 7 días = 42)
    const remainingSlots = 42 - this.calendarGrid.length;
    for (let i = 1; i <= remainingSlots; i++) {
      const d = new Date(year, month + 1, i);
      this.calendarGrid.push(this.createDayObject(d, false));
    }
  }

  createDayObject(date: Date, isCurrentMonth: boolean): CalendarDay {
    const today = new Date();
    const dayTasks = this.allTasks.filter(t => {
      if (!t.dueDate) return false;
      const taskDate = new Date(t.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });

    const pendingTasks = dayTasks.filter(t => t.status === 'pending');
    const completedTasks = dayTasks.filter(t => t.status === 'completed');

    return {
      date,
      isCurrentMonth,
      isToday: date.toDateString() === today.toDateString(),
      isSelected: this.selectedDate ? date.toDateString() === this.selectedDate.toDateString() : false,
      hasTasks: dayTasks.length > 0,
      taskCount: dayTasks.length,
      completedCount: completedTasks.length
    };
  }

  prevMonth() {
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() - 1, 1);
    this.generateCalendar();
  }

  nextMonth() {
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1, 1);
    this.generateCalendar();
  }

  selectDay(day: CalendarDay) {
    if (this.selectedDate && day.date.toDateString() === this.selectedDate.toDateString()) {
      // Deseleccionar si toca el mismo día
      this.selectedDate = null;
      this.viewMode = 'history';
    } else {
      this.selectedDate = day.date;
      this.viewMode = 'day-detail';
      this.openDayModal(day);
    }
    this.generateCalendar();
    this.applyFilters();
  }

  goToToday() {
    this.viewDate = new Date();
    this.selectedDate = new Date();
    this.viewMode = 'day-detail';
    this.generateCalendar();
    this.applyFilters();
    const todayDay = this.calendarGrid.find(d => d.isToday);
    if (todayDay) {
      this.openDayModal(todayDay);
    }
  }

  // ==========================================
  // FILTROS Y BÚSQUEDA
  // ==========================================

  onSearchChange(event: CustomEvent) {
    this.searchQuery = (event.detail.value ?? '').toLowerCase();
    this.applyFilters();
  }

  setPriorityFilter(filter: PriorityFilter) {
    this.activePriorityFilter = filter;
    this.applyFilters();
  }

  applyFilters() {
    let tasks = this.allTasks;

    // Filtrar por búsqueda
    if (this.searchQuery.trim()) {
      tasks = tasks.filter(t =>
        t.title.toLowerCase().includes(this.searchQuery) ||
        (t.description && t.description.toLowerCase().includes(this.searchQuery))
      );
    }

    // Filtrar por prioridad
    if (this.activePriorityFilter !== 'all') {
      tasks = tasks.filter(t => t.priority === this.activePriorityFilter);
    }

    // Si hay día seleccionado, mostrar solo ese día
    if (this.viewMode === 'day-detail' && this.selectedDate) {
      this.agendaTasks = tasks.filter(t => {
        if (!t.dueDate) return false;
        const taskDate = new Date(t.dueDate);
        return taskDate.toDateString() === this.selectedDate!.toDateString();
      });
    } else {
      // Modo historial: todas las tareas ordenadas por fecha
      this.filteredTasks = [...tasks].sort((a, b) => {
        const dateA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
        const dateB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
        return dateB - dateA; // Más recientes primero
      });
    }
  }

  clearSearch() {
    this.searchQuery = '';
    this.applyFilters();
  }

  // ==========================================
  // MODAL DEL DÍA (Vista tipo imagen)
  // ==========================================

  async openDayModal(day: CalendarDay) {
    const modal = await this.modalCtrl.create({
      component: DayTasksModalComponent,
      componentProps: {
        date: day.date,
        tasks: this.allTasks.filter(t => {
          if (!t.dueDate) return false;
          const taskDate = new Date(t.dueDate);
          return taskDate.toDateString() === day.date.toDateString();
        })
      },
      breakpoints: [0, 0.75, 0.95],
      initialBreakpoint: 0.75,
      handleBehavior: 'cycle',
      cssClass: 'day-tasks-modal'
    });

    await modal.present();
    const { data } = await modal.onWillDismiss<{ task?: Task; create?: boolean }>();
    if (data?.task) {
      await this.openCreateTask(data.task);
    } else if (data?.create) {
      await this.openCreateTask(undefined, day.date);
    }
  }

  // ==========================================
  // ACCIONES
  // ==========================================

  async openCreateTask(task?: Task, date?: Date) {
    await this.taskModal.openCreateTask(task, {
      cssClass: 'bottom-sheet-modal',
      date: date ?? this.selectedDate ?? undefined
    });
  }

  async completeTask(taskId: string) {
    await this.taskActions.complete(taskId);
  }

  async deleteTask(taskId: string) {
    await this.taskActions.delete(taskId);
  }

  async postponeTask(taskId: string) {
    await this.taskActions.postpone(taskId);
  }

  trackById(_: number, task: Task): string {
    return task.id;
  }

  // ==========================================
  // HELPERS
  // ==========================================

  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      high: '#EF4444',    // Rojo
      medium: '#F59E0B',  // Amarillo/Naranja
      low: '#10B981'      // Verde
    };
    return colors[priority] || '#6B7280';
  }

  formatTaskTime(dueDate?: string): string {
    if (!dueDate) return '';
    return formatDate(dueDate, this.language.dateFormat('time'), this.language.locale);
  }

  getTaskDateLabel(dueDate?: string): string {
    if (!dueDate) return this.language.translate('common.noDate');
    const date = new Date(dueDate).toDateString();
    const offset = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toDateString();
    };

    if (date === offset(0)) return this.language.translate('common.today');
    if (date === offset(-1)) return this.language.translate('common.yesterday');
    if (date === offset(1)) return this.language.translate('common.tomorrow');
    return '';
  }

  getCompletedCount(): number {
    return this.agendaTasks.filter(t => t.status === 'completed').length;
  }
}

// ==========================================
// MODAL COMPONENT - Tareas del día
// ==========================================
@Component({
  selector: 'app-day-tasks-modal',
  template: `
    <ion-header class="ion-no-border modal-header">
      <ion-toolbar>
        <ion-title>{{ date | localDate:'dayLong' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()" [attr.aria-label]="'common.close' | translate">
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="day-modal-content">
      <!-- Empty state -->
      <div class="empty-day" *ngIf="tasks.length === 0">
        <ion-icon name="calendar-clear-outline"></ion-icon>
        <p>{{ 'calendar.noTasksDay' | translate }}</p>
        <ion-button fill="clear" (click)="create()">
          <ion-icon name="add-circle-outline" slot="start"></ion-icon>
          {{ 'calendar.addTask' | translate }}
        </ion-button>
      </div>

      <!-- Timeline de tareas -->
      <div class="tasks-timeline" *ngIf="tasks.length > 0">
        <div
          *ngFor="let task of tasks; let i = index"
          class="task-block"
          [style.--priority-color]="getPriorityColor(task.priority)"
          [class.completed]="task.status === 'completed'"
          (click)="edit(task)">

          <div class="time-badge">
            {{ task.dueDate ? (task.dueDate | localDate:'time') : ('calendar.noTime' | translate) }}
          </div>

          <div class="task-content">
            <h4 class="task-title">{{ task.title }}</h4>
            <p class="task-desc" *ngIf="task.description">{{ task.description }}</p>

            <div class="task-meta">
              <span class="priority-badge" [style.background]="getPriorityColor(task.priority)">
                {{ 'priority.' + task.priority | translate }}
              </span>
              <span class="status-badge" *ngIf="task.status === 'completed'">
                <ion-icon name="checkmark-circle"></ion-icon> {{ 'calendar.doneBadge' | translate }}
              </span>
            </div>
          </div>

          <!-- Indicador de timeline -->
          <div class="timeline-connector" *ngIf="i < tasks.length - 1"></div>
        </div>
      </div>
    </ion-content>
  `,
  standalone: true,
  imports: [
    CommonModule, TranslatePipe, LocalDatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent
  ],
  styles: [`
    .modal-header {
      --background: transparent;

      ion-title {
        font-weight: 700;
        font-size: 18px;
      }
    }

    .day-modal-content {
      --background: var(--app-bg);
    }

    .empty-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: var(--app-text-tertiary);

      ion-icon {
        font-size: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      p {
        font-size: 16px;
        margin: 0;
      }
    }

    .tasks-timeline {
      padding: 16px 20px 40px;
    }

    .task-block {
      background: var(--app-surface);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 12px;
      position: relative;
      border-left: 4px solid var(--priority-color);
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;

      &:active {
        transform: scale(0.98);
        box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      }

      &.completed {
        opacity: 0.7;
        border-left-color: #10B981;

        .task-title {
          text-decoration: line-through;
        }
      }

      .time-badge {
        position: absolute;
        top: -10px;
        right: 16px;
        background: var(--priority-color);
        color: white;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 700;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }

      .task-content {
        margin-top: 8px;

        .task-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--app-text);
          margin: 0 0 8px 0;
          line-height: 1.4;
        }

        .task-desc {
          font-size: 14px;
          color: var(--app-text-secondary);
          margin: 0 0 12px 0;
          line-height: 1.5;
        }

        .task-meta {
          display: flex;
          gap: 8px;
          align-items: center;

          .priority-badge {
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: white;
          }

          .status-badge {
            display: flex;
            align-items: center;
            gap: 4px;
            color: #10B981;
            font-size: 13px;
            font-weight: 600;

            ion-icon {
              font-size: 16px;
            }
          }
        }
      }

      .timeline-connector {
        position: absolute;
        left: 24px;
        bottom: -12px;
        width: 2px;
        height: 12px;
        background: var(--app-border);
      }
    }
  `]
})
export class DayTasksModalComponent {
  private modalCtrl = inject(ModalController);

  date: Date = new Date();
  tasks: Task[] = [];

  dismiss() {
    this.modalCtrl.dismiss();
  }

  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      high: '#EF4444',
      medium: '#F59E0B',
      low: '#10B981'
    };
    return colors[priority] || '#6B7280';
  }

  edit(task: Task) {
    this.modalCtrl.dismiss({ task });
  }

  create() {
    this.modalCtrl.dismiss({ create: true });
  }
}
