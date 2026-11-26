import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import {
  IonContent, IonButton, IonIcon, IonInput, IonTextarea,
  ModalController, AlertController
} from '@ionic/angular/standalone';
import { TaskService } from '../../core/services/task';
import { HapticService } from '../../core/services/haptic';
import { PhotoService } from '../../core/services/photo';
import { NotificationService } from '../../core/services/notification';
import { LanguageService } from '../../core/services/language';
import { AppSettingsService } from '../../core/services/app-settings';
import { Priority, Task } from '../../core/models/task.model';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalDatePipe } from '../../shared/pipes/local-date.pipe';
import { DateTimePickerComponent } from '../../shared/datetime-picker/datetime-picker.modal';

@Component({
  selector: 'app-create-task',
  templateUrl: './create-task.page.html',
  styleUrls: ['./create-task.page.scss'],
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, TranslatePipe, LocalDatePipe,
    IonContent, IonButton, IonIcon, IonInput, IonTextarea
  ]
})
export class CreateTaskPage implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private haptic = inject(HapticService);
  private photos = inject(PhotoService);
  private modalCtrl = inject(ModalController);
  private alertCtrl = inject(AlertController);
  private notificationService = inject(NotificationService);
  private language = inject(LanguageService);
  private appSettings = inject(AppSettingsService);

  /** Tarea a editar (la pasa TaskModalService por componentProps). */
  @Input() task?: Task;
  /** Día preseleccionado al crear desde el calendario. */
  @Input() initialDate?: Date;

  taskForm!: FormGroup;
  attachedPhotos: string[] = [];
  isEditMode = false;
  isSaving = false;
  selectedDate: Date = new Date();

  currentStep = 0;

  ngOnInit() {
    this.initForm(this.task);
  }

  initForm(task?: Task) {
    this.isEditMode = !!task;
    this.selectedDate = task?.dueDate ? new Date(task.dueDate) : this.defaultDueDate();

    this.taskForm = this.fb.group({
      title: [task?.title || '', [Validators.required, Validators.pattern(/\S/)]],
      description: [task?.description || ''],
      priority: [task?.priority || 'medium']
    });

    this.attachedPhotos = task?.photos ? [...task.photos] : [];

    // Al editar se muestran todos los pasos
    if (this.isEditMode) {
      this.currentStep = 2;
    }
  }

  private defaultDueDate(): Date {
    const next = this.appSettings.nextDefaultDueDate();
    if (!this.initialDate) return next;
    const date = new Date(this.initialDate);
    date.setHours(next.getHours(), next.getMinutes(), 0, 0);
    return date;
  }

  // ========== PASOS ==========

  isTitleDone(): boolean {
    const title = this.taskForm?.get('title')?.value;
    return !!(title && title.trim().length > 0);
  }

  isDescriptionVisible(): boolean {
    const title = this.taskForm?.get('title')?.value;
    return this.isEditMode || !!(title && title.trim().length >= 3);
  }

  goToStep(step: number): void {
    this.haptic.impactLight();
    this.currentStep = step;
  }

  selectPriority(priority: Priority): void {
    this.taskForm.patchValue({ priority });
    this.haptic.selectionChanged();
  }

  get priorityLabel(): string {
    const priority = this.taskForm?.get('priority')?.value || 'medium';
    return this.language.translate(`priority.${priority}`);
  }

  get dateLabel(): string {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = this.selectedDate.toDateString();

    if (day === today.toDateString()) return this.language.translate('common.today');
    if (day === tomorrow.toDateString()) return this.language.translate('common.tomorrow');
    return '';
  }

  // ========== FECHA Y HORA ==========

  async selectDate() {
    await this.pick('date');
  }

  async selectTime() {
    await this.pick('time');
  }

  private async pick(mode: 'date' | 'time') {
    await this.haptic.impactLight();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const modal = await this.modalCtrl.create({
      component: DateTimePickerComponent,
      componentProps: {
        mode,
        value: this.selectedDate,
        // Al crear no se permiten días pasados; al editar sí (la tarea puede estar vencida)
        min: mode === 'date' && !this.isEditMode ? today : undefined
      },
      breakpoints: [0, mode === 'date' ? 0.65 : 0.5],
      initialBreakpoint: mode === 'date' ? 0.65 : 0.5
    });
    await modal.present();

    const { data } = await modal.onWillDismiss<{ value?: Date }>();
    if (data?.value) {
      this.selectedDate = data.value;
      await this.haptic.selectionChanged();
    }
  }

  // ========== FOTOS ==========

  async addPhotos() {
    await this.haptic.impactLight();
    const picked = await this.photos.pickPhotos();
    if (picked.length > 0) {
      this.attachedPhotos.push(...picked);
      await this.haptic.success();
    }
  }

  removePhoto(index: number) {
    this.attachedPhotos.splice(index, 1);
  }

  // ========== PERMISO DE NOTIFICACIONES ==========

  /** Pregunta una sola vez, la primera vez que se guarda una tarea con fecha futura. */
  private async maybeAskForNotifications(): Promise<void> {
    if (this.notificationService.getState() !== 'prompt' || this.notificationService.hasAsked) return;

    const alert = await this.alertCtrl.create({
      header: this.language.translate('notif.askTitle'),
      message: this.language.translate('notif.askMsg'),
      buttons: [
        { text: this.language.translate('notif.notNow'), role: 'cancel' },
        { text: this.language.translate('notif.enable'), role: 'confirm' }
      ]
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();

    if (role === 'confirm') {
      await this.notificationService.requestPermission();
    } else {
      this.notificationService.markAsked();
    }
  }

  // ========== GUARDAR ==========

  async onSave() {
    if (this.taskForm.invalid || this.isSaving) {
      await this.haptic.error();
      return;
    }
    this.isSaving = true;

    try {
      if (this.selectedDate > new Date()) {
        await this.maybeAskForNotifications();
      }

      const { title, description, priority } = this.taskForm.value;
      const data: Partial<Task> = {
        title: title.trim(),
        description,
        priority,
        dueDate: this.selectedDate.toISOString(),
        photos: this.attachedPhotos
      };

      if (this.isEditMode && this.task) {
        await this.taskService.updateTask(this.task.id, data);
      } else {
        await this.taskService.createTask(data);
      }

      await this.haptic.success();
      await this.modalCtrl.dismiss({ saved: true });
    } catch (error) {
      console.error('Error saving task:', error);
      await this.haptic.error();
    } finally {
      this.isSaving = false;
    }
  }

  async markAsPending() {
    if (!this.task) return;
    await this.taskService.reopenTask(this.task.id);
    await this.haptic.success();
    await this.modalCtrl.dismiss({ saved: true });
  }

  dismiss() {
    this.modalCtrl.dismiss({ saved: false });
  }
}
