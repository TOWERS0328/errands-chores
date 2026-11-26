import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type AppTheme = 'light' | 'dark' | 'rose' | 'forest' | 'latte';

export interface ThemeConfig {
  id: AppTheme;
  name: string;
  color: string;
  previewBg: string;
  previewAccent: string;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'selected-app-theme';

  // Configuración completa de los 5 temas
  public readonly themes: ThemeConfig[] = [
    { id: 'light', name: 'Light', color: '#F5F5F5', previewBg: '#FFFFFF', previewAccent: '#534AB7' },
    { id: 'dark', name: 'Dark', color: '#1C1C1E', previewBg: '#0E0E0E', previewAccent: '#7F77DD' },
    { id: 'rose', name: 'Rosé', color: '#852E4E', previewBg: '#4C1D3D', previewAccent: '#DC586D' },
    { id: 'forest', name: 'Forest', color: '#1C3D2C', previewBg: '#0F2B1E', previewAccent: '#3C6848' },
    { id: 'latte', name: 'Latte', color: '#F5E8E4', previewBg: '#E8B8B4', previewAccent: '#901C22' }
  ];

  private themeSubject = new BehaviorSubject<AppTheme>(this.initialTheme());
  public theme$: Observable<AppTheme> = this.themeSubject.asObservable();

  constructor() {
    this.applyTheme(this.themeSubject.getValue());
  }

  private initialTheme(): AppTheme {
    const saved = localStorage.getItem(this.THEME_KEY) as AppTheme | null;
    if (saved && this.themes.some(t => t.id === saved)) return saved;
    // Sin preferencia guardada: seguir al sistema
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  async setTheme(theme: AppTheme): Promise<void> {
    this.applyTheme(theme);
    localStorage.setItem(this.THEME_KEY, theme);
  }

  private applyTheme(theme: AppTheme): void {
    document.body.setAttribute('data-theme', theme);
    this.themeSubject.next(theme);

    // Color de la barra del sistema / barra de título de la PWA
    const config = this.getThemeConfig(theme);
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', config?.previewBg ?? '#534AB7');
  }

  getCurrentTheme(): AppTheme {
    return this.themeSubject.getValue();
  }

  getThemeConfig(themeId: AppTheme): ThemeConfig | undefined {
    return this.themes.find(t => t.id === themeId);
  }
}
