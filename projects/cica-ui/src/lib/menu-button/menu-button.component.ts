import {
  Component,
  effect,
  contentChild,
  ElementRef,
  inject,
  input,
  model,
  runInInjectionContext,
  Injector,
  afterNextRender,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ClickOutsideDirective } from '../directives/click-outside.directive';
import { NgTemplateOutlet } from '@angular/common';
import { calculateFits } from '../directives/tooltip.directive';
import { ListComponent } from '../list/list.component';
import { ListItemComponent } from '../list/list-item/list-item.component';

export interface ListItem {
  label: string;
  callbackFunction: () => void;
  icon?: string;
}

@Component({
  imports: [NgTemplateOutlet, ClickOutsideDirective, ListComponent, ListItemComponent],
  selector: 'cica-menu-button',
  styleUrl: './menu-button.component.scss',
  templateUrl: './menu-button.component.html',
})
export class MenuButtonComponent {
  trigerTempalate = contentChild<TemplateRef<any>>('trigerTempalate');
  isOpen = model(false);
  position = input<'left' | 'right'>('right');
  listItems = input<ListItem[] | undefined>(undefined);

  dropdownElement = viewChild<ElementRef<HTMLElement>>('dropdownElement');
  menuElement = viewChild<ElementRef<HTMLElement>>('menuElement');

  menuPosition = signal<{ horizontal: 'left' | 'right'; vertical: 'bottom' | 'top' }>({
    horizontal: 'left',
    vertical: 'bottom',
  });

  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        runInInjectionContext(this.injector, () => {
          afterNextRender(() => {
            this.calculateMenuPosition();
          });
        });
      }
    });
  }

  private calculateMenuPosition(): void {
    const dropdown = this.dropdownElement()?.nativeElement;
    const menu = this.menuElement()?.nativeElement;

    if (!this.isOpen() || !dropdown || !menu) {
      return;
    }

    const dropdownRect = dropdown.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();

    if (menuRect.height === 0 || menuRect.width === 0) {
      requestAnimationFrame(() => this.calculateMenuPosition());
      return;
    }

    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    const { bottom, left, right } = calculateFits(
      dropdownRect,
      menuRect,
      viewportHeight,
      viewportWidth,
    );

    this.menuPosition.set({
      horizontal: this.position() === 'left' ? (left ? 'left' : 'right') : right ? 'right' : 'left',
      vertical: bottom ? 'bottom' : 'top',
    });
  }
}
