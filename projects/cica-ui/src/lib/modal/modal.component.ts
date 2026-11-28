import { Component, inject, input, output } from '@angular/core';
import { ModalPosition } from '../service/modal.service';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { CICA_LIBRARY_CONFIG } from '../types/config.ts/cica-library-config';

export type MODAL_ACTION = 'OK' | 'CANCEL' | 'OUTSIDE' | 'CLOSE';

@Component({
  imports: [ClickOutsideDirective],
  selector: 'cica-modal',
  styleUrl: './modal.component.scss',
  templateUrl: './modal.component.html',
})
export class ModalComponent {
  cancelLabel = input<string | undefined>();
  confirmLabel = input<string | undefined>();
  fullHeight = input<boolean>(false);
  modalPosition = input<ModalPosition>('center');
  width = input<string | undefined>(undefined);
  showWarningIcon = input<boolean>(true);
  backdrop = input<boolean | undefined>(undefined);
  headerText = input<string | undefined>();
  action = output<MODAL_ACTION>();

  readonly config = inject(CICA_LIBRARY_CONFIG);
  onModalAction(modalAction: MODAL_ACTION): void {
    this.action.emit(modalAction);
  }

  ousideClick(): void {
    if (!(this.backdrop() ?? this.config.modal.backdrop)) {
      this.onModalAction('OUTSIDE');
    }
  }
}
