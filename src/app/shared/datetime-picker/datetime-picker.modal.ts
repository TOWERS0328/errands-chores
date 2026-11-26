import { Component, Input, OnInit, inject } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonDatetime,
  ModalController
} from '@ionic/angular/standalone';
import { LanguageService } from '../../core/services/language';
import { TranslatePipe } from '../pipes/translate.pipe';

/** Hoja con un ion-datetime para elegir solo la fecha o solo la hora. */
@Component({
  selector: 'app-datetime-picker-modal',
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button (click)="cancel()">{{ 'common.cancel' | translate }}</ion-button>
        </ion-buttons>
        <ion-title>{{ (mode === 'date' ? 'task.selectDate' : 'task.selectTime') | translate }}</ion-title>
        <ion-buttons slot="end">
          <ion-button strong (click)="confirm()">{{ 'common.done' | translate }}</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-datetime
        class="picker"
        [presentation]="mode"
        [value]="isoValue"
        [min]="minIso"
        [locale]="language.locale"
        [hourCycle]="language.getCurrentLanguage() === 'es' ? 'h23' : 'h12'"
        [firstDayOfWeek]="language.getCurrentLanguage() === 'es' ? 1 : 0"
        [preferWheel]="mode === 'time'"
        (ionChange)="onChange($event)">
      </ion-datetime>
    </ion-content>
  `,
  styles: [`
    .picker { margin: 0 auto; }
  `],
  standalone: true,
  imports: [
    TranslatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonDatetime
  ]
})
export class DateTimePickerComponent implements OnInit {
  private modalCtrl = inject(ModalController);
  language = inject(LanguageService);

  @Input() mode: 'date' | 'time' = 'date';
  @Input() value: Date = new Date();
  @Input() min?: Date;

  isoValue = '';
  minIso?: string;
  private selected!: Date;

  ngOnInit() {
    this.selected = new Date(this.value);
    this.isoValue = this.toLocalIso(this.selected);
    this.minIso = this.min ? this.toLocalIso(this.min) : undefined;
  }

  onChange(event: CustomEvent) {
    const raw = event.detail.value;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) return;

    // ion-datetime devuelve hora local sin zona ("2026-11-26T14:30:00")
    const picked = new Date(value);
    const next = new Date(this.selected);
    if (this.mode === 'date') {
      next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
    } else {
      next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    }
    this.selected = next;
  }

  confirm() {
    this.modalCtrl.dismiss({ value: this.selected });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }

  /** ISO local (sin "Z") que es lo que espera ion-datetime. */
  private toLocalIso(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
      `T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
  }
}
