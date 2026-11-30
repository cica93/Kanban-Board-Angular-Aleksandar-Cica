import {
  AfterViewInit,
  Component,
  Injector,
  OnInit,
  TemplateRef,
  booleanAttribute,
  effect,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  Observable,
  of,
  Subject,
  merge,
  tap,
  switchMap,
  takeUntil,
  timer,
  distinctUntilChanged,
  map,
  debounceTime,
  startWith,
  filter,
  catchError,
  scan,
} from 'rxjs';
import {
  DropdownPosition,
  NgClearButtonTemplateDirective,
  NgMultiLabelTemplateDirective,
  NgOptionTemplateDirective,
  NgSelectComponent,
} from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgTemplateOutlet, SlicePipe } from '@angular/common';
import { TextOverflowDirective } from '../directives/text-overflow.directive';
import { TooltipDirective } from '../directives/tooltip.directive';
import { FormValueControl } from '@angular/forms/signals';
import { ClearButtonComponent } from '../clear-button/clear-button.component';
import { FOCUS_INJECTOR, Focusable } from '../types/focusable';

export interface FetchEvent {
  event: EventType;
  offset?: number;
  keyword?: string;
}

export interface SelectFilterParams {
  limit: number;
  offset: number;
  keyword: string;
}

export type EventType = 'scroll' | 'keyup' | 'skip';

export interface EventResponse<T> {
  data: T[];
  event: EventType;
}

