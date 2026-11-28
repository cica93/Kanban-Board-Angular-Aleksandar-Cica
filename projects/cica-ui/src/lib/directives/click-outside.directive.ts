import { Directive, ElementRef, OnDestroy, OnInit, Renderer2, inject, output } from '@angular/core';

@Directive({
  selector: '[cicaClickOutside]',
  standalone: true,
})
export class ClickOutsideDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  private removeDocumentClickListener?: () => void;

  cicaClickOutside = output<MouseEvent>();

  ngOnInit(): void {
    this.removeDocumentClickListener = this.renderer.listen(
      'document',
      'click',
      (event: MouseEvent) => this.onDocumentClick(event),
    );
  }

  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node;

    if (!this.elementRef.nativeElement.contains(target)) {
      this.cicaClickOutside.emit(event);
    }
  }

  ngOnDestroy(): void {
    this.removeDocumentClickListener?.();
  }
}
