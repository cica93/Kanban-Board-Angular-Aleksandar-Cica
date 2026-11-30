import { InjectionToken } from '@angular/core';

export const CICA_FORM_CONFIG_TOKEN = new InjectionToken<any>('CICA_FORM_CONFIG', {
  providedIn: 'root',
  factory: () => {},
});
