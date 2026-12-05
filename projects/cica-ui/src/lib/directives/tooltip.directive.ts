import {
  Directive,
  ElementRef,
  Renderer2,
  OnDestroy,
  input,
  TemplateRef,
  inject,
  ViewContainerRef,
  EmbeddedViewRef,
} from '@angular/core';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Directive({
  selector: '[cicaTooltip]',
  exportAs: 'cicaTooltip',
  host: {
    '(mouseleave)': 'onMouseLeave()',
    '(mouseenter)': 'onMouseEnter()',
  },
})
export class TooltipDirective implements OnDestroy {
  cicaTooltip = input.required<string | TemplateRef<any>>();
  customTrigger = input<boolean>(false);
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  tooltipDisabled = input<boolean>(false);
  isPopover = input(false);

  private tooltipElement: HTMLElement | null = null;
  private tooltipView?: EmbeddedViewRef<any> | null;
  private showTimeout?: ReturnType<typeof setTimeout>;
  private hideTimeout?: ReturnType<typeof setTimeout>;
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly viewContainerRef = inject(ViewContainerRef);

  onMouseEnter(): void {
    if (!this.customTrigger() && !this.tooltipDisabled()) {
      this.clearTimeouts();
      this.showTimeout = setTimeout(() => {
        this.show();
      }, 100);
    }
  }

  onMouseLeave(): void {
    if (!this.customTrigger() && !this.tooltipDisabled()) {
      this.clearTimeouts();
      this.hideTimeout = setTimeout(() => {
        this.hide();
      }, 100);
    }
  }

  show(): void {
    if (!this.cicaTooltip() || this.tooltipElement) {
      return;
    }

    const { tooltipElement, tooltipView } = showTooltip(
      this.elementRef.nativeElement,
      this.cicaTooltip(),
      this.tooltipPosition(),
      this.renderer,
      this.viewContainerRef,
      this.isPopover() ? 'popover' : '',
    );
    this.tooltipElement = tooltipElement;
    this.tooltipView = tooltipView;
    requestAnimationFrame(() => {
      this.renderer.addClass(this.tooltipElement, 'app-tooltip-visible');
    });
  }

  hide(): void {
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

  private clearTimeouts(): void {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }

    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }
  }

  ngOnDestroy(): void {
    this.clearTimeouts();
    this.hide();
  }
}

type PreferredPosition = 'top' | 'bottom' | 'left' | 'right';
type PreferredPositionConfig = Record<PreferredPosition, boolean>;

export function calculatePreferredPosition(
  host: HTMLElement,
  child: HTMLElement,
  preferredPosition: PreferredPosition,
  viewportHeight: number,
  viewportWidth: number,
  edge = 8,
  gap = 8,
): PreferredPosition {
  const fits = calculateFits(
    host.getBoundingClientRect(),
    child.getBoundingClientRect(),
    viewportHeight,
    viewportWidth,
    edge,
    gap,
  );

  return fits[preferredPosition]
    ? preferredPosition
    : fits[OpositePosition[preferredPosition]]
      ? OpositePosition[preferredPosition]
      : ((Object.keys(fits) as Array<keyof typeof fits>).find((side) => fits[side]) ??
        preferredPosition);
}

export function calculateFits(
  hostRect: DOMRect,
  childRect: DOMRect,
  viewportHeight: number,
  viewportWidth: number,
  edge = 4,
  gap = 4,
): PreferredPositionConfig {
  return {
    top: hostRect.top >= childRect.height + gap + edge,
    bottom: viewportHeight - hostRect.bottom >= childRect.height + gap + edge,
    left: hostRect.left >= childRect.width + gap + edge,
    right: viewportWidth - hostRect.right >= childRect.width + gap + edge,
  };
}

export function showTooltip(
  host: HTMLElement,
  tooltip: string | TemplateRef<any>,
  preferredPosition: TooltipPosition,
  renderer: Renderer2,
  viewContainerRef?: ViewContainerRef,
  customClass?: string,
): { tooltipElement: HTMLElement; tooltipView: EmbeddedViewRef<any> | null } {
  let tooltipView = null;
  const tooltipElement = renderer.createElement('div') as HTMLElement;
  if (typeof tooltip === 'string') {
    renderer.setProperty(tooltipElement, 'textContent', tooltip);
  } else if (viewContainerRef) {
    renderer.addClass(tooltipElement, 'app-tooltip-interactive');
    tooltipView = viewContainerRef.createEmbeddedView(tooltip as TemplateRef<any>);
    tooltipView.detectChanges();
    for (const rootNode of tooltipView.rootNodes) {
      renderer.appendChild(tooltipElement, rootNode);
    }
  }
  renderer.addClass(tooltipElement, 'app-tooltip');
  renderer.addClass(tooltipElement, `app-tooltip-${preferredPosition}`);
  if (customClass) {
    renderer.addClass(tooltipElement, customClass);
  }
  renderer.appendChild(document.body, tooltipElement);

  positionTooltip(host, tooltipElement, preferredPosition, renderer);

  return { tooltipElement, tooltipView };
}

export function positionTooltip(
  host: HTMLElement,
  tooltip: HTMLElement,
  preferredPosition: 'top' | 'bottom' | 'left' | 'right',
  renderer: Renderer2,
): void {
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const hostRect = host.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const gap = 8;
  const edge = 8;
  const position = calculatePreferredPosition(
    host,
    tooltip,
    preferredPosition,
    viewportHeight,
    viewportWidth,
  );
  renderer.removeClass(tooltip, `app-tooltip-${preferredPosition}`);
  renderer.addClass(tooltip, `app-tooltip-${position}`);

  let top: number;
  let left: number;

  switch (position) {
    case 'bottom':
      top = hostRect.bottom + gap;
      left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
      break;
    case 'left':
      top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
      left = hostRect.left - tooltipRect.width - gap;
      break;
    case 'right':
      top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
      left = hostRect.right + gap;
      break;
    default:
      top = hostRect.top - tooltipRect.height - gap;
      left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
  }

  top = Math.max(edge, Math.min(top, viewportHeight - tooltipRect.height - edge));
  left = Math.max(edge, Math.min(left, viewportWidth - tooltipRect.width - edge));

  renderer.setStyle(tooltip, 'top', `${top}px`);
  renderer.setStyle(tooltip, 'left', `${left}px`);
}

export const OpositePosition = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
} as const;
