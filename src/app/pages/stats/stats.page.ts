import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, HostBinding, QueryList, ViewChildren, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { formatDate } from '@angular/common';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { animate, stagger, AnimationPlaybackControls } from 'motion';

import { TaskService } from '../../core/services/task';
import { HapticService } from '../../core/services/haptic';
import { LanguageService } from '../../core/services/language';
import { Priority, Task } from '../../core/models/task.model';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { EASE_OUT, motionEnabled, prefersReducedMotion } from '../../core/motion';

interface WeeklyStat {
  date: Date;
  completed: number;
}

interface PriorityStat {
  priority: Priority;
  completed: number;
  total: number;
  color: string;
  icon: string;
}

@Component({
  selector: 'app-stats',
  templateUrl: './stats.page.html',
  styleUrls: ['./stats.page.scss'],
  standalone: true,
  imports: [CommonModule, TranslatePipe, IonContent, IonIcon]
})
export class StatsPage implements OnInit, OnDestroy, AfterViewInit {
  private taskService = inject(TaskService);
  private haptic = inject(HapticService);
  private language = inject(LanguageService);

  @ViewChildren('animatedBar') animatedBars!: QueryList<ElementRef>;
  @ViewChildren('animatedNumber') animatedNumbers!: QueryList<ElementRef>;
  @ViewChildren('progressFill') progressFills!: QueryList<ElementRef>;

  // Streak
  streakDays = 0;
  streakDisplay = 0;
  bestStreak = 0;
  isStreakAnimating = false;

  // Weekly chart
  weeklyStats: WeeklyStat[] = [];
  maxWeekly = 1;
  selectedDay: number | null = null;
  todayIndex = 0;

  // Completion rate
  completionRate = 0;
  completionDisplay = 0;
  completedThisMonth = 0;
  totalThisMonth = 0;
  circumference = 2 * Math.PI * 40;
  strokeOffset = this.circumference;

  // Por prioridad
  priorityStats: PriorityStat[] = [];

  // Logros
  achievements = [
    { icon: 'checkmark-done-outline', labelKey: 'ach.first', unlocked: false }, // Completar la primera tarea
    { icon: 'flash-outline', labelKey: 'ach.speed', unlocked: false },          // 5 tareas en un día
    { icon: 'ribbon-outline', labelKey: 'ach.streak', unlocked: false },        // Racha de 7 días
    { icon: 'trophy-outline', labelKey: 'ach.champion', unlocked: false },      // 50 tareas completadas
  ];

  /** Tareas completadas en la semana visible (para el estado vacío del gráfico). */
  get weekTotal(): number {
    return this.weeklyStats.reduce((sum, d) => sum + d.completed, 0);
  }

  private tasksSub!: Subscription;
  private entranceDone = false;
  private destroyed = false;
  private running: AnimationPlaybackControls[] = [];
  private counters: Partial<Record<'streak' | 'completion', AnimationPlaybackControls>> = {};
  /** Activa el estado inicial (escala 0) de barras y progreso hasta que termina la entrada. */
  @HostBinding('class.entering') entering = true;

  ngOnInit() {
    this.tasksSub = this.taskService.tasks$.subscribe(tasks => {
      this.calculateStats(tasks);
      // Después de la entrada, los números cuentan desde su valor actual hasta el nuevo
      if (this.entranceDone) this.updateNumbers();
    });
  }

  ngAfterViewInit() {
    // Esperar a que carguen las tareas (y a que Angular pinte las barras con datos)
    this.taskService.ready.then(() => setTimeout(() => {
      if (!this.destroyed) this.animateEntrance();
    }));
  }

  ngOnDestroy() {
    this.destroyed = true;
    if (this.tasksSub) this.tasksSub.unsubscribe();
    this.running.forEach(a => a.stop());
    Object.values(this.counters).forEach(a => a?.stop());
  }

  /** Lleva un contador a su valor objetivo; interrumpe la cuenta anterior si la había. */
  private countTo(key: 'streak' | 'completion', target: number, delay = 0) {
    const from = key === 'streak' ? this.streakDisplay : this.completionDisplay;
    const apply = (v: number) => {
      if (key === 'streak') this.streakDisplay = v; else this.completionDisplay = v;
    };
    this.counters[key]?.stop();
    if (!motionEnabled() || prefersReducedMotion() || from === target) {
      apply(target);
      return;
    }
    this.counters[key] = animate(from, target, {
      duration: 0.7, delay, ease: EASE_OUT,
      onUpdate: v => apply(Math.round(v))
    });
  }

  private updateNumbers(completionDelay = 0) {
    this.countTo('streak', this.streakDays);
    this.countTo('completion', this.completionRate, completionDelay);
    this.strokeOffset = this.circumference - (this.completionRate / 100) * this.circumference;
  }

  // ==========================================
  // ENTRADA
  // Una sola coreografía corta (< 1 s): los números cuentan, las barras crecen
  // desde abajo y el progreso se llena, escalonados 40-60 ms. Solo transform/opacity.
  // ==========================================

