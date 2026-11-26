import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
  IonItem, IonIcon, IonLabel, IonToggle, ModalController, AlertController
} from '@ionic/angular/standalone';
import { NotificationService, NotificationState } from '../../core/services/notification';
import { TaskService } from '../../core/services/task';
import { HapticService } from '../../core/services/haptic';
import { LanguageService } from '../../core/services/language';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-notification-settings',
  templateUrl: './notification-settings.component.html',
  styleUrls: ['./notification-settings.component.scss'],
  standalone: true,
  imports: [
    CommonModule, TranslatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
    IonItem, IonIcon, IonLabel, IonToggle
  ]
})
export class NotificationSettingsComponent implements OnInit {
  private modalCtrl = inject(ModalController);
  private notificationService = inject(NotificationService);
  private taskService = inject(TaskService);
  private haptic = inject(HapticService);
  private alertCtrl = inject(AlertController);
  private language = inject(LanguageService);

  isEnabled = false;
  state: NotificationState = 'prompt';

  ngOnInit() {
    this.refresh();
  }

  private refresh() {
    this.state = this.notificationService.getState();
    this.isEnabled = this.notificationService.isEnabled();
  }

  get isUnsupported(): boolean {
    return this.state === 'unsupported';
  }

  async toggleNotifications(event: CustomEvent) {
    const wantsEnabled = event.detail.checked as boolean;
    if (wantsEnabled === this.isEnabled) return;
    await this.haptic.impactLight();

    const toggle = event.target as HTMLIonToggleElement;

    if (wantsEnabled) {
      const granted = await this.notificationService.requestPermission();
      this.refresh();
      toggle.checked = this.isEnabled;
      if (granted) {
        this.taskService.resyncReminders();
        await this.showAlert('notif.enabledTitle', 'notif.enabledMsg');
      } else {
        await this.showAlert('notif.deniedTitle', 'notif.deniedMsg');
      }
      return;
    }

    const alert = await this.alertCtrl.create({
      header: this.language.translate('notif.disableTitle'),
      message: this.language.translate('notif.disableMsg'),
      buttons: [
        { text: this.language.translate('common.cancel'), role: 'cancel' },
        { text: this.language.translate('notif.disable'), role: 'destructive' }
      ]
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role === 'destructive') {
      this.notificationService.disable();
    }
    // Si canceló, el toggle vuelve a su estado real
    this.refresh();
    toggle.checked = this.isEnabled;
  }

  private async showAlert(headerKey: string, messageKey: string) {
    const alert = await this.alertCtrl.create({
      header: this.language.translate(headerKey),
      message: this.language.translate(messageKey),
      buttons: [this.language.translate('common.ok')]
    });
    await alert.present();
  }

  dismiss() {
    this.modalCtrl.dismiss({ enabled: this.isEnabled });
  }
}
