import { Directive, effect, inject, input } from '@angular/core';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';

@Directive({
  selector: '[cicaFirstFocus]',
})
export class FirstFocusDirective {
  private readonly hostElement = inject<Focusable>(FOCUS_INJECTOR);

  cicaFirstFocus = input<boolean>(false);

  constructor() {
    effect(() => {
      if (this.cicaFirstFocus()) {
        this.hostElement.focus();
      }
    });
  }
}
