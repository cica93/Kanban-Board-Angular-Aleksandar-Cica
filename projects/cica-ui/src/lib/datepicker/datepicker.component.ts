import {
  Component,
  computed,
  effect,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { InputComponent } from '../input/input.component';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { FormValueControl } from '@angular/forms/signals';
import { DateType, SelectionType } from '../types/form-config';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';
import { TimePickerComponent } from '../time-picker/time-picker.component';

@Component({
  selector: 'cica-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.scss',
  imports: [InputComponent, ClickOutsideDirective, TimePickerComponent],
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => DatepickerComponent) }],
})
export class DatepickerComponent
  implements Focusable, FormValueControl<Date | string | null | Date[] | string[]>
{
  constructor() {
    effect(() => {
      const value = this.value();
      if (
        (value && !this.inclideTime() && this.selectionType() === 'single') ||
        (value &&
          !this.inclideTime() &&
          this.selectionType() === 'range' &&
          isArray(value) &&
          value[0] &&
          value[1])
      ) {
        this.isOpen.set(false);
      }
    });
  }
  input = viewChild.required<InputComponent>(InputComponent);
  inclideTime = input(false);
  readonly = input(false);
  minuteStep = input(5);

  dateType = input<DateType | undefined>('string');
  clearable = input<boolean>(false);
  selectionType = input<SelectionType | undefined>('single');
  value = model<Date | string | null | Date[] | string[]>(null);
  timeValue = computed(() => {
    const value = this.value();
    if (!value || Array.isArray(value)) {
      return null;
    }
    if (typeof value === 'string') {
      return value.split(' ')[1] ?? null;
    }
    return [value.getHours(), value.getMinutes].join(':');
  });
  disabled = input<boolean>(false);
  valueAsString = computed(() => {
    if (!this.value()) {
      return '';
    }
    if (Array.isArray(this.value())) {
      const array = this.value() as Array<string> | Array<Date>;
      if (array.length === 0) {
        return '';
      }
      if (isStringArray(array)) {
        return array.join(' - ');
      } else {
        return array.map((e) => e.toLocaleDateString()).join(' - ');
      }
    } else {
      if (isString(this.value())) {
        return this.value() as string;
      }
      return (this.value() as Date).toLocaleDateString();
    }
  });
  placeholder = input('Select date');
  minDate = input<Date | string | null | undefined>(null);
  maxDate = input<Date | string | null | undefined>(null);

  dateChange = output<Date | null>();

  isOpen = signal(false);

  currentDate = signal(new Date());

  readonly monthYear = computed(() =>
    this.currentDate().toLocaleString('en-US', {
      month: 'long',
    }),
  );

  readonly days = computed(() => {
    const date = this.currentDate();

    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => {
      const day = index - firstDay + 1;

      if (day < 1 || day > daysInMonth) return null;

      return new Date(year, month, day);
    });
  });

  open(): void {
    if (!this.disabled()) {
      this.isOpen.set(true);
    }
  }

  previousMonth(): void {
    this.currentDate.update((date) => new Date(date.getFullYear(), date.getMonth() - 1, 1));
  }

  nextMonth(): void {
    this.currentDate.update((date) => new Date(date.getFullYear(), date.getMonth() + 1, 1));
  }

  setDate(event: InputEvent): void {
    const value = (event.target as HTMLInputElement).value;
    const [dateAsString, time] = value.split(' ');
    const date = parseDate(dateAsString!, 'YYYY-MM-dd');
    if (date) {
      this.selectDate(date);
      if (this.inclideTime()) {
        this.setTime(time);
      }
    }
  }

  selectDate(date: Date): void {
    if (this.selectionType() === 'range') {
      if (!this.value()) {
        this.value.set(this.getFormatedDate(date));
      }
      if (this.dateType() === 'date') {
        this.value.update((v) => {
          const dates: Date[] = isDateArray(v) ? v : [];
          if (dates.length === 0 || !dates[0] || (dates[0] && dates[1])) {
            return [date];
          }
          if (dates[0] > date) return [date, dates[0]];
          return [dates[0], date];
        });
      } else {
        this.value.update((v) => {
          this.setHoursAndMinutes(date);
          const formattedDate = formatDate(date, this.inclideTime());
          const dates: string[] = isStringArray(v) ? v : [];
          if (dates.length === 0 || !dates[0] || (dates[0] && dates[1])) {
            return [formattedDate];
          }
          if (new Date(dates[0]) > date) return [formattedDate, dates[0]];
          return [dates[0], formattedDate];
        });
      }
    } else {
      if (this.inclideTime()) {
        this.setHoursAndMinutes(date);
      }
      this.value.set(this.getFormatedDate(date));
    }
  }

  private setHoursAndMinutes(date: Date): void {
    const [hours, minutes] = this.parseTime(this.timeValue());
    if (this.inclideTime()) {
      date.setHours(hours!);
      date.setMinutes(minutes!);
    }
  }

  private getFormatedDate(date: Date): string | Date {
    return this.dateType() === 'date' ? date : formatDate(date, this.inclideTime());
  }

  isInRange(date: Date | null): boolean {
    const selected = this.value();
    if (selected && date && isArray(selected) && selected[0] && selected[1]) {
      if (isDateArray(selected)) {
        return date > selected[0] && date < selected[1];
      } else if (isStringArray(selected)) {
        return date > new Date(selected[0]) && date < new Date(selected[1]);
      }
      return false;
    }
    return false;
  }

  isSelected(date: Date | null): boolean {
    const selected = this.value();
    if (!selected || !date) {
      return false;
    }
    const fomatedDate = formatDate(date);
    if (isStringArray(selected))
      return (
        (!!selected[0] && this.isEqualDateExcludeHours(selected[0], fomatedDate)) ||
        (!!selected[1] && this.isEqualDateExcludeHours(selected[1], fomatedDate))
      );
    if (isDateArray(selected))
      return (
        (!!selected[0] && formatDate(selected[0]) === fomatedDate) ||
        (!!selected[1] && formatDate(selected[1]) === fomatedDate)
      );
    if (isDate(selected)) {
      return formatDate(selected) === fomatedDate;
    }
    return this.isEqualDateExcludeHours(selected, fomatedDate);
  }

  private isEqualDateExcludeHours(date1: string, date2: string): boolean {
    const [d1, d2] = [date1.split(' ')[0], date2.split(' ')[0]];
    return !!d1 && !!d2 && d1 === d2;
  }

  isDisabled(date: Date | null): boolean {
    if (!date) return true;
    const min = this.minDate();
    const max = this.maxDate();
    return (!!min && date < this.startOfDay(min)) || (!!max && date > this.startOfDay(max));
  }

  today(): void {
    const today = new Date();
    this.selectDate(today);
    this.currentDate.set(today);
  }

  setTime(time: string | null | undefined): void {
    if (!time || time.split(':').length != 2) {
      return;
    }
    this.value.update((value) => {
      if (isArray(value)) {
        return value;
      }
      if (isDate(value)) {
        const [hours, minutes] = this.parseTime(time);
        value.setHours(hours!);
        value.setMinutes(minutes!);
      } else if (isString(value)) {
        const [hours, minutes] = (time || '00:00').split(':');
        value = value.split(' ')[0] + ` ${hours}:${minutes}`;
      } else {
        if (this.dateType() === 'date') {
          const [hours, minutes] = this.parseTime(time);
          value = new Date();
          value.setHours(hours!);
          value.setMinutes(minutes!);
        } else {
          value = formatDate(new Date()) + ' ' + time;
        }
      }
      return value;
    });
  }

  focus(): void {
    this.input().focus();
  }

  private parseTime(time: string | null | undefined): number[] {
    return (time || '00:00').split(':').map(Number);
  }

  clear(): void {
    this.value.set(null);
  }

  private startOfDay(date: Date | string): Date {
    if (isDate(date)) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }
    const [year, month, day] = date.split('/').map(Number);
    return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
  }
}

