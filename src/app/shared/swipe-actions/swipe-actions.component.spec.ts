import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { SwipeActionsComponent } from './swipe-actions.component';
import { testProviders } from '../../testing/test-providers';

describe('SwipeActionsComponent', () => {
  let component: SwipeActionsComponent;
  let fixture: ComponentFixture<SwipeActionsComponent>;
  let completed: number;
  let postponed: number;
  let deleted: number;

  const pointer = (type: string, x: number, y = 100) =>
    ({ pointerId: 1, pointerType: 'touch', button: 0, clientX: x, clientY: y, currentTarget: fixture.nativeElement, type } as unknown as PointerEvent);

  /** Simula un gesto horizontal desde startX hasta endX. */
  const swipe = (startX: number, endX: number) => {
    component.onPointerDown(pointer('pointerdown', startX));
    component.onPointerMove(pointer('pointermove', endX));
    component.onPointerUp();
    flushMicrotasks();
    tick();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwipeActionsComponent],
      providers: testProviders()
    }).compileComponents();

    fixture = TestBed.createComponent(SwipeActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    completed = postponed = deleted = 0;
    component.swipeComplete.subscribe(() => completed++);
    component.swipePostpone.subscribe(() => postponed++);
    component.swipeDelete.subscribe(() => deleted++);
  });

  it('un toque sin movimiento no dispara ninguna acción', fakeAsync(() => {
    // Antes, tocar una tarjeta a la derecha de la pantalla la eliminaba
    component.onPointerDown(pointer('pointerdown', 320));
    component.onPointerUp();
    flushMicrotasks();
    expect(completed + postponed + deleted).toBe(0);
  }));

  it('deslizar a la derecha completa', fakeAsync(() => {
    swipe(50, 200);
    expect(completed).toBe(1);
  }));

  it('deslizar un poco a la izquierda pospone', fakeAsync(() => {
    swipe(300, 150);
    expect(postponed).toBe(1);
    expect(deleted).toBe(0);
  }));

  it('deslizar mucho a la izquierda elimina', fakeAsync(() => {
    swipe(320, 60);
    expect(deleted).toBe(1);
    expect(postponed).toBe(0);
  }));

  it('un movimiento corto no dispara nada', fakeAsync(() => {
    swipe(200, 150);
    expect(completed + postponed + deleted).toBe(0);
  }));

  it('un gesto vertical (scroll) se ignora', fakeAsync(() => {
    component.onPointerDown(pointer('pointerdown', 100, 100));
    component.onPointerMove(pointer('pointermove', 130, 300));
    component.onPointerMove(pointer('pointermove', 260, 320));
    component.onPointerUp();
    flushMicrotasks();
    expect(completed + postponed + deleted).toBe(0);
  }));
});
