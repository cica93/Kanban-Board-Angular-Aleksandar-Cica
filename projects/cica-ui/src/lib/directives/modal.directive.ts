import {
  ApplicationRef,
  ComponentRef,
  Directive,
  inject,
  input,
  output,
  Injector,
} from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { ModalService } from '../service/modal.service';
import { FormConfiguration } from '../types/form-config';
import { ModalOptions } from '../../public-api';

@Directive({
  selector: '[cicaModal]',
  host: {
    '(click)': 'handleClick()',
  },
})
export class ModalDirective<FORM extends object, INIT extends FORM = FORM> {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(Injector);
  private readonly modalService = inject(ModalService);
  cicaModal = input<Partial<ModalOptions>>({});
  initValue = input<INIT>();
  onConfirm = output<{
    componentRef: ComponentRef<ModalComponent>;
    appRef: ApplicationRef;
  }>();
  formConfig = input<FormConfiguration<FORM>>();
  onSubmitForm = output<{
    formValue: FORM;
    initValue: INIT;
    componentRef: ComponentRef<ModalComponent>;
  }>();
  modalOpenEvent = output<ComponentRef<ModalComponent>>();
  componentRef?: ComponentRef<ModalComponent>;

  handleClick(): void {
    if (this.formConfig()) {
      const { componentRef, submitFormRef } = this.modalService.openEditModal<FORM, INIT>({
        injector: this.injector,
        formConfig: this.formConfig()!,
        initValue: this.initValue()!,
        modalOptions: this.cicaModal(),
      });
      componentRef.instance.action.subscribe((modalAction) => {
        if (modalAction === 'OK') {
          submitFormRef.instance.sumbitForm();
        } else {
          this.modalService.close(componentRef);
        }
      });
      submitFormRef.instance.onSubmitForm.subscribe((formValue) => {
        this.onSubmitForm.emit({ initValue: this.initValue()!, formValue, componentRef });
      });
    } else {
      const modalRef = this.modalService.openDeleteModal({
        modalOptions: this.cicaModal(),
      });

      modalRef.instance.action.subscribe((modalAction) => {
        if (modalAction === 'OK') {
          this.modalService.close(modalRef);
          this.onConfirm.emit({ componentRef: modalRef, appRef: this.appRef });
        } else {
          this.modalService.close(modalRef);
        }
      });
    }
  }
}
