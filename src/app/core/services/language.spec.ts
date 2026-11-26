import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language';

describe('LanguageService', () => {
  let service: LanguageService;
  let previous: string | null;

  beforeEach(() => {
    previous = localStorage.getItem('app_language');
    service = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    if (previous === null) localStorage.removeItem('app_language');
    else localStorage.setItem('app_language', previous);
  });

  it('traduce según el idioma activo', () => {
    service.setLanguage('es');
    expect(service.translate('tabs.home')).toBe('Inicio');
    service.setLanguage('en');
    expect(service.translate('tabs.home')).toBe('Home');
  });

  it('reemplaza parámetros', () => {
    service.setLanguage('es');
    expect(service.translate('stats.subtitle', { n: 4 })).toBe('4 tareas hechas este mes');
  });

  it('devuelve la clave si no existe', () => {
    expect(service.translate('no.existe')).toBe('no.existe');
  });

  it('usa el locale correcto para fechas', () => {
    service.setLanguage('es');
    expect(service.locale).toBe('es');
    service.setLanguage('en');
    expect(service.locale).toBe('en-US');
  });
});
