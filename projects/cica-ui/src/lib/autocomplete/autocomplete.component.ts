import {
  Component,
  computed,
  contentChild,
  forwardRef,
  input,
  model,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { InputComponent } from '../input/input.component';
import { DropdownPanelComponent } from '../dropdown-panel/dropdown-panel.component';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';

@Component({
  selector: 'cica-autocomplete',
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.scss',
  imports: [ClickOutsideDirective, InputComponent, DropdownPanelComponent],
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => AutocompleteComponent) }],
})
export class AutocompleteComponent<T> implements FormValueControl<T | null>, Focusable {
  placeholder = input('Search...');
  options = input<T[]>([]);
  maxHight = input<string>('240px');
  displayWith = input<(option: T) => string>((option) => String(option));
  filterFn = input<(option: T, query: string) => boolean>((option, query) =>
    this.displayWith()(option).toLowerCase().includes(query.toLowerCase()),
  );
  optionTemplate = contentChild<TemplateRef<any>>('optionTemplate');

  clearable = input(true);
  disabled = model(false);
  value = model<T | null>(null);

  query = signal('');
  isOpen = signal(false);
  activeIndex = signal(-1);

  inputElement = viewChild<InputComponent>(InputComponent);

  filteredOptions = computed(() => {
    const query = (this.query() ?? '').trim();

    if (!query) {
      return this.options();
    }

    return this.options().filter((option) => this.filterFn()(option, query));
  });

  onInput(value: string): void {
    this.query.set(value);
    this.value.set(null);

    this.activeIndex.set(-1);
    this.isOpen.set(true);
  }

  selectOption(option: T): void {
    this.value.set(option);
    this.query.set(this.displayWith()(option));
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  clear(): void {
    this.value.set(null);
    this.query.set('');
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.focus();
  }

  focus(): void {
    this.inputElement()!.focus();
  }

  onBlur(): void {
    // Allow option click to execute before closing.
    setTimeout(() => this.isOpen.set(false), 150);
  }

  onInputEvent(event: InputEvent): void {
    const value = (event.target as HTMLInputElement).value;
    this.isOpen.set(!!value);
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;

    const options = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen.set(true);

        this.activeIndex.update((index) => {
          if (index === options.length - 1) {
            return 0;
          }
          return index + 1;
        });
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((index) => {
          if (index === 0) {
            return options.length - 1;
          }
          return index - 1;
        });
        break;

      case 'Enter':
        event.preventDefault();

        if (this.isOpen() && options[this.activeIndex()]) {
          this.selectOption(options[this.activeIndex()]!);
        }
        break;

      case 'Escape':
        this.isOpen.set(false);
        break;
    }
  }
}
