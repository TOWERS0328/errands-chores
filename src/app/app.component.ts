import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add, addCircleOutline, alertCircleOutline, arrowForward, arrowForwardOutline,
  barChart, barChartOutline, calendar, calendarClearOutline, calendarOutline, cameraOutline,
  checkmark, checkmarkCircle, checkmarkCircleOutline, checkmarkDoneOutline, checkmarkOutline,
  chevronBackOutline, chevronDownCircleOutline, chevronForwardOutline, closeCircle, closeOutline,
  downloadOutline, flagOutline, flameOutline, flashOutline, handLeftOutline, home, homeOutline,
  imageOutline, informationCircleOutline, languageOutline, layersOutline, leafOutline,
  notificationsOutline, refreshOutline, searchOutline, settings, settingsOutline,
  sparklesOutline, time, timeOutline, todayOutline, trash, trophyOutline
} from 'ionicons/icons';
import { ThemeService } from './core/services/theme';
import { PwaService } from './core/services/pwa';

@Component({
  selector: 'app-root',
  template: '<ion-app><ion-router-outlet></ion-router-outlet></ion-app>',
  standalone: true,
  imports: [IonApp, IonRouterOutlet]
})
export class AppComponent {
  constructor() {
    const themeService = inject(ThemeService);
    const pwa = inject(PwaService);

    // Solo los íconos que usa la app (se incluyen en el bundle y funcionan offline)
    addIcons({
      add, addCircleOutline, alertCircleOutline, arrowForward, arrowForwardOutline,
      barChart, barChartOutline, calendar, calendarClearOutline, calendarOutline, cameraOutline,
      checkmark, checkmarkCircle, checkmarkCircleOutline, checkmarkDoneOutline, checkmarkOutline,
      chevronBackOutline, chevronDownCircleOutline, chevronForwardOutline, closeCircle, closeOutline,
      downloadOutline, flagOutline, flameOutline, flashOutline, handLeftOutline, home, homeOutline,
      imageOutline, informationCircleOutline, languageOutline, layersOutline, leafOutline,
      notificationsOutline, refreshOutline, searchOutline, settings, settingsOutline,
      sparklesOutline, time, timeOutline, todayOutline, trash, trophyOutline
    });

    // ThemeService aplica el tema guardado al construirse
    void themeService;
    pwa.init();
  }
}
