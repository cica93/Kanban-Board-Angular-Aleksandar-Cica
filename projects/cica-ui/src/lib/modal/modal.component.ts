import { Component, input, output } from '@angular/core';
import { ModalPosition } from '../service/modal.service';

@Component({
  imports: [],
  selector: 'cica-modal',
  styleUrl: './modal.component.scss',
  templateUrl: './modal.component.html',
})
export class ModalComponent {
  cancelLabel = input<string | undefined>();
  confirmLabel = input<string | undefined>();
  fullHeight = input<boolean>(false);
  modalPosition = input<ModalPosition>('center');
  showWarningIcon = input<boolean>(true);
  headerText = input<string | undefined>();
  ok = output<void>();
  cancel = output<void>();

  okClicked(): void {
    this.ok.emit();
  }

  cancelClicked(): void {
    this.cancel.emit();
  }
}
