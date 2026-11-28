import { Directive, ElementRef, inject, input, output, Renderer2 } from '@angular/core';
import { showTooltip } from './tooltip.directive';

@Directive({
  selector: '[cicaTextOverflow]',
  host: {
    '(mouseover)': 'onmouseenter()',
    '(mouseleave)': 'onmouseleave()',
  },
})
export class TextOverflowDirective {
  readonly position = input<'top' | 'right' | 'left' | 'bottom'>('top');
  readonly tooltipActivated = output<boolean>();
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private tooltipElement: HTMLElement | null = null;

  onmouseenter(): void {
    let overflow = false;
    const { textAlign } = getComputedStyle(this.el.nativeElement);
    const parent: Element = this.el.nativeElement.parentElement as Element;
    if (textAlign === 'start') {
      overflow =
        this.el.nativeElement.getBoundingClientRect().right >
        parent.getBoundingClientRect().right -
          convertPxToNumber(getComputedStyle(parent).paddingRight);
    } else {
      overflow =
        this.el.nativeElement.getBoundingClientRect().left >
        parent.getBoundingClientRect().left -
          convertPxToNumber(getComputedStyle(parent).paddingLeft);
    }
    if (overflow) {
      this.tooltipElement = showTooltip(
        this.el.nativeElement,
        (this.el.nativeElement as HTMLElement).textContent,
        this.position(),
        this.renderer,
      ).tooltipElement;
    }
  }

  onmouseleave(): void {
      if (!this.tooltipElement) {
        return;
      }

      const tooltip = this.tooltipElement;

      this.renderer.removeClass(tooltip, 'app-tooltip-visible');

      setTimeout(() => {
        this.renderer.removeChild(document.body, tooltip);
      }, 100);

    this.tooltipElement = null;
    this.tooltipActivated.emit(false);
  }
}

function convertPxToNumber(value: string): number {
  return Number(value.substring(0, value.length - 2));
}
