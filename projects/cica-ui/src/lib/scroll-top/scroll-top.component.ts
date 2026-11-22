import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'cica-scroll-top',
  template: `@if (visible()) {
    <button
      type="button"
      class="scroll-top"
      aria-label="Scroll to top"
      (click)="scrollToTop()"
    >
      ↑
    </button>
  }`,
  styleUrl: './scroll-top.component.scss',

  host: {
    '(window:scroll)': 'onWindowScroll()',
  },
})
export class ScrollTopComponent {
  readonly threshold = input(400);

  readonly visible = signal(false);

  onWindowScroll(): void {
    this.visible.set(window.scrollY > this.threshold());
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
}
