import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EmbeddedViewRef,
  EnvironmentInjector,
  inject,
  Injector,
  inputBinding,
  outputBinding,
  Service,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { DynamicFormComponent } from '../dynamic-form/dynamic-form.component';
import { FormConfiguration } from '../types/form-config';
import { map, merge, Observable, scan, startWith, Subject } from 'rxjs';
import {
  CICA_MODAL_CONFIG_TOKEN,
  DEFAULT_MODAL_CONFIG,
  ModalOptions,
} from '../types/config/modal-options';

@Service()
export class ModalService {
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly openModalSubject = new Subject<ComponentRef<ModalComponent>>();
  private readonly closeModalSubject = new Subject<ComponentRef<ModalComponent>>();
  modalCount$ = merge(
    this.openModalSubject.asObservable().pipe(map(() => 1)),
    this.closeModalSubject.asObservable().pipe(map(() => -1)),
  ).pipe(
    startWith(0),
    scan((acc, value) => acc + value, 0),
  );

  openModalObservable(): Observable<ComponentRef<ModalComponent>> {
    return this.openModalSubject.asObservable();
  }

  closeModalObservable(): Observable<ComponentRef<ModalComponent>> {
    return this.closeModalSubject.asObservable();
  }

  private createModal(config: {
    injector?: Injector;
    modalOptions: Partial<ModalOptions>;
    nodes: Node[];
  }): ComponentRef<ModalComponent> {
    const injectorOptions =
      (config.injector ?? this.injector)?.get(CICA_MODAL_CONFIG_TOKEN, { optional: true }) ??
      DEFAULT_MODAL_CONFIG;
    const componentRef = createComponent(ModalComponent, {
      environmentInjector: this.environmentInjector,
      elementInjector: config.injector ?? this.injector,
      bindings: [
        inputBinding('modalOptions', signal({ ...injectorOptions, ...config.modalOptions })),
        outputBinding('action', (modalAction) => {
          if (modalAction !== 'OK') {
            this.close(componentRef);
          }
        }),
      ],
      projectableNodes: [config.nodes],
    });
    this.openModalSubject.next(componentRef);
    componentRef.instance.action.subscribe((modalAction) => {
      if (modalAction !== 'OK') {
        this.close(componentRef);
      }
    });
    return componentRef;
  }

  openEditModal<FORM extends object, INIT extends FORM = FORM>(config: {
    injector?: Injector;
    formConfig: FormConfiguration<FORM>;
    initValue: INIT;
    modalOptions: Partial<ModalOptions>;
  }): {
    componentRef: ComponentRef<ModalComponent>;
    submitFormRef: ComponentRef<DynamicFormComponent<FORM, INIT>>;
  } {
    const submitFormRef = createSubmitForm(
      config.initValue,
      config.formConfig,
      config.injector ?? this.injector,
      this.environmentInjector,
      ((config.injector ?? this.injector).get(CICA_MODAL_CONFIG_TOKEN) ?? DEFAULT_MODAL_CONFIG)
        .backdrop,
    );

    this.appRef.attachView(submitFormRef.hostView);
    const componentRef = this.createModal({
      injector: config.injector,
      modalOptions: {
        ...config.modalOptions,
        modalPosition: 'right',
        showWarningIcon: false,
        fullHeight: true,
      },
      nodes: [submitFormRef.location.nativeElement as Node],
    });
    componentRef.onDestroy(() => {
      this.closeModalSubject.next(componentRef);
      if (!submitFormRef.hostView.destroyed) {
        this.appRef.detachView(submitFormRef.hostView);
        submitFormRef.destroy();
      }
    });
    this.attachView(componentRef, undefined);
    return { componentRef, submitFormRef };
  }

  openDeleteModal(config: {
    injector?: Injector;
    modalOptions: Partial<ModalOptions>;
  }): ComponentRef<ModalComponent> {
    const content = config.modalOptions.content ?? '';
    let contentView: EmbeddedViewRef<any> | undefined;
    let contentNodes: Node[];

    if (typeof content === 'string') {
      const span = document.createElement('span');
      span.textContent = content;
      contentNodes = [span];
    } else {
      contentView = content.createEmbeddedView({});
      contentView.detectChanges();
      contentNodes = contentView.rootNodes;
    }

    const componentRef = this.createModal({
      injector: config.injector,
      modalOptions: {
        ...config.modalOptions,
        modalPosition: 'center',
        showWarningIcon: true,
        fullHeight: false,
      },
      nodes: contentNodes,
    });

    this.attachView(componentRef, contentView);
    componentRef.onDestroy(() => {
      this.closeModalSubject.next(componentRef);
    });
    return componentRef;
  }

  close(componentRef: ComponentRef<ModalComponent>): void {
    destroy(this.appRef, componentRef);
  }

  private attachView(
    componentRef: ComponentRef<ModalComponent>,
    contentView: EmbeddedViewRef<any> | undefined,
  ): void {
    componentRef.onDestroy(() => contentView?.destroy());
    this.appRef.attachView(componentRef.hostView);
    document.body.appendChild(componentRef.location.nativeElement);
  }
}

export function destroy<T>(appRef: ApplicationRef, componentRef: ComponentRef<T>): void {
  appRef.detachView(componentRef.hostView);
  componentRef.destroy();
}

export function templateToNodes<T>(
  template: TemplateRef<T> | string,
  viewContainer: ViewContainerRef,
): Node[] {
  if (typeof template === 'string') {
    const span = document.createElement('span');
    span.textContent = template;
    const nodes: Node[] = [span];
    return nodes;
  }
  const view = viewContainer.createEmbeddedView(template);

  view.detectChanges();

  return [...view.rootNodes];
}

export function closeModal(
  appRef: ApplicationRef,
  ref: ComponentRef<ModalComponent> | undefined,
  submitFormComponentRef?: ComponentRef<unknown>,
): void {
  const componentRef = ref;
  ref = undefined;
  submitFormComponentRef?.destroy();
  submitFormComponentRef = undefined;

  if (!componentRef) {
    return;
  }

  componentRef.location.nativeElement.remove();
  if (componentRef.hostView.destroyed) {
    return;
  }

  destroy(appRef, componentRef);
}

export function createSubmitForm<FORM extends object, INIT extends FORM = FORM>(
  initValue: INIT,
  formConfig: FormConfiguration<FORM>,
  elementInjector: Injector,
  environmentInjector: EnvironmentInjector,
  closeNgSelectOnSelect?: boolean,
): ComponentRef<DynamicFormComponent<FORM, INIT>> {
  return createComponent<DynamicFormComponent<FORM, INIT>>(DynamicFormComponent, {
    elementInjector,
    environmentInjector,
    bindings: [
      inputBinding('initValue', signal(initValue ? structuredClone(initValue) : initValue)),
      inputBinding('formConfig', signal(formConfig)),
      inputBinding('closeNgSelectOnSelect', signal(closeNgSelectOnSelect ?? false)),
    ],
  });
}
