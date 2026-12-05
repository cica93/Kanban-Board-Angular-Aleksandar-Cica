import { Component, inject, signal } from '@angular/core';
import { FormConfiguration, ModalService } from 'cica-ui';
import { ConfigModal } from './config-modal';

@Component({
  imports: [],
  selector: 'app-form-builder',
  styleUrl: './form-builder.component.scss',
  templateUrl: './form-builder.component.html',
})
export class FormBuilderComponent {
  private readonly modalService = inject(ModalService);
  ConfigModal = ConfigModal;
  options = [
    { headerName: 'Text', colId: 'text' },
    { headerName: 'Number', colId: 'number' },
    { headerName: 'Password', colId: 'password' },
    { headerName: 'Textarea', colId: 'textarea' },
    { headerName: 'Checkbox', colId: 'checkbox' },
    { headerName: 'Radio Group', colId: 'radioGroup' },
    { headerName: 'Date', colId: 'date' },
    { headerName: 'Time', colId: 'time' },
    { headerName: 'Select', colId: 'select' },
    { headerName: 'Data Select', colId: 'dataselect' },
  ];
  draggedIndex = signal(-1);
  onDragStart(event: DragEvent, i: number): void {
    this.draggedIndex.set(i);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(i));
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDrop(event: DragEvent, isForm: boolean): void {
    event.preventDefault();
    if (!isForm) return;
    this.modalService.openEditModal({
      initValue: {
        label: '',
        key: '',
        width: '12',
        labelPosition: 'top',
        labelAlignment: 'left',
      },
      modalOptions: {
        confirmLabel: 'Save',
        headerText: this.options[this.draggedIndex()]?.headerName + ' Configuration',
      },
      formConfig: this.ConfigModal[
        this.options[this.draggedIndex()]!.colId
      ]! as FormConfiguration<object>,
    });
    this.draggedIndex.set(-1);
  }

  onDragEnd(): void {
    this.draggedIndex.set(-1);
  }
}
