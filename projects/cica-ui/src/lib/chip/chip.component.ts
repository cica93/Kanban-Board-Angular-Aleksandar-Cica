import { Component, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'cica-chip',
  styleUrl: './chip.component.scss',
  template: ` <span class="chip">
    <ng-content />

    <button
      type="button"
      class="remove-chip"
      (click)="onRemove.emit($event)"
    >
      &times;
    </button>
  </span>`,
})
export class ChipComponent {
  onRemove = output<PointerEvent>();
}
