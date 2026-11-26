import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, IonList, IonItem, IonLabel, IonNote,
  ModalController, AlertController
} from '@ionic/angular/standalone';
import { ThemeService, AppTheme, ThemeConfig } from '../../core/services/theme';
import { LanguageService } from '../../core/services/language';
import { NotificationService } from '../../core/services/notification';
import { HapticService } from '../../core/services/haptic';
import { AppSettingsService } from '../../core/services/app-settings';
import { PwaService } from '../../core/services/pwa';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguagePickerComponent } from '../../shared/language-picker/language-picker.component';
import { NotificationSettingsComponent } from '../../shared/notification-settings/notification-settings.component';
import { DateTimePickerComponent } from '../../shared/datetime-picker/datetime-picker.modal';
import { environment } from '../../../environments/environment';

interface SettingItem {
  icon: string;
  labelKey: string;
  value?: string;
  action: () => Promise<void>;
}

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [
    CommonModule, TranslatePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, IonList, IonItem, IonLabel, IonNote
  ]
})
export class SettingsPage implements OnInit {
  private themeService = inject(ThemeService);
  private languageService = inject(LanguageService);
  private notificationService = inject(NotificationService);
  private appSettings = inject(AppSettingsService);
  pwa = inject(PwaService);
  private haptic = inject(HapticService);
  private modalCtrl = inject(ModalController);
  private alertCtrl = inject(AlertController);

  themes: ThemeConfig[] = [];
  currentTheme: AppTheme = 'light';
  appVersion = environment.version;

  ngOnInit() {
    this.themes = this.themeService.themes;
    this.currentTheme = this.themeService.getCurrentTheme();
  }

  trackByKey(_: number, item: SettingItem): string {
    return item.labelKey;
  }

  /** Se recalcula en cada detección de cambios para reflejar idioma/permisos actuales. */
  get preferenceSettings(): SettingItem[] {
    return [
      {
        icon: 'notifications-outline',
        labelKey: 'settings.notifications',
        value: this.languageService.translate(
          this.notificationService.isEnabled() ? 'settings.enabled' : 'settings.disabled'
        ),
        action: () => this.openNotificationSettings()
      },
      {
        icon: 'time-outline',
        labelKey: 'settings.defaultTime',
        value: this.formatDefaultTime(),
        action: () => this.openTimePicker()
      },
      {
        icon: 'language-outline',
        labelKey: 'settings.language',
        value: this.languageService.getLanguageName(),
        action: () => this.openLanguagePicker()
      }
    ];
  }

  get appSettingsItems(): SettingItem[] {
    const items: SettingItem[] = [];
    if (this.pwa.canInstall) {
      items.push({
        icon: 'download-outline',
        labelKey: 'settings.install',
        action: () => this.pwa.install()
      });
    }
    items.push({
      icon: 'information-circle-outline',
      labelKey: 'settings.about',
      value: `v${this.appVersion}`,
      action: () => this.openAbout()
    });
    return items;
  }

  async selectTheme(themeId: AppTheme) {
    if (this.currentTheme === themeId) return;
    await this.haptic.selectionChanged();
    this.currentTheme = themeId;
    await this.themeService.setTheme(themeId);
  }

  async onSettingTap(item: SettingItem) {
    await this.haptic.impactLight();
    await item.action();
  }

  private formatDefaultTime(): string {
    const [h, m] = this.appSettings.defaultTime.split(':').map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    return date.toLocaleTimeString(this.languageService.locale, { hour: 'numeric', minute: '2-digit' });
  }

  // === MODALES ===
  async openLanguagePicker() {
    const modal = await this.modalCtrl.create({
      component: LanguagePickerComponent,
      breakpoints: [0, 0.45],
      initialBreakpoint: 0.45
    });
    await modal.present();
  }

  async openNotificationSettings() {
    const modal = await this.modalCtrl.create({
      component: NotificationSettingsComponent,
      breakpoints: [0, 0.6, 0.9],
      initialBreakpoint: 0.6
    });
    await modal.present();
  }

  async openTimePicker() {
    const [h, m] = this.appSettings.defaultTime.split(':').map(Number);
    const value = new Date();
    value.setHours(h, m, 0, 0);

    const modal = await this.modalCtrl.create({
      component: DateTimePickerComponent,
      componentProps: { mode: 'time', value },
      breakpoints: [0, 0.5],
      initialBreakpoint: 0.5
    });
    await modal.present();
    const { data } = await modal.onWillDismiss<{ value?: Date }>();
    if (data?.value) {
      const hh = data.value.getHours().toString().padStart(2, '0');
      const mm = data.value.getMinutes().toString().padStart(2, '0');
      this.appSettings.defaultTime = `${hh}:${mm}`;
    }
  }

  async openAbout() {
    const alert = await this.alertCtrl.create({
      header: 'Errands & Chores',
      message: this.languageService.translate('settings.aboutText', { v: this.appVersion }),
      buttons: [this.languageService.translate('common.ok')]
    });
    await alert.present();
  }
}
