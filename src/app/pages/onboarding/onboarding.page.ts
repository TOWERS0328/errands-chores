import { Component, OnInit, OnDestroy, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonIcon, IonButton, IonSpinner } from '@ionic/angular/standalone';
import { ThemeService, AppTheme, ThemeConfig } from '../../core/services/theme';
import { HapticService } from '../../core/services/haptic';
import { AppSettingsService } from '../../core/services/app-settings';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  gravity: number;
  life: number;
  maxLife: number;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: true,
  imports: [CommonModule, TranslatePipe, IonContent, IonIcon, IonButton, IonSpinner]
})
export class OnboardingPage implements OnInit, OnDestroy {
  private themeService = inject(ThemeService);
  private haptic = inject(HapticService);
  private appSettings = inject(AppSettingsService);
  private router = inject(Router);

  @ViewChild('particleCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  themes: ThemeConfig[] = [];
  currentTheme: AppTheme = 'light';
  isTransitioning = false;

  private particles: Particle[] = [];
  private animationId: number | null = null;

  ngOnInit() {
    this.themes = this.themeService.themes;
    this.currentTheme = this.themeService.getCurrentTheme();
  }

  async selectTheme(themeId: AppTheme, event: MouseEvent) {
    if (this.currentTheme === themeId) return;

    await this.haptic.selectionChanged();

    // Lanzar partículas desde el swatch clickeado
    const theme = this.themes.find(t => t.id === themeId);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (theme && !reduceMotion) {
      this.launchParticles(event.clientX, event.clientY, theme.color, theme.previewAccent);
    }

    this.currentTheme = themeId;
    await this.themeService.setTheme(themeId);
  }

  private launchParticles(x: number, y: number, color: string, accent: string) {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = [color, accent, '#ffffff', this.lighten(color, 40)];
    const count = 60;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 4 + Math.random() * 8;
      const life = 45 + Math.random() * 30;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4, // bias hacia arriba
        radius: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        gravity: 0.18,
        life,
        maxLife: life
      });
    }

    if (this.animationId === null) {
      this.animate();
    }
  }

  private animate() {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.particles = this.particles.filter(p => p.life > 0);

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.97;
      p.life--;
      p.alpha = p.life / p.maxLife;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();

      // Mezcla entre círculos y cuadraditos para más variedad
      if (p.radius > 6) {
        const size = p.radius * 1.4;
        ctx.roundRect(p.x - size / 2, p.y - size / 2, size, size, 3);
      } else {
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      }

      ctx.fill();
      ctx.restore();
    }

    if (this.particles.length > 0) {
      this.animationId = requestAnimationFrame(() => this.animate());
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.animationId = null;
    }
  }

  private lighten(hex: string, amount: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amount);
    const g = Math.min(255, ((num >> 8) & 0xff) + amount);
    const b = Math.min(255, (num & 0xff) + amount);
    return `rgb(${r},${g},${b})`;
  }

  async getStarted() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    await this.haptic.impactHeavy();
    this.appSettings.completeOnboarding();

    setTimeout(() => {
      this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    }, 300);
  }

  ngOnDestroy() {
    if (this.animationId !== null) cancelAnimationFrame(this.animationId);
  }
}
