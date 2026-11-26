import { Component, Output, EventEmitter, ElementRef, ViewChild, HostListener, HostBinding, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { HapticService } from '../../core/services/haptic';
import { TranslatePipe } from '../pipes/translate.pipe';

/**
 * Deslizar para actuar sobre una tarea (dedo o mouse, vía Pointer Events):
 *  → derecha: completar · ← izquierda: posponer · ←← más a la izquierda: eliminar
 */
@Component({
  selector: 'app-swipe-actions',
  templateUrl: './swipe-actions.component.html',
  styleUrls: ['./swipe-actions.component.scss'],
  standalone: true,
  imports: [CommonModule, IonIcon, TranslatePipe]
})
export class SwipeActionsComponent {
  private haptic = inject(HapticService);

  @ViewChild('content') content!: ElementRef<HTMLElement>;

  @Output() swipeComplete = new EventEmitter<void>();
  @Output() swipePostpone = new EventEmitter<void>();
  @Output() swipeDelete = new EventEmitter<void>();

  /** Deja el scroll vertical al navegador; el gesto horizontal lo manejamos nosotros. */
  @HostBinding('style.touch-action') touchAction = 'pan-y';
  @HostBinding('style.display') display = 'block';
  /** Las acciones de color solo se pintan mientras la tarjeta se mueve (no asoman por las esquinas). */
  @HostBinding('class.is-swiping') swiping = false;
  private hideActionsTimer?: ReturnType<typeof setTimeout>;

  private readonly COMPLETE_AT = 100;
  private readonly POSTPONE_AT = -100;
  private readonly DELETE_AT = -200;
  /** Movimiento mínimo para considerar que es un gesto y no un toque. */
  private readonly DRAG_SLOP = 10;

  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private diff = 0;
  private dragging = false;
  private suppressClick = false;

  @HostListener('pointerdown', ['$event'])
  onPointerDown(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.diff = 0;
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
      clearTimeout(this.hideActionsTimer);
      this.swiping = true;
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
      this.content.nativeElement.style.transition = 'none';
    }

    this.diff = Math.max(Math.min(dx, 120), -240);
    this.content.nativeElement.style.transform = `translateX(${this.diff}px)`;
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
    const diff = this.diff;
    this.reset();

    if (diff > this.COMPLETE_AT) {
      await this.haptic.success();
      this.swipeComplete.emit();
    } else if (diff <= this.DELETE_AT) {
      await this.haptic.error();
      this.swipeDelete.emit();
    } else if (diff < this.POSTPONE_AT) {
      await this.haptic.impactMedium();
      this.swipePostpone.emit();
    }
  }

  @HostListener('pointercancel')
  onPointerCancel() {
    this.pointerId = null;
    this.dragging = false;
    this.reset();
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

  private reset() {
    const el = this.content.nativeElement;
    el.style.transition = '';
    el.style.transform = 'translateX(0)';
    this.diff = 0;
    // Esperar a que la tarjeta termine de volver antes de ocultar las acciones
    clearTimeout(this.hideActionsTimer);
    this.hideActionsTimer = setTimeout(() => { this.swiping = false; }, 300);
  }

  onComplete() {
    this.swipeComplete.emit();
  }

  onPostpone() {
    this.swipePostpone.emit();
  }

  onDelete() {
    this.swipeDelete.emit();
  }
}
