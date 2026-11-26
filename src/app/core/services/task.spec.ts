import { TestBed } from '@angular/core/testing';
import { TaskService } from './task';
import { NotificationService } from './notification';
import { testProviders } from '../../testing/test-providers';

describe('TaskService', () => {
  let service: TaskService;
  let notifications: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    notifications = jasmine.createSpyObj('NotificationService', ['schedule', 'cancel', 'syncAll']);
    TestBed.configureTestingModule({
      providers: [...testProviders(), { provide: NotificationService, useValue: notifications }]
    });
    service = TestBed.inject(TaskService);
    await service.loadTasks();
  });

  it('crea una tarea pendiente y programa su recordatorio', async () => {
    const task = await service.createTask({ title: '  Lavar ropa  ', priority: 'low' });
    expect(task.title).toBe('Lavar ropa');
    expect(task.status).toBe('pending');
    expect(task.completed).toBeFalse();
    expect(notifications.schedule).toHaveBeenCalledWith(task);
    expect(service.getTask(task.id)).toEqual(task);
  });

  it('reprograma el recordatorio al editar aunque no cambie la fecha', async () => {
    const task = await service.createTask({ title: 'A' });
    notifications.schedule.calls.reset();
    await service.updateTask(task.id, { title: 'B' });
    expect(notifications.schedule).toHaveBeenCalledTimes(1);
    expect(service.getTask(task.id)?.title).toBe('B');
  });

  it('completa y reabre una tarea', async () => {
    const task = await service.createTask({ title: 'A' });
    await service.completeTask(task.id);
    expect(service.getTask(task.id)?.completed).toBeTrue();
    expect(service.getTask(task.id)?.completedAt).toBeDefined();

    await service.reopenTask(task.id);
    expect(service.getTask(task.id)?.status).toBe('pending');
    expect(service.getTask(task.id)?.completedAt).toBeUndefined();
  });

  it('elimina y restaura una tarea (deshacer)', async () => {
    const task = await service.createTask({ title: 'A' });
    const removed = await service.deleteTask(task.id);
    expect(service.getTask(task.id)).toBeUndefined();
    expect(notifications.cancel).toHaveBeenCalledWith(task.id);

    await service.restoreTask(removed!);
    expect(service.getTask(task.id)).toEqual(task);
  });

  it('pospone un día', async () => {
    const due = new Date(2030, 0, 10, 9, 0);
    const task = await service.createTask({ title: 'A', dueDate: due.toISOString() });
    await service.postponeTask(task.id, 1);
    expect(new Date(service.getTask(task.id)!.dueDate!).getDate()).toBe(11);
  });

  it('persiste entre recargas', async () => {
    const task = await service.createTask({ title: 'Persistente' });
    const tasks = await service.loadTasks();
    expect(tasks.map(t => t.id)).toContain(task.id);
  });
});
