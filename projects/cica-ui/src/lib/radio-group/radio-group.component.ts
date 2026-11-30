import { Component, forwardRef, input, model } from '@angular/core';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';
import { FormValueControl } from '@angular/forms/signals';

export interface RadioOption<T = string | number> {
  label: string;
  value: T;
  disabled?: boolean;
}

@Component({
  selector: 'cica-radio-group',
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.scss',
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => RadioGroupComponent) }],
})
export class RadioGroupComponent<T = string | number>
  implements FormValueControl<T | null>, Focusable
{
  options = input.required<RadioOption<T>[]>();
  radioGroupName = input(`radio-group-${Math.random().toString(36).slice(2)}`);
  labelPosition = input<'before' | 'after'>('after');
  direction = input<'horizontal' | 'vertical'>('vertical');
  disabled = input(false);
  value = model<T | null>(null);
  //protected readonly = input<boolean | unknown>();

  selectOption(option: RadioOption<T>): void {
    if (this.disabled() || option.disabled) {
      return;
    }
    this.value.set(option.value);
  }

  isSelected(option: RadioOption<T>): boolean {
    return Object.is(this.value(), option.value);
  }

  focus(): void {}
}
