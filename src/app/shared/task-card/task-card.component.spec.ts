import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskCardComponent } from './task-card.component';
import { testProviders } from '../../testing/test-providers';
import { Task } from '../../core/models/task.model';

const baseTask: Task = {
  id: 't1',
  title: 'Comprar pan',
  priority: 'high',
  status: 'pending',
  completed: false,
  tags: [],
  photos: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
      providers: testProviders()
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = { ...baseTask };
    fixture.detectChanges();
  });

  it('muestra el título', () => {
    expect(fixture.nativeElement.textContent).toContain('Comprar pan');
  });

  it('emite tap con el id al tocar la tarjeta', () => {
    let tapped: string | undefined;
    component.tap.subscribe(id => tapped = id);
    fixture.nativeElement.querySelector('.task-card').click();
    expect(tapped).toBe('t1');
  });

  it('marca como vencida una tarea pendiente con fecha pasada', () => {
    component.task = { ...baseTask, dueDate: new Date(Date.now() - 60_000).toISOString() };
    expect(component.isOverdue).toBeTrue();
    component.task = { ...baseTask, dueDate: new Date(Date.now() - 60_000).toISOString(), completed: true };
    expect(component.isOverdue).toBeFalse();
  });
});