@Component({
  selector: 'cica-select',
  imports: [
    NgSelectComponent,
    AsyncPipe,
    NgTemplateOutlet,
    TextOverflowDirective,
    ReactiveFormsModule,
    FormsModule,
    TooltipDirective,
    NgClearButtonTemplateDirective,
    ClearButtonComponent,
    SlicePipe,
    NgOptionTemplateDirective,
    NgMultiLabelTemplateDirective,
  ],
  templateUrl: './select.component.html',
  host: {
    '[class.ng-select-taggable]': '!!addTag()',
  },
  providers: [{ provide: FOCUS_INJECTOR, useExisting: forwardRef(() => SelectComponent) }],
})
export class SelectComponent<T>
  implements AfterViewInit, OnInit, FormValueControl<T | T[] | null>, Focusable
{
  constructor() {
    effect(() => {
      this.select().writeValue(this.value());
      this.select().setDisabledState(this.disabled());
    });
  }

  value = model<T | T[] | null>(null);
  disabled = model<boolean>(false);
  blurEvent = output<Event>();
  focusEvent = output<Event>();
  changeEvent = output<unknown>();
  openEvent = output<void>();
  closeEvent = output<void>();
  clearEvent = output<void>();
  addEvent = output<unknown>();
  removeEvent = output<unknown>();
  readonly items = input<any[]>([]);
  readonly searchable = input(true);
  readonly bindLabel = input('title');
  readonly bindValue = input('id');
  readonly markFirst = input(true, { transform: booleanAttribute });
  readonly placeholder = input<string>();
  readonly notFoundText = input('No Data');
  readonly addTagText = input('Add new');
  readonly clearAllText = input('Clear All');
  readonly dropdownPosition = input<DropdownPosition>('auto');
  readonly appendTo = input('');
  readonly maxVisibleItems = input(2);
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  readonly hideSelected = input(false, { transform: booleanAttribute });
  readonly searchOnServerSide = input(false, { transform: booleanAttribute });
  readonly emptyInput$ = new Subject<string>();
  readonly selectOnTab = input(false, { transform: booleanAttribute });
  readonly openOnEnter = input(true, { transform: booleanAttribute });
  readonly maxSelectedItems = input(1000, { transform: numberAttribute });
  readonly groupBy = input<string | ((value: unknown) => unknown)>();
  readonly bufferAmount = input(4, { transform: numberAttribute });
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  readonly selectableGroup = input(false, { transform: booleanAttribute });
  readonly selectableGroupAsModel = input(true, {
    transform: booleanAttribute,
  });
  readonly searchFn = input(null);
  trackByFn = (item: { [key: string]: unknown } | string | number) => {
    const bindValue = this.bindValue();
    return item instanceof String || typeof item === 'string' || typeof item === 'number'
      ? item
      : bindValue
        ? (item as { [key: string]: unknown })[bindValue]
        : item;
  };
  readonly clearOnBackspace = input(true, { transform: booleanAttribute });
  readonly inputAttrs = input<{
    [key: string]: string;
  }>({});
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly minTermLength = input(0, { transform: numberAttribute });
  readonly editableSearchTerm = input(false, { transform: booleanAttribute });

  readonly multiple = input(false, { transform: booleanAttribute });
  readonly addTag = input<(term: string) => Observable<T | null>>(() => of(null));
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly isOpen = input<boolean | undefined, unknown>(false, {
    transform: booleanAttribute,
  });
  readonly debounceTime = input(300);
  readonly equalFunction = input<(a: T, b: T) => boolean>(() => false);
  readonly required = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });
  readonly optionTemplate = input<TemplateRef<unknown>>();
  readonly dataFunction =
    input<(inject: Injector, selectFilterParams: SelectFilterParams) => Observable<T[]>>();

  readonly limit = input(20);
  tooltip = viewChild(TooltipDirective);
  data$!: Observable<T[]>;
  injector = inject(Injector);
  compareWith = input<(a: Record<string, unknown>, b: Record<string, unknown>) => boolean>(
    (a: Record<string, unknown>, b: Record<string, unknown>) => {
      if (typeof a !== 'object') {
        return a === b;
      }
      if (this.bindValue()) {
        return a[this.bindValue()] === b;
      }
      const id = 'id';
      const r = !!(a[id] && b[id] && a[id] === b[id]);
      return r;
    },
  );
  optionTooltipActivated = false;
  select = viewChild.required<NgSelectComponent>(NgSelectComponent);
  popover = null;

  scroll$ = new Subject<{ scroll: boolean }>();
  hasMore = true;
  initialized = false;
  input$ = new Subject<string>();
  loading = signal(false);
  valueChanged$ = new Subject<unknown>();
  disabledChanged$ = new Subject<boolean>();
  mouseenterInPopover = new Subject<{
    type: 'enter' | 'leave' | 'open';
    event: MouseEvent;
  }>();
  mouseleavePopover = new Subject<void>();
  private offset = 0;
  private keyword = '';

  ngOnInit(): void {
    if (this.dataFunction()) {
      this.data$ = merge(
        this.input$.pipe(
          debounceTime(this.debounceTime()),
          distinctUntilChanged(),
          startWith(''),
          map((e) => e ?? ''),
          filter((keyword) => {
            return keyword.length >= this.minTermLength();
          }),
          tap((keyword) => {
            if (this.select().isOpen()) {
              (
                this.select().dropdownPanel()?.scrollElementRef.nativeElement as HTMLElement
              )?.scrollTo({ top: 0 });
            }
            this.offset = 0;
            this.keyword = keyword;
          }),
        ),
        this.scroll$.pipe(
          filter(() => this.hasMore),
          tap(() => {
            this.offset += this.limit();
          }),
        ),
      )
        .pipe(switchMap(() => this.getData()))
        .pipe(
          scan((acc, event) => {
            if (this.offset === 0) {
              return event;
            }
            return [...acc, ...event];
          }, [] as T[]),
        );
    }
  }

  ngAfterViewInit(): void {
    merge(
      this.mouseenterInPopover.asObservable().pipe(
        tap((e) => {
          if (e.type === 'open') {
            this.tooltip()?.show();
          }
        }),
        map((e) => e.type),
      ),
      this.mouseleavePopover.asObservable().pipe(
        switchMap(() =>
          timer(500).pipe(
            takeUntil(this.mouseenterInPopover.asObservable()), // Cancel if mouse enters again
            map(() => 'leave'), // Hide if not interrupted
          ),
        ),
      ),
    )
      .pipe(
        distinctUntilChanged(),
        tap((a) => {
          if (a === 'leave') {
            this.tooltip()?.hide();
          }
        }),
      )
      .subscribe(() => {});
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledChanged$.next(isDisabled);
  }

  blur(event: Event): void {
    this.blurEvent.emit(event);
  }

  private modelFunction(a: Record<string, unknown>): unknown {
    if (this.bindValue() && typeof a === 'object') {
      return a[this.bindValue()];
    }
    return a;
  }

  change(event: unknown): void {
    let modelValue = null;
    if (this.multiple()) {
      modelValue = !event
        ? null
        : (event as Record<string, unknown>[]).map((a) => this.modelFunction(a));
    } else {
      modelValue = !event ? null : this.modelFunction(event as Record<string, unknown>);
    }
    this.value.set(modelValue as T | T[] | null);
    this.changeEvent.emit(event);
  }

  clear(event: Event): void {
    event.stopPropagation();
    this.valueChanged$.next(null);
    this.clearEvent.emit();
  }

  optionHover(event: MouseEvent): void {
    if (this.optionTooltipActivated) {
      event.stopPropagation();
    }
  }

  onClose(): void {
    if (this.popover) {
      //this.popover()?.hide();
    }
    this.closeEvent.emit();
  }

  private getData(): Observable<T[]> {
    this.loading.set(true);
    return (
      this.dataFunction() as (
        injector: Injector,
        selectFilterParams: SelectFilterParams,
      ) => Observable<any[]>
    )(this.injector, {
      keyword: this.keyword ?? '',
      limit: this.limit(),
      offset: this.offset,
    }).pipe(
      catchError(() => []),
      tap((data: T[]) => {
        this.loading.set(false);
        this.hasMore = data.length === this.limit();
      }),
    );
  }

  onScroll(): void {
    if (this.searchOnServerSide()) {
      this.scroll$.next({ scroll: true });
    }
  }

  focus(): void {
    this.select().focus();
  }
}
