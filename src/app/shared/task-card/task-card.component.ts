import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { Task, Priority } from '../../core/models/task.model';
import { TranslatePipe } from '../pipes/translate.pipe';
import { LocalDatePipe } from '../pipes/local-date.pipe';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
  standalone: true,
  imports: [CommonModule, IonIcon, TranslatePipe, LocalDatePipe]
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Input() showSwipeHint = false;

  @Output() tap = new EventEmitter<string>();

  get priorityColor(): string {
    const colors: Record<Priority, string> = {
      high: 'var(--app-danger)',
      medium: 'var(--app-warning)',
      low: 'var(--app-success)'
    };
    return colors[this.task.priority] || colors['medium'];
  }

  get isOverdue(): boolean {
    return !this.task.completed && !!this.task.dueDate && new Date(this.task.dueDate) < new Date();
  }

  onTap() {
    this.tap.emit(this.task.id);
  }
}
