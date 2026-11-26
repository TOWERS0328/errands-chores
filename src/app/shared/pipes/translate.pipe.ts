import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language';

/** `{{ 'clave' | translate }}` o `{{ 'clave' | translate: { n: 3 } }}` */
@Pipe({
  name: 'translate',
  standalone: true,
  pure: false // Se actualiza cuando cambia el idioma
})
export class TranslatePipe implements PipeTransform {
  private languageService = inject(LanguageService);

  transform(key: string, params?: Record<string, string | number>): string {
    return this.languageService.translate(key, params);
  }
}