  private animateEntrance() {
    this.entranceDone = true;
    const bars = this.animatedBars.map(b => b.nativeElement as HTMLElement);
    const fills = this.progressFills.map(f => f.nativeElement as HTMLElement);
    // El anillo se dibuja con su transición CSS; los números lo acompañan
    this.updateNumbers(0.1);

    // Sin animación (pruebas) o con "reducir movimiento": barras y progreso completos
    if (!motionEnabled() || prefersReducedMotion()) {
      this.entering = false;
      return;
    }

    if (bars.length) {
      this.running.push(animate(bars, { transform: ['scaleY(0)', 'scaleY(1)'] }, {
        duration: 0.5, ease: EASE_OUT, delay: stagger(0.04, { startDelay: 0.15 })
      }));
    }
    if (fills.length) {
      this.running.push(animate(fills, { transform: ['scaleX(0)', 'scaleX(1)'] }, {
        duration: 0.6, ease: EASE_OUT, delay: stagger(0.06, { startDelay: 0.25 })
      }));
    }

    Promise.all(this.running.map(a => a.finished)).then(() => {
      // Primero se quita la clase (en el siguiente ciclo de Angular) y luego el estilo en línea,
      // para que nunca haya un cuadro con la escala 0 del CSS
      this.entering = false;
      setTimeout(() => bars.concat(fills).forEach(el => el.style.transform = ''));
    }).catch(() => { this.entering = false; });
  }

  // ==========================================
  // INTERACTIONS
  // ==========================================

  onStreakTap() {
    this.isStreakAnimating = true;
    this.hapticFeedback();
    setTimeout(() => this.isStreakAnimating = false, 600);
  }

  onBarTap(index: number) {
    this.selectedDay = this.selectedDay === index ? null : index;
    this.hapticFeedback();
  }

  private hapticFeedback() {
    this.haptic.impactLight();
  }

  // ==========================================
  // STATS CALCULATION
  // ==========================================

  private calculateStats(tasks: Task[]) {
    this.calculateStreak(tasks);
    this.calculateWeekly(tasks);
    this.calculateCompletion(tasks);
    this.calculatePriorities(tasks);
    this.calculateAchievements(tasks);
  }

  /* ==========================================
     STREAK
     ========================================== */
  private calculateStreak(tasks: Task[]) {
    const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt);
    if (completedTasks.length === 0) {
      this.streakDays = 0;
      this.bestStreak = 0;
      return;
    }

    const sortedDates = completedTasks
      .map(t => new Date(t.completedAt!).toDateString())
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sortedDates.length; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      if (sortedDates[i] === checkDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }
    this.streakDays = streak;

    let best = 0;
    let currentBest = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prev = new Date(sortedDates[i - 1]);
      const curr = new Date(sortedDates[i]);
      const diff = (prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        currentBest++;
      } else {
        best = Math.max(best, currentBest);
        currentBest = 1;
      }
    }
    this.bestStreak = Math.max(best, currentBest);
  }

  /* ==========================================
     WEEKLY CHART
     ========================================== */
  private calculateWeekly(tasks: Task[]) {
    const today = new Date();
    const startOfWeek = new Date(today);
    // La semana empieza en lunes en español y en domingo en inglés (igual que el calendario)
    const firstDay = this.language.getCurrentLanguage() === 'es' ? 1 : 0;
    const offset = (today.getDay() - firstDay + 7) % 7;
    this.todayIndex = offset;
    startOfWeek.setDate(today.getDate() - offset);
    startOfWeek.setHours(0, 0, 0, 0);

    this.weeklyStats = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);

      const completed = tasks.filter(t =>
        t.status === 'completed' && t.completedAt &&
        new Date(t.completedAt).toDateString() === date.toDateString()
      ).length;

      return { date, completed };
    });

    this.maxWeekly = Math.max(...this.weeklyStats.map(s => s.completed), 1);
  }

  /* ==========================================
     COMPLETION RATE
     ========================================== */
  private calculateCompletion(tasks: Task[]) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthTasks = tasks.filter(t => {
      if (!t.createdAt) return false;
      const created = new Date(t.createdAt);
      return created >= startOfMonth;
    });

    this.totalThisMonth = monthTasks.length;
    this.completedThisMonth = monthTasks.filter(t => t.status === 'completed').length;
    this.completionRate = this.totalThisMonth > 0
      ? Math.round((this.completedThisMonth / this.totalThisMonth) * 100)
      : 0;
  }

  /* ==========================================
     POR PRIORIDAD
     ========================================== */
  private calculatePriorities(tasks: Task[]) {
    const config: { priority: Priority; color: string; icon: string }[] = [
      { priority: 'high', color: 'var(--app-danger)', icon: 'flame-outline' },
      { priority: 'medium', color: 'var(--app-warning)', icon: 'flash-outline' },
      { priority: 'low', color: 'var(--app-success)', icon: 'leaf-outline' }
    ];

    this.priorityStats = config
      .map(c => {
        const group = tasks.filter(t => t.priority === c.priority);
        return {
          ...c,
          total: group.length,
          completed: group.filter(t => t.status === 'completed').length
        };
      })
      .filter(stat => stat.total > 0);
  }

  /* ==========================================
     ACHIEVEMENTS
     ========================================== */
  private calculateAchievements(tasks: Task[]) {
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const completedToday = tasks.filter(t => {
      if (t.status !== 'completed' || !t.completedAt) return false;
      return new Date(t.completedAt).toDateString() === new Date().toDateString();
    }).length;

    this.achievements[0].unlocked = completedCount >= 1;
    this.achievements[1].unlocked = completedToday >= 5;
    this.achievements[2].unlocked = this.streakDays >= 7;
    this.achievements[3].unlocked = completedCount >= 50;
  }

  /* ==========================================
     HELPERS
     ========================================== */
  getBarHeight(completed: number): number {
    if (completed === 0) return 4;
    return Math.max((completed / this.maxWeekly) * 100, 8);
  }

  dayLabel(date: Date, long = false): string {
    const text = formatDate(date, long ? 'EEEE' : 'EEE', this.language.locale);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  getPercentage(completed: number, total: number): number {
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

}
