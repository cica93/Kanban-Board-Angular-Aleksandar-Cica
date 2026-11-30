import {
  Component,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { ClearButtonComponent } from '../clear-button/clear-button.component';
import { NumberType } from '../types/form-config';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';
import { CICA_INPUT_CONFIG_TOKEN, DEFAULT_INPUT_CONFIG } from '../types/config/cica-input.config';

@Component({
  imports: [ClearButtonComponent],
  selector: 'cica-number-input',
  templateUrl: './number-input.component.html',
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => NumberInputComponent) }],
})
export class NumberInputComponent implements FormValueControl<number | null>, Focusable {
  protected readonly config =
    inject(CICA_INPUT_CONFIG_TOKEN, { optional: true }) ?? DEFAULT_INPUT_CONFIG;
  prefix = input<string | undefined>();
  suffix = input<string | undefined>();
  placeholder = input<string | undefined>();
  value = model<number | null>(null);
  min = input<number | undefined>(undefined);
  max = input<number | undefined>(undefined);
  disabled = input<boolean>(false);
  invalid = input<boolean>(false);
  touched = input<boolean>(false);
  readonly = input<boolean>(false);
  maxlength = input<number | undefined>();
  clearable = input<boolean>(false);
  inputType = input<NumberType>('number');
  inputFocus = output<FocusEvent | undefined>();
  inputBlur = output<FocusEvent>();
  keydown = output<KeyboardEvent>();
  inputClick = output<PointerEvent>();
  clearClick = output<PointerEvent>();
  inputInput = output<InputEvent>();
  inputElement = viewChild.required<ElementRef<HTMLInputElement>>('inputElement');


  clear(event: PointerEvent): void {
    this.value.set(null);
    this.clearClick.emit(event);
  }

  focus(): void {
    this.inputElement().nativeElement.focus();
    this.select();
  }

  select(): void {
    this.inputElement().nativeElement.select();
  }

  onInput(event: InputEvent): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.value.set(isNumber(value) ? Number(value) : null);
    this.inputInput.emit(event);
  }
}


function isNumber(value: string): boolean {
  return value.trim() !== '' && !Number.isNaN(Number(value));
}