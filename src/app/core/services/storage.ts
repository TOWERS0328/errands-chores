import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Task } from '../models/task.model';

/** Persistencia de tareas en IndexedDB (vía Ionic Storage). */
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private storage = inject(Storage);

  private readonly TASKS_KEY = 'errands_tasks';
  private ready: Promise<Storage> | null = null;

  private db(): Promise<Storage> {
    if (!this.ready) {
      this.ready = this.storage.create();
    }
    return this.ready;
  }

  async getTasks(): Promise<Task[]> {
    const db = await this.db();
    return (await db.get(this.TASKS_KEY)) ?? [];
  }

  async setTasks(tasks: Task[]): Promise<void> {
    const db = await this.db();
    await db.set(this.TASKS_KEY, tasks);
  }
}
