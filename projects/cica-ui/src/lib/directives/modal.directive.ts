import {
  ApplicationRef,
  ComponentRef,
  Directive,
  EnvironmentInjector,
  inject,
  input,
  output,
  TemplateRef,
  Injector,
} from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { ModalService } from '../service/modal.service';
import { FormConfiguration } from '../types/form-config';

@Directive({
  selector: '[cicaModal]',
  host: {
    '(click)': 'handleClick()',
  },
})
export class ModalDirective<FORM extends object, INIT extends FORM = FORM> {
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly modalService = inject(ModalService);
  initValue = input<INIT>();
  cicaModal = input.required<string | TemplateRef<any>>();
  cancelLabel = input<string | undefined>();
  confirmLabel = input<string | undefined>();
  showWarningIcon = input<boolean>(false);
  fullHeight = input<boolean>(false);
  modalPosition = input<'left' | 'center' | 'right'>('center');
  headerText = input<string | undefined>();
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
  onCancel = output<void>();
  componentRef?: ComponentRef<ModalComponent>;

  handleClick(): void {
    if (this.formConfig()) {
      const { componentRef, submitFormRef } = this.modalService.openEditModal<FORM, INIT>({
        environmentInjector: this.environmentInjector,
        injector: this.injector,
        formConfig: this.formConfig()!,
        initValue: this.initValue()!,
        modalOptions: {
          modalPosition: 'right',
          confirmLabel: this.confirmLabel(),
          headerText: this.headerText(),
        },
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
        modalOptions: {
          modalPosition: 'center',
          confirmLabel: this.confirmLabel(),
          headerText: this.headerText(),
          content: this.cicaModal(),
        },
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
