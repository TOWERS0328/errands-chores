import { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { Storage } from '@ionic/storage-angular';
import { registerAppIcons } from '../app-icons';
import { disableMotionForTests } from '../core/motion';

/** Storage en memoria que reemplaza IndexedDB en las pruebas. */
export class FakeStorage {
  private data = new Map<string, unknown>();
  async create() { return this; }
  async get(key: string) { return this.data.get(key) ?? null; }
  async set(key: string, value: unknown) { this.data.set(key, value); }
  async remove(key: string) { this.data.delete(key); }
}

export function testProviders(): (Provider | EnvironmentProviders)[] {
  // Los íconos se registran en AppComponent; en las pruebas cada componente se monta solo
  registerAppIcons();
  // Los gestos y entradas resuelven al instante (sin esperar animaciones reales)
  disableMotionForTests();
  return [
    provideIonicAngular(),
    provideRouter([]),
    provideServiceWorker('ngsw-worker.js', { enabled: false }),
    { provide: Storage, useClass: FakeStorage }
  ];
}
