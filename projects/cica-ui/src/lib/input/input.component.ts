import {
  Component,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { ClearButtonComponent } from '../clear-button/clear-button.component';
import { DebounceInputDirective } from '../directives/debounce-input.directive';
import { InputType } from '../types/form-config';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';
import { CICA_LIBRARY_CONFIG } from '../../public-api';

@Component({
  imports: [ClearButtonComponent, DebounceInputDirective],
  selector: 'cica-input',
  styleUrl: './input.component.scss',
  templateUrl: './input.component.html',
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => InputComponent) }],
})
export class InputComponent
  implements FormValueControl<string | number | boolean | null>, Focusable
{
  label = input<string | undefined>();
  placeholder = input<string | undefined>();
  value = model<string | number | boolean | null>(null);
  disabled = input<boolean>(false);
  invalid = input<boolean>(false);
  touched = input<boolean>(false);
  readonly = input<boolean>(false);
  maxlength = input<number | undefined>();
  clearable = input<boolean>(false);
  showTogglePassword = input<boolean>(true);
  inputType = input<InputType>('text');
  inputFocus = output<FocusEvent>();
  inputBlur = output<FocusEvent>();
  keydown = output<KeyboardEvent>();
  inputClick = output<PointerEvent>();
  clearClick = output<PointerEvent>();
  inputInput = output<InputEvent>();
  debounceInputChange = output<string>();
  debounceTime = input<number | undefined>(undefined);
  minLength = input<number>();
  maxLength = input<number | undefined>();
  private initFocus = signal<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  minValue = input<number | undefined>(undefined);
  maxValue = input<number | undefined>(undefined);
  inputElement = viewChild<ElementRef<HTMLInputElement>>('inputElement');
  textareaElement = viewChild<ElementRef<HTMLTextAreaElement>>('textareaElement');

  readonly config = inject(CICA_LIBRARY_CONFIG);

  constructor() {
    effect(() => {
      if (this.inputElement() && this.initFocus()) {
        this.inputElement()!.nativeElement.focus();
      } else if (this.textareaElement() && this.initFocus()) {
        this.textareaElement()!.nativeElement.focus();
      }
    });
  }

  clear(event: PointerEvent): void {
    this.value.set('');
    this.clearClick.emit(event);
  }

  focus(): void {
    this.initFocus.set(true);
  }

  togglePassword(target: EventTarget | null): void {
    if (!target) {
      return;
    }
    const element = target as HTMLElement;
    const input = element.closest('.input-wrapper')?.querySelector('input') as HTMLInputElement;
    input.type = input.type === 'password' ? 'text' : 'password';
    element.querySelectorAll<SVGElement>('svg').forEach((e) => e.classList.toggle('d-none'));
  }

  onInput(event: InputEvent): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.value.set(value);
    this.inputInput.emit(event);
  }

  // private applyMask(value: string): string {
  //   if (!this.mask()) {
  //     return value;
  //   }
  //   const raw = this.removeMask(value);
  //   let result = '';
  //   let rawIndex = 0;

  //   for (const maskChar of this.mask()!) {
  //     if (rawIndex >= raw.length) break;

  //     const char = raw[rawIndex]!;

  //     if (maskChar === '9') {
  //       if (/\d/.test(char)) {
  //         result += char;
  //         rawIndex++;
  //       } else {
  //         rawIndex++;
  //       }
  //     } else if (maskChar === 'A') {
  //       if (/[a-zA-Z]/.test(char)) {
  //         result += char;
  //         rawIndex++;
  //       } else {
  //         rawIndex++;
  //       }
  //     } else if (maskChar === '*') {
  //       if (/[a-zA-Z0-9]/.test(char)) {
  //         result += char;
  //         rawIndex++;
  //       } else {
  //         rawIndex++;
  //       }
  //     } else {
  //       result += maskChar;
  //     }
  //   }

  //   return result;
  // }

  // private removeMask(value: string): string {
  //   return value.replace(/[^a-zA-Z0-9]/g, '');
  // }
}
