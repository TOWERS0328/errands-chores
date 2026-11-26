import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatDate } from '@angular/common';
import { LanguageService } from '../../core/services/language';

/**
 * Formatea fechas en el idioma activo de la app.
 * Uso: `{{ fecha | localDate:'dayLong' }}` (formatos en LanguageService) o un patrón literal.
 */
@Pipe({
  name: 'localDate',
  standalone: true,
  pure: false // Se actualiza cuando cambia el idioma
})
export class LocalDatePipe implements PipeTransform {
  private language = inject(LanguageService);

  transform(value: Date | string | number | null | undefined, format = 'dayLong'): string {
    if (value === null || value === undefined || value === '') return '';
    const text = formatDate(value, this.language.dateFormat(format), this.language.locale);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
