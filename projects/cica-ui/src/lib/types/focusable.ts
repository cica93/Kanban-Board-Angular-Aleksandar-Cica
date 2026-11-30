import { InjectionToken } from '@angular/core';

export interface Focusable {
  focus(event?: FocusEvent): void;
}

export const FOCUS_INJECTOR = new InjectionToken<Focusable>('focus');
