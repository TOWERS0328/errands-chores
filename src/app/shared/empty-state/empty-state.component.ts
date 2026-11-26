import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon, IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  standalone: true,
  imports: [CommonModule, IonIcon, IonButton]
})
export class EmptyStateComponent {
  @Input() icon = 'sparkles-outline';
  @Input() title = '';
  @Input() message = '';
  @Input() actionText = '';

  @Output() action = new EventEmitter<void>();

  onAction() {
    this.action.emit();
  }
}
