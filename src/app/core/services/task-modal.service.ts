import { Injectable, inject } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { CreateTaskPage } from '../../pages/create-task/create-task.page';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskModalService {
  private modalCtrl = inject(ModalController);

  /** Abre el formulario para crear una tarea, o para editar `task` si se pasa. */
  async openCreateTask(
    task?: Task,
    options?: { cssClass?: string; date?: Date }
  ): Promise<{ saved?: boolean } | undefined> {
    const modal = await this.modalCtrl.create({
      component: CreateTaskPage,
      componentProps: { task, initialDate: options?.date },
      breakpoints: [0, 0.85, 1],
      initialBreakpoint: 0.85,
      handleBehavior: 'cycle',
      cssClass: options?.cssClass
    });
    await modal.present();
    const { data } = await modal.onWillDismiss<{ saved?: boolean }>();
    return data;
  }
}
