import { Component, computed, effect, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'cica-toggle-button',
  template: `
    <button
      type="button"
      class="toggle"
      [class.active]="isChecked()"
      [disabled]="disabled()"
      [attr.aria-checked]="isChecked()"
      role="switch"
      (click)="toggle()"
    >
      <span class="toggle-thumb"></span>
    </button>
  `,
  styleUrl: './toggle-button.component.scss',
})
export class ToggleButtonComponent implements FormValueControl<string> {
  disabled = model(false);
  onValue = input.required<string>();
  offValue = input.required<string>();
  value = model('');

  constructor() {
    effect(() => {
      if (!this.value()) {
        this.value.set(this.offValue());
      }
    });
  }

  toggle(): void {
    if (!this.disabled()) {
      this.value.update((value) => (value === this.onValue() ? this.offValue() : this.onValue()));
    }
  }

  isChecked = computed(() => this.value() === this.onValue());
}
