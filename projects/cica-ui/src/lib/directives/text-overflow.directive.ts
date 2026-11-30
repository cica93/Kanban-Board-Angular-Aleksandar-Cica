import {
  Directive,
  ElementRef,
  EmbeddedViewRef,
  inject,
  input,
  output,
  Renderer2,
} from '@angular/core';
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
  private tooltipView?: EmbeddedViewRef<any> | null;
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
      const { tooltipElement, tooltipView } = showTooltip(
        this.el.nativeElement,
        (this.el.nativeElement as HTMLElement).textContent ?? 'SS',
        this.position(),
        this.renderer,
      );
      this.tooltipElement = tooltipElement;
      this.tooltipView = tooltipView;
      requestAnimationFrame(() => {
        this.renderer.addClass(this.tooltipElement, 'app-tooltip-visible');
      });
    }
  }

  onmouseleave(): void {
    if (!this.tooltipElement) {
      return;
    }

    const tooltip = this.tooltipElement;
    const tooltipView = this.tooltipView;
    this.tooltipView = undefined;

    this.renderer.removeClass(tooltip, 'app-tooltip-visible');

    setTimeout(() => {
      this.renderer.removeChild(document.body, tooltip);
      tooltipView?.destroy();
    }, 100);

    this.tooltipElement = null;
  }
}

function convertPxToNumber(value: string): number {
  return Number(value.substring(0, value.length - 2));
}
