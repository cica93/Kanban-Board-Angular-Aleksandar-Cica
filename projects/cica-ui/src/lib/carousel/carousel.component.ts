import { Component, computed, effect, input, signal } from '@angular/core';

@Component({
  selector: 'cica-carousel',
  templateUrl: './carousel.component.html',
  styleUrl: './carousel.component.scss',
})
export class CarouselComponent {
  images = input<string[]>([]);
  visibleItems = input(1);
  autoplay = input(true);
  interval = input(3000);

  currentIndex = signal(0);

  readonly total = computed(() => this.images().length);

  readonly visibleImages = computed(() => {
    const images = this.images();
    const total = images.length;

    if (!total) return [];

    return Array.from(
      { length: Math.min(this.visibleItems(), total) },
      (_, index) => images[(this.currentIndex() + index) % total],
    );
  });

  constructor() {
    effect((onCleanup) => {
      if (!this.autoplay() || this.images().length <= 1) return;

      const timer = setInterval(() => {
        this.next();
      }, this.interval());

      onCleanup(() => clearInterval(timer));
    });
  }

  next(): void {
    if (!this.total()) return;

    this.currentIndex.update((index) => (index + 1) % this.total());
  }

  previous(): void {
    if (!this.total()) return;

    this.currentIndex.update((index) => (index - 1 + this.total()) % this.total());
  }

  goTo(index: number): void {
    this.currentIndex.set(index);
  }
}
