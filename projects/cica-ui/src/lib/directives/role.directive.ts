import {
  Directive,
  effect,
  inject,
  InjectionToken,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

import { isObservable, Observable, of } from 'rxjs';

export type RoleFactory = () => string[] | Observable<string[]>;

export const ROLE_ARRAY_FACTORY = new InjectionToken<RoleFactory>('ROLE_FACTORY');

@Directive({
  selector: '[cicaRole]',
})
export class RoleDirective {
  private readonly template = inject(TemplateRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly roles = inject(ROLE_ARRAY_FACTORY);

  cicaRole = input.required<string>();

  constructor() {
    effect((onCleanup) => {
      const role = this.cicaRole();

      const result = this.roles();

      const roles$ = isObservable(result) ? result : of(result);

      const subscription = roles$.subscribe((roles) => {
        this.viewContainer.clear();

        if (roles.includes(role)) {
          this.viewContainer.createEmbeddedView(this.template);
        }
      });

      onCleanup(() => {
        subscription.unsubscribe();
        this.viewContainer.clear();
      });
    });
  }
}