export function isStringArray(array: unknown): array is Array<string> {
  return isArray(array) && array.every(isString);
}

export function isDateArray(array: unknown): array is Array<Date> {
  return isArray(array) && array.every(isDate);
}

export function isString(obj: unknown): obj is string {
  return typeof obj === 'string';
}

export function isDate(obj: unknown): obj is Date {
  return obj instanceof Date;
}

export function isArray(obj: unknown): obj is Array<unknown> {
  return !!obj && Array.isArray(obj);
}

export function formatDate(date: Date, includeTime?: boolean): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  const d = `${year}-${month}-${day}`;
  if (includeTime) {
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${d} ${hour}:${minute}`;
  }
  return d;
}

function parseDate(value: string, format: string): Date | null {
  const separators = ['.', '-', '/'];
  const separator = separators.find((s) => format.includes(s));

  if (!separator) {
    return null;
  }

  const values = value.split(separator).map(Number);
  const formats = format.split(separator);

  if (values.length !== 3 || formats.length !== 3 || values.some(Number.isNaN)) {
    return null;
  }

  const dateParts: Record<string, number> = {};

  formats.forEach((part, index) => {
    dateParts[part] = values[index]!;
  });

  const year = dateParts['yyyy'];
  const month = dateParts['MM'];
  const day = dateParts['dd'];

  if (year === undefined || month === undefined || day === undefined) {
    return null;
  }

  return new Date(year, month - 1, day);
}
