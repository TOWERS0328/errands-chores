import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { onboardingGuard, skipOnboardingGuard } from './onboarding-guard';
import { testProviders } from '../../testing/test-providers';

describe('onboarding guards', () => {
  const KEY = 'hasSeenOnboarding';
  let previous: string | null;
  const run = (guard: typeof onboardingGuard) =>
    TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    previous = localStorage.getItem(KEY);
    TestBed.configureTestingModule({ providers: testProviders() });
  });

  afterEach(() => {
    if (previous === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, previous);
  });

  it('la primera vez manda al onboarding', () => {
    localStorage.removeItem(KEY);
    const result = run(onboardingGuard);
    expect(result instanceof UrlTree).toBeTrue();
    expect(String(result)).toBe('/onboarding');
    expect(run(skipOnboardingGuard)).toBeTrue();
  });

  it('después del onboarding entra directo y no lo repite', () => {
    localStorage.setItem(KEY, 'true');
    expect(run(onboardingGuard)).toBeTrue();
    expect(String(run(skipOnboardingGuard))).toBe('/tabs/home');
  });
});
