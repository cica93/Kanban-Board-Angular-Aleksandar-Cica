import { Component, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'cica-clear-button',
  styleUrl: './clear-button.component.scss',
  template: ` <span
    class="close-icon-wrapper"
    (click)="iconClick.emit($event)"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  </span>`,
})
export class ClearButtonComponent {
  iconClick = output<PointerEvent>();
}
