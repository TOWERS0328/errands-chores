import { Injectable, inject } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { AlertController } from '@ionic/angular/standalone';
import { filter } from 'rxjs';
import { LanguageService } from './language';

/** Evento no estándar de Chrome/Edge para mostrar el diálogo de instalación. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Instalación de la PWA y actualizaciones.
 *
 * Una PWA instalada puede quedarse abierta en segundo plano durante días, así que además
 * de la comprobación al arrancar se busca una versión nueva al volver a la app y cada hora
 * mientras está visible. Cuando hay una lista, se muestra un modal: "Actualizar ahora"
 * recarga con la versión nueva; "Más tarde" lo deja para el próximo arranque, que ya
 * abre la versión nueva sin preguntar.
 */
@Injectable({ providedIn: 'root' })
export class PwaService {
  private swUpdate = inject(SwUpdate);
  private alertCtrl = inject(AlertController);
  private language = inject(LanguageService);

  private installEvent: BeforeInstallPromptEvent | null = null;

  private readonly CHECK_EVERY_MS = 60 * 60 * 1000;
  private lastCheck = 0;
  private promptOpen = false;
  /** El usuario eligió "Más tarde": no volver a interrumpir en esta sesión. */
  private postponed = false;

  init(): void {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      this.installEvent = event as BeforeInstallPromptEvent;
    });
    window.addEventListener('appinstalled', () => {
      this.installEvent = null;
    });

    if (!this.swUpdate.isEnabled) return;

    this.swUpdate.versionUpdates
      .pipe(filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'))
      .subscribe(() => this.promptUpdate());

    // La versión en caché quedó inservible (p. ej. archivos borrados del servidor)
    this.swUpdate.unrecoverable.subscribe(() => this.promptReload());

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.checkForUpdate();
    });
    setInterval(() => {
      if (document.visibilityState === 'visible') this.checkForUpdate();
    }, this.CHECK_EVERY_MS);
  }

  /** true cuando el navegador ofrece instalar la app (Chrome/Edge/Android). */
  get canInstall(): boolean {
    return this.installEvent !== null;
  }

  /** La app ya corre instalada (abierta desde el ícono, sin barra del navegador). */
  get isStandalone(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  }

  /** iPhone/iPad: no existe el diálogo de instalación; se instala con Compartir → "Agregar a inicio". */
  get isIos(): boolean {
    const ua = navigator.userAgent;
    return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  }

  async install(): Promise<void> {
    if (!this.installEvent) return;
    await this.installEvent.prompt();
    await this.installEvent.userChoice;
    this.installEvent = null;
  }

  /** Busca una versión nueva, como mucho una vez cada 15 minutos. */
  private checkForUpdate(): void {
    if (this.postponed || Date.now() - this.lastCheck < 15 * 60 * 1000) return;
    this.lastCheck = Date.now();
    this.swUpdate.checkForUpdate().catch(() => undefined);
  }

  private async promptUpdate(): Promise<void> {
    if (this.promptOpen || this.postponed) return;
    this.promptOpen = true;

    const alert = await this.alertCtrl.create({
      header: this.language.translate('update.title'),
      message: this.language.translate('update.message'),
      backdropDismiss: false,
      buttons: [
        { text: this.language.translate('update.later'), role: 'cancel' },
        { text: this.language.translate('update.now'), role: 'confirm' }
      ]
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    this.promptOpen = false;

    if (role === 'confirm') {
      await this.swUpdate.activateUpdate().catch(() => undefined);
      document.location.reload();
    } else {
      this.postponed = true;
    }
  }

  private async promptReload(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: this.language.translate('update.title'),
      message: this.language.translate('update.broken'),
      backdropDismiss: false,
      buttons: [{ text: this.language.translate('update.reload'), role: 'confirm' }]
    });
    await alert.present();
    await alert.onDidDismiss();
    document.location.reload();
  }
}
