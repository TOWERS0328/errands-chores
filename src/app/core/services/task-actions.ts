import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { TaskService } from './task';
import { LanguageService } from './language';

/** Acciones rápidas (deslizar) con aviso y opción de deshacer. */
@Injectable({ providedIn: 'root' })
export class TaskActionsService {
  private taskService = inject(TaskService);
  private toastCtrl = inject(ToastController);
  private language = inject(LanguageService);

  async complete(taskId: string): Promise<void> {
    await this.taskService.completeTask(taskId);
    await this.toast('task.completed', () => this.taskService.reopenTask(taskId));
  }

  async postpone(taskId: string): Promise<void> {
    const previous = this.taskService.getTask(taskId)?.dueDate;
    await this.taskService.postponeTask(taskId, 1);
    await this.toast('task.postponed', () => this.taskService.updateTask(taskId, { dueDate: previous }));
  }

  async delete(taskId: string): Promise<void> {
    const removed = await this.taskService.deleteTask(taskId);
    if (removed) {
      await this.toast('task.deleted', () => this.taskService.restoreTask(removed));
    }
  }

  private async toast(messageKey: string, undo: () => Promise<void>): Promise<void> {
    await this.toastCtrl.getTop().then(t => t?.dismiss());
    const toast = await this.toastCtrl.create({
      message: this.language.translate(messageKey),
      duration: 4000,
      position: 'bottom',
      cssClass: 'task-action-toast',
      buttons: [{ text: this.language.translate('common.undo'), handler: () => { undo(); } }]
    });
    await toast.present();
  }
}
