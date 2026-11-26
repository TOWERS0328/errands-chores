import { Component, Output, EventEmitter, ElementRef, ViewChild, HostListener, HostBinding, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { animate, AnimationPlaybackControls } from 'motion';
import { HapticService } from '../../core/services/haptic';
import { EASE_IN_OUT, EASE_OUT, SPRING_SNAP, motionEnabled, prefersReducedMotion } from '../../core/motion';
import { TranslatePipe } from '../pipes/translate.pipe';

/** Qué acción se ejecutaría si el usuario soltara ahora. */
export type SwipeZone = 'none' | 'complete' | 'postpone' | 'delete';

/**
 * Deslizar para actuar sobre una tarea (dedo o mouse, vía Pointer Events):
 *  → derecha: completar · ← izquierda: posponer · ←← más a la izquierda: eliminar
 *
 * Movimiento: la tarjeta sigue al dedo 1:1; al cruzar un umbral el fondo toma el color
 * de la acción (con una vibración corta). Al soltar pasado el umbral la tarjeta sale en
 * la dirección del gesto y la lista cierra el hueco; si no, vuelve con un resorte.
 */
@Component({
  selector: 'app-swipe-actions',
  templateUrl: './swipe-actions.component.html',
  styleUrls: ['./swipe-actions.component.scss'],
  standalone: true,
  imports: [CommonModule, IonIcon, TranslatePipe]
})
export class SwipeActionsComponent implements OnDestroy {
  private haptic = inject(HapticService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  @ViewChild('content') content!: ElementRef<HTMLElement>;

  @Output() swipeComplete = new EventEmitter<void>();
  @Output() swipePostpone = new EventEmitter<void>();
  @Output() swipeDelete = new EventEmitter<void>();

  /** Deja el scroll vertical al navegador; el gesto horizontal lo manejamos nosotros. */
  @HostBinding('style.touch-action') touchAction = 'pan-y';
  @HostBinding('style.display') display = 'block';
  /** El fondo de acciones solo se pinta mientras la tarjeta está desplazada. */
  @HostBinding('class.is-swiping') swiping = false;
  @HostBinding('attr.data-zone') zone: SwipeZone = 'none';
  /** Dirección del gesto: decide qué lado del fondo se muestra. */
  @HostBinding('attr.data-dir') dir: 'left' | 'right' | null = null;

  private readonly COMPLETE_AT = 100;
  private readonly POSTPONE_AT = -100;
  private readonly DELETE_AT = -200;
  /** Movimiento mínimo para considerar que es un gesto y no un toque. */
  private readonly DRAG_SLOP = 10;

  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  /** Desplazamiento al empezar el gesto (permite agarrar la tarjeta a mitad de su vuelta). */
  private originX = 0;
  private x = 0;
  private dragging = false;
  private committing = false;
  private suppressClick = false;
  private destroyed = false;
  private running: AnimationPlaybackControls[] = [];

  ngOnDestroy() {
    this.destroyed = true;
    this.stopAnimations();
  }

  @HostListener('pointerdown', ['$event'])
  onPointerDown(event: PointerEvent) {
    if (this.committing) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.dragging = false;
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(event: PointerEvent) {
    if (event.pointerId !== this.pointerId) return;
    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;

    if (!this.dragging) {
      if (Math.abs(dx) < this.DRAG_SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Es un scroll vertical: soltar el gesto
        this.pointerId = null;
        return;
      }
      this.dragging = true;
      // Si la tarjeta aún volvía a su sitio, se agarra desde donde está
      this.stopAnimations();
      this.originX = this.x;
      this.swiping = true;
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    }

    const raw = this.originX + (event.clientX - this.startX);
    // Más allá de los límites la tarjeta se resiste (rubber band) en vez de frenar en seco
    const max = 140, min = -260;
    const x = raw > max ? max + (raw - max) * 0.25 : raw < min ? min + (raw - min) * 0.25 : raw;
    this.setX(x);
    this.updateZone(x);
  }

  @HostListener('pointerup')
  async onPointerUp() {
    if (this.pointerId === null) return;
    this.pointerId = null;
    if (!this.dragging) return;

    this.dragging = false;
    this.suppressClick = true;
    // El click (si llega) se dispara justo después de pointerup; luego se libera.
    setTimeout(() => { this.suppressClick = false; }, 0);

    const zone = this.zone;
    if (zone === 'none') {
      this.snapBack();
      return;
    }

    if (zone === 'complete') void this.haptic.success();
    else if (zone === 'delete') void this.haptic.error();
    else void this.haptic.impactMedium();

    await this.commit(zone);
  }

  @HostListener('pointercancel')
  onPointerCancel() {
    this.pointerId = null;
    this.dragging = false;
    this.snapBack();
  }

  /** Evita que soltar después de deslizar cuente como un toque sobre la tarjeta. */
  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    if (this.suppressClick) {
      event.stopPropagation();
      event.preventDefault();
      this.suppressClick = false;
    }
  }

  // ========== MOVIMIENTO ==========

  private setX(x: number) {
    this.x = x;
    this.content.nativeElement.style.transform = `translateX(${x}px)`;
  }

  private updateZone(x: number) {
    const zone: SwipeZone =
      x > this.COMPLETE_AT ? 'complete' :
      x <= this.DELETE_AT ? 'delete' :
      x < this.POSTPONE_AT ? 'postpone' : 'none';
    this.dir = x > 0 ? 'right' : x < 0 ? 'left' : null;
    if (zone !== this.zone) {
      // Vibración corta al cruzar un umbral: confirma que soltar ahora hará algo
      if (zone !== 'none') void this.haptic.selectionChanged();
      this.zone = zone;
    }
  }

  private stopAnimations() {
    this.running.forEach(a => a.stop());
    this.running = [];
  }

  private track<T extends AnimationPlaybackControls>(controls: T): T {
    this.running.push(controls);
    return controls;
  }

  /** Vuelta a su sitio con resorte: conserva la sensación física y se puede interrumpir. */
  private snapBack() {
    this.zone = 'none';
    if (!motionEnabled() || prefersReducedMotion()) {
      this.setX(0);
      this.swiping = false;
      this.dir = null;
      return;
    }
    const controls = this.track(animate(this.x, 0, {
      ...SPRING_SNAP,
      onUpdate: v => this.setX(v)
    }));
    controls.finished.then(() => {
      if (this.x === 0 || Math.abs(this.x) < 0.5) {
        this.setX(0);
        this.swiping = false;
        this.dir = null;
      }
    }).catch(() => undefined);
  }

  /**
   * Ejecuta la acción: la tarjeta sale por el lado del gesto, la fila se cierra y entonces
   * se emite el evento. Si la tarea sigue en la lista (p. ej. pospuesta en "Todas"),
   * la fila vuelve a abrirse con la tarjeta en su sitio.
   */
  private async commit(zone: Exclude<SwipeZone, 'none'>) {
    const emitter = zone === 'complete' ? this.swipeComplete : zone === 'delete' ? this.swipeDelete : this.swipePostpone;

    if (!motionEnabled()) {
      this.setX(0);
      this.zone = 'none';
      this.swiping = false;
      emitter.emit();
      return;
    }

    this.committing = true;
    const card = this.content.nativeElement;
    const row = this.host.nativeElement;
    const reduce = prefersReducedMotion();
    const height = row.offsetHeight;

    try {
      if (reduce) {
        await this.track(animate(card, { opacity: 0 }, { duration: 0.15 })).finished;
      } else {
        const exitX = (zone === 'complete' ? 1 : -1) * (row.offsetWidth + 24);
        await this.track(animate(this.x, exitX, {
          duration: 0.22,
          ease: EASE_OUT,
          onUpdate: v => this.setX(v)
        })).finished;
      }

      // La fila se cierra para que las tarjetas de abajo suban (sin teletransportarse)
      row.style.overflow = 'hidden';
      await this.track(animate(row, { height: [height, 0], opacity: [1, 0] }, {
        duration: reduce ? 0 : 0.24,
        ease: EASE_IN_OUT
      })).finished;
    } catch {
      // Animación interrumpida: se emite igual
    }

    emitter.emit();
    this.running = [];

    // Si el componente sigue vivo tras la acción, la tarea no salió de la lista: reabrir la fila
    setTimeout(() => {
      if (this.destroyed) return;
      this.zone = 'none';
      this.swiping = false;
      this.dir = null;
      this.setX(0);
      card.style.opacity = '0';
      const reopen = animate(row, { height: [0, height], opacity: [0, 1] }, {
        duration: reduce ? 0 : 0.24,
        ease: EASE_IN_OUT
      });
      reopen.finished.then(() => {
        row.style.height = '';
        row.style.opacity = '';
        row.style.overflow = '';
        animate(card, { opacity: [0, 1] }, { duration: 0.18, ease: EASE_OUT })
          .finished.then(() => { card.style.opacity = ''; });
        this.committing = false;
      });
    }, 120);
  }
}
