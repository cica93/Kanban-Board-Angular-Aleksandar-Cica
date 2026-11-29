import { InjectionToken } from "@angular/core";

export interface CicaInputConfig {
  showClearButton: boolean;
  debounceTime: number;
  maxLenght: number;
  maxTextAreaLength: number;
  minNumberValue: number;
  maxNumberValue: number;
}

export const DEFAULT_INPUT_CONFIG: CicaInputConfig = {
    showClearButton: false,
    debounceTime: 300,
    maxLenght: 100,
    maxTextAreaLength: 100,
    minNumberValue: 0,
    maxNumberValue: 999999999
}

export const CICA_INPUT_CONFIG_TOKEN = new InjectionToken<CicaInputConfig>('CICA_INPUT_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_INPUT_CONFIG,
});
