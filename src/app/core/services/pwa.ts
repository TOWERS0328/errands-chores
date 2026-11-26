import { Injectable, inject } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { ToastController } from '@ionic/angular/standalone';
import { filter } from 'rxjs';
import { LanguageService } from './language';

/** Evento no estándar de Chrome/Edge para mostrar el diálogo de instalación. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Instalación de la PWA y aviso de nuevas versiones del service worker. */
@Injectable({ providedIn: 'root' })
export class PwaService {
  private swUpdate = inject(SwUpdate);
  private toastCtrl = inject(ToastController);
  private language = inject(LanguageService);

  private installEvent: BeforeInstallPromptEvent | null = null;

  init(): void {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      this.installEvent = event as BeforeInstallPromptEvent;
    });
    window.addEventListener('appinstalled', () => {
      this.installEvent = null;
    });

    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'))
        .subscribe(() => this.promptUpdate());
    }
  }

  /** true cuando el navegador ofrece instalar la app (Chrome/Edge/Android). */
  get canInstall(): boolean {
    return this.installEvent !== null;
  }

  async install(): Promise<void> {
    if (!this.installEvent) return;
    await this.installEvent.prompt();
    await this.installEvent.userChoice;
    this.installEvent = null;
  }

  private async promptUpdate(): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: this.language.translate('update.available'),
      position: 'top',
      buttons: [{
        text: this.language.translate('update.reload'),
        handler: () => {
          this.swUpdate.activateUpdate().then(() => document.location.reload());
        }
      }]
    });
    await toast.present();
  }
}
