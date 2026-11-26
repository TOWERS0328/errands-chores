import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { registerAppIcons } from './app-icons';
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

    registerAppIcons();

    // ThemeService aplica el tema guardado al construirse
    void themeService;
    pwa.init();
  }
}
