import { Directive, ElementRef, effect, inject, input, OnDestroy, Renderer2 } from '@angular/core';

@Directive({
  selector: '[cicaHighlight]',
})
export class HighlightDirective implements OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  cicaHighlight = input<string>('');
  highlightColor = input<string>('#ffeb3b');

  private originalContent = '';

  constructor() {
    effect(() => {
      this.highlightText(this.cicaHighlight());
    });
  }

  private highlightText(searchText: string): void {
    const element = this.elementRef.nativeElement;

    // Preserve the original content.
    if (!this.originalContent) {
      this.originalContent = element.textContent ?? '';
    }

    // Restore original content.
    element.textContent = this.originalContent;

    if (!searchText?.trim()) {
      return;
    }

    const regex = new RegExp(`(${this.escapeRegExp(searchText)})`, 'gi');

    const parts = this.originalContent.split(regex);

    element.replaceChildren(
      ...parts.map((part) => {
        if (part.toLowerCase() === searchText.toLowerCase()) {
          const mark = this.renderer.createElement('mark');

          this.renderer.setProperty(mark, 'textContent', part);
          this.renderer.setStyle(mark, 'backgroundColor', this.highlightColor());

          return mark;
        }

        return this.renderer.createText(part);
      }),
    );
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  ngOnDestroy(): void {
    this.elementRef.nativeElement.textContent = this.originalContent;
  }
}
