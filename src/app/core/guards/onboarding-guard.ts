import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppSettingsService } from '../services/app-settings';

/** Envía al onboarding la primera vez; después deja pasar directo a la app. */
export const onboardingGuard: CanActivateFn = () => {
  const settings = inject(AppSettingsService);
  return settings.hasSeenOnboarding || inject(Router).createUrlTree(['/onboarding']);
};

/** Si el onboarding ya se completó, salta a la app en lugar de mostrarlo otra vez. */
export const skipOnboardingGuard: CanActivateFn = () => {
  const settings = inject(AppSettingsService);
  return !settings.hasSeenOnboarding || inject(Router).createUrlTree(['/tabs/home']);
};
