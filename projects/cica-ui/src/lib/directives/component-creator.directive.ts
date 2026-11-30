import {
  Directive,
  effect,
  inject,
  input,
  inputBinding,
  signal,
  Type,
  ViewContainerRef,
} from '@angular/core';

@Directive({
  selector: '[cicaComponentCreator]',
})
export class ComponentCretorDirective {
  private readonly el = inject(ViewContainerRef);
  cicaComponentCreator = input.required<Type<unknown> | undefined>();
  inputs = input<Record<string, any> | undefined>(undefined);

  constructor() {
    effect(() => {
      this.el.clear();
      if (this.cicaComponentCreator()) {
        this.el.createComponent(this.cicaComponentCreator()!, {
          bindings: Object.entries(this.inputs() ?? {}).map(([key, value]) => {
            return inputBinding(key, signal(value));
          }),
        });
      } else {
        console.error('error no component provided');
      }
    });
  }
}
