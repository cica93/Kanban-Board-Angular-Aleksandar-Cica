import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, model, output, TemplateRef } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  imports: [NgTemplateOutlet],
  selector: 'cica-dropdown-panel',
  styleUrl: './dropdown-panel.component.scss',
  templateUrl: './dropdown-panel.component.html',
})
export class DropdownPanelComponent<T> implements FormValueControl<T | null> {
  activeIndex = model<number>(-1);
  options = input<T[]>([]);
  value = model<T | null>(null);
  maxHight = input<string>('240px');
  panelScroToEnd = output<'top' | 'bottom'>();
  panelScroll = output<Event>();
  displayWith = input<(option: T) => string>((option) => String(option));
  optionTemplate = input<TemplateRef<any> | null | undefined>();
  notFoundTemplate = input<TemplateRef<any> | null | undefined>();
  headerTemplate = contentChild<TemplateRef<any>>('headerTemplate');
  footerTemplate = contentChild<TemplateRef<any>>('footerTemplate');

  optionSelect(option: T, index: number): void {
    this.value.set(option);
    this.activeIndex.set(index);
  }

  onScroll(event: Event): void {
    const { scrollTop, clientHeight, scrollHeight } = event.target as HTMLElement;
    const isBottom = scrollTop + clientHeight >= scrollHeight - 1;
    this.panelScroll.emit(event);
    if (isBottom) {
      this.panelScroToEnd.emit('bottom');
    } else if (scrollTop === 0) {
      this.panelScroToEnd.emit('top');
    }
  }
}
