import { Component, input, output } from '@angular/core';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { ModalOptions } from '../types/config/modal-options';

export type MODAL_ACTION = 'OK' | 'CANCEL' | 'OUTSIDE' | 'CLOSE';

@Component({
  imports: [ClickOutsideDirective],
  selector: 'cica-modal',
  styleUrl: './modal.component.scss',
  templateUrl: './modal.component.html',
})
export class ModalComponent {
  modalOptions = input.required<ModalOptions>();
  action = output<MODAL_ACTION>();

  onModalAction(modalAction: MODAL_ACTION): void {
    this.action.emit(modalAction);
  }

  ousideClick(): void {
    if (!this.modalOptions().backdrop) {
      this.onModalAction('OUTSIDE');
    }
  }
}
