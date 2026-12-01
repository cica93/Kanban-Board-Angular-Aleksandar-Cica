import { Component, contentChildren, effect, input, output } from '@angular/core';
import { AccordionItemComponent } from './accordion-item/accordion-item.component';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { map, merge } from 'rxjs';

@Component({
  selector: 'cica-accordion',
  imports: [],
  template: ` <ng-content select="cica-accordion-item" /> `,
})
export class AccordionComponent {
  private items = contentChildren(AccordionItemComponent);
  multiple = input(false);
  initiallyOpen = input<number[] | number>([]);
  itemOpened = output<number>();

  constructor() {
    effect(() => {
      const items = this.items();

      const value = this.initiallyOpen();
      const initiallyOpen = Array.isArray(value) ? value : [value];

      items.forEach((item, index) => {
        item.expanded.set(initiallyOpen.includes(index));
      });
    });

    // Handle toggle events
    effect((onCleanup) => {
      const items = this.items();

      const subscription = merge(
        ...items.map((item, index) =>
          outputToObservable(item.toggle).pipe(map(() => ({ item, index }))),
        ),
      ).subscribe(({ item, index }) => {
        const isOpening = !item.expanded();

        if (this.multiple()) {
          item.expanded.set(isOpening);
        } else {
          items.forEach((element, i) => {
            element.expanded.set(i === index && isOpening);
          });
        }

        if (isOpening) this.itemOpened.emit(index);
      });

      onCleanup(() => subscription.unsubscribe());
    });
  }
}
