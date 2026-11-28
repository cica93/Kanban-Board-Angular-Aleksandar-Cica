import {
  Component,
  HostListener,
  input,
  signal,
  model,
  viewChild,
  computed,
  forwardRef,
} from '@angular/core';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';
import { InputComponent } from '../input/input.component';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'cica-time-picker',
  templateUrl: './time-picker.component.html',
  styleUrl: './time-picker.component.scss',
  imports: [ClickOutsideDirective, InputComponent],
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => TimePickerComponent) }],
})
export class TimePickerComponent implements FormValueControl<string | null>, Focusable {
  private elementRef = viewChild.required<InputComponent>(InputComponent);

  placeholder = input('Select time');
  minuteStep = input(5);
  readonly = input(false);
  clearable = input(true);
  dropdownPosition = input<'top' | 'bottom'>('bottom');

  value = model<string | null>(null);
  isOpen = signal(false);
  disabled = input(false);

  selectedHour = computed(() => this.value()?.split(':')[0] ?? '00');
  selectedMinute = computed(() => this.value()?.split(':')[1] ?? '00');

  readonly hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

  get minutes(): string[] {
    const step = Math.min(60, Math.max(1, Math.floor(this.minuteStep())));
    return Array.from({ length: Math.ceil(60 / step) }, (_, i) =>
      String(i * step).padStart(2, '0'),
    ).filter((minute) => Number(minute) < 60);
  }

  toggleDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      this.initializeSelection();
    }
  }

  selectHour(hour: string): void {
    this.value.update((v) => hour + ':' + (v?.split(':')[1] ?? '00'));
  }

  selectMinute(minute: string): void {
    this.value.update((v) => (v?.split(':')[0] ?? '00') + ':' + minute);
  }

  valueChange(text: string | number | boolean | null): void {
    if (typeof text !== 'string') {
      return;
    }
    if (this.isValidTime(text)) {
      this.setValue(text);
    } else {
      this.value.set(null);
    }
  }

  clear(event: Event): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    this.value.set(null);
  }

  private setValue(time: string): void {
    this.setInternalValue(time);
    this.setValue(time);
  }

  private setInternalValue(time: string): void {
    const [hour, minute] = time.split(':');
    this.value.set((hour ?? '00') + ':' + (minute ?? '00'));
  }

  private initializeSelection(): void {
    const current = this.value() ?? '00:00';
    const [hour, minute] = current.split(':');
    this.value.set((hour ?? '00') + ':' + (minute ?? '00'));
  }

  private isValidTime(value: string | null): boolean {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '');

    return !!match;
  }

  focus(): void {
    this.elementRef().focus();
  }

  @HostListener('keydown.escape')
  onEscape(): void {
    this.isOpen.set(false);
  }
}
