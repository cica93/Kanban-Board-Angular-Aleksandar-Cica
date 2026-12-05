import { InjectionToken, TemplateRef } from '@angular/core';

export type ModalPosition = 'left' | 'center' | 'right';

export interface ModalOptions {
  cancelLabel: string;
  confirmLabel: string;
  width: string;
  backdrop: boolean;
  headerText: string;
  fullHeight: boolean;
  modalPosition: ModalPosition;
  showWarningIcon: boolean;
  content: string | TemplateRef<any>;
  actionTemplate?: TemplateRef<any>;
}

export const DEFAULT_MODAL_CONFIG: ModalOptions = {
  cancelLabel: 'Cancel',
  confirmLabel: 'Confirm',
  width: '450px',
  headerText: 'Header',
  fullHeight: false,
  modalPosition: 'left',
  showWarningIcon: false,
  backdrop: false,
  content: '',
};

export const CICA_MODAL_CONFIG_TOKEN = new InjectionToken<ModalOptions>('CICA_MODAL_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_MODAL_CONFIG,
});
