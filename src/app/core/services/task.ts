import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage';
import { NotificationService } from './notification';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private storage = inject(StorageService);
  private notificationService = inject(NotificationService);

  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  /** Se resuelve cuando termina la primera carga desde IndexedDB. */
  readonly ready: Promise<void> = this.loadTasks().then(() => undefined);

  async loadTasks(): Promise<Task[]> {
    const tasks = await this.storage.getTasks();
    this.tasksSubject.next(tasks);
    this.notificationService.syncAll(tasks);
    return tasks;
  }

  /** Vuelve a programar los recordatorios (p. ej. tras activar las notificaciones). */
  resyncReminders(): void {
    this.notificationService.syncAll(this.tasksSubject.getValue());
  }

  getTask(taskId: string): Task | undefined {
    return this.tasksSubject.getValue().find(t => t.id === taskId);
  }

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const now = new Date().toISOString();

    const newTask: Task = {
      id: this.generateId(),
      title: taskData.title?.trim() || '',
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      status: 'pending',
      completed: false,
      dueDate: taskData.dueDate,
      photos: taskData.photos || [],
      tags: taskData.tags || [],
      createdAt: now,
      updatedAt: now
    };

    await this.save([...this.tasksSubject.getValue(), newTask]);
    this.notificationService.schedule(newTask);
    return newTask;
  }

  async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
    const currentTasks = this.tasksSubject.getValue();
    const index = currentTasks.findIndex(t => t.id === taskId);
    if (index === -1) return;

    const updatedTask: Task = {
      ...currentTasks[index],
      ...updates,
      id: taskId,
      updatedAt: new Date().toISOString()
    };

    const updatedTasks = [...currentTasks];
    updatedTasks[index] = updatedTask;
    await this.save(updatedTasks);

    // Reprograma siempre: pudo cambiar la fecha, el título o el estado.
    this.notificationService.schedule(updatedTask);
  }

  async completeTask(taskId: string): Promise<void> {
    await this.updateTask(taskId, {
      status: 'completed',
      completed: true,
      completedAt: new Date().toISOString()
    });
  }

  async reopenTask(taskId: string): Promise<void> {
    await this.updateTask(taskId, {
      status: 'pending',
      completed: false,
      completedAt: undefined
    });
  }

  async deleteTask(taskId: string): Promise<Task | undefined> {
    const currentTasks = this.tasksSubject.getValue();
    const removed = currentTasks.find(t => t.id === taskId);
    await this.save(currentTasks.filter(t => t.id !== taskId));
    this.notificationService.cancel(taskId);
    return removed;
  }

  /** Vuelve a insertar una tarea eliminada (para "Deshacer"). */
  async restoreTask(task: Task): Promise<void> {
    const currentTasks = this.tasksSubject.getValue();
    if (currentTasks.some(t => t.id === task.id)) return;
    await this.save([...currentTasks, task]);
    this.notificationService.schedule(task);
  }

  async postponeTask(taskId: string, days: number = 1): Promise<void> {
    const task = this.getTask(taskId);
    if (!task) return;

    const newDate = task.dueDate ? new Date(task.dueDate) : new Date();
    newDate.setDate(newDate.getDate() + days);

    await this.updateTask(taskId, { dueDate: newDate.toISOString() });
  }

  /** Actualización optimista: la interfaz cambia al instante y luego se persiste. */
  private async save(tasks: Task[]): Promise<void> {
    this.tasksSubject.next(tasks);
    await this.storage.setTasks(tasks);
  }

  private generateId(): string {
    return crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}
