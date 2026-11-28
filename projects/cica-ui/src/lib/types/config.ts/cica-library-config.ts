import { InjectionToken } from "@angular/core";

export interface CicaLibraryConfig {
  dateFormat: string;
  timeFormat: string;
  locale: string;
  modal: {
    backdrop?: boolean;
    cancelLabel?: string;
    defalutWidth?: string
    okLabel?: string;
  };
  input: {
    showClearButton: boolean;
    debounceTime: number;
    maxLenght: number;
    maxTextAreaLength: number;
    minNumberValue: number;
    maxNumberValue: number;
  };
}

export const DEFAULT_UI_CONFIG: CicaLibraryConfig = {
  dateFormat: 'YYYY/MM/DD',
  timeFormat: 'HH:mm',
  locale: 'en',
  modal: {
    backdrop: false,
    cancelLabel: 'cancel',
    defalutWidth: '400px',
    okLabel: 'ok',
  },
  input: {
    showClearButton: true,
    debounceTime: 300,
    maxLenght: 100,
    maxTextAreaLength: 500,
    minNumberValue: 0,
    maxNumberValue: 99999999,
  },
};

export const CICA_LIBRARY_CONFIG = new InjectionToken<CicaLibraryConfig>('UI_LIBRARY_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_UI_CONFIG,
});
