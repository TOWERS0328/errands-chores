import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonContent, IonList, IonItem, IonLabel, ModalController
} from '@ionic/angular/standalone';
import { LanguageService, LanguageConfig } from '../../core/services/language';
import { HapticService } from '../../core/services/haptic';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-language-picker',
  templateUrl: './language-picker.component.html',
  styleUrls: ['./language-picker.component.scss'],
  standalone: true,
  imports: [
    CommonModule, TranslatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
    IonContent, IonList, IonItem, IonLabel
  ]
})
export class LanguagePickerComponent {
  private modalCtrl = inject(ModalController);
  private languageService = inject(LanguageService);
  private haptic = inject(HapticService);

  languages: LanguageConfig[];
  currentLang: string;

  constructor() {
    this.languages = this.languageService.languages;
    this.currentLang = this.languageService.getCurrentLanguage();
  }

  async selectLanguage(lang: LanguageConfig) {
    if (lang.id !== this.currentLang) {
      await this.haptic.selectionChanged();
      this.languageService.setLanguage(lang.id);
      this.currentLang = lang.id;
    }
    this.dismiss();
  }

  dismiss() {
    this.modalCtrl.dismiss({ selected: this.currentLang });
  }
}
