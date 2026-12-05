import {
  Component,
  HostListener,
  inject,
  InjectionToken,
  input,
  signal,
  output,
  injectAsync,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  currencyColumnType,
  dateColumnType,
  numberColumnType,
} from '@components/board/task-table/task-table.component';
import { ColumnSettingsModalComponent } from '@components/column-settings-modal/column-settings-modal.component';
import { PageResponse } from '@service/abstract.task.service';
import { AgGridAngular } from 'ag-grid-angular';
import {
  CellContextMenuEvent,
  ColDef,
  GridApi,
  GridOptions,
  GridReadyEvent,
  IDatasource,
  IGetRowsParams,
  PaginationChangedEvent,
  RowClickedEvent,
} from 'ag-grid-community';
import { Observable } from 'rxjs';
import { outputToObservable } from '@angular/core/rxjs-interop';

export type GridDataProviderFunction = (
  filter: string,
  limit: number,
  offset: number,
  sortColumn: string,
  direction: string,
) => Observable<PageResponse<any> | any[]>;
export const GRID_DATA_PROVIDER = new InjectionToken<GridDataProviderFunction>(
  'grid.data.provider',
);

@Component({
  imports: [AgGridAngular, ColumnSettingsModalComponent],
  selector: 'app-ag-grid-wrapper',
  styleUrl: './ag-grid-wrapper.component.scss',
  templateUrl: './ag-grid-wrapper.component.html',
  host: {
    style: '',
  },
})
export class AgGridWrapperComponent<T> {
  private readonly modalService = injectAsync(() => import('cica-ui').then((m) => m.ModalService));
  actionTemplate = viewChild.required<TemplateRef<any>>('actionTemplate');
  columnDefs = input.required<ColDef<T>[]>();
  onCellContextMenu = output<CellContextMenuEvent<T>>();
  onRowClicked = output<RowClickedEvent<T>>();
  pagination = signal(true);
  protected readonly contextMenu = signal<{
    x: number;
    y: number;
    event: CellContextMenuEvent<T>;
  } | null>(null);
  private readonly dataProvider = inject(GRID_DATA_PROVIDER);
  protected readonly gridOptions = {
    columnTypes: {
      dateColumn: dateColumnType,
      currencyColumn: currencyColumnType,
      numberColumn: numberColumnType,
    },
    sortingOrder: ['asc', 'desc'],
    rowModelType: 'infinite',
    unSortIcon: true,
    cacheBlockSize: 50,
    maxBlocksInCache: 1,
    animateRows: true,
    enableBrowserTooltips: false,
    domLayout: 'normal',
    tooltipShowDelay: 0,
    headerHeight: 49,
    rowHeight: 42,
    suppressContextMenu: true,
    tooltipHideDelay: 3000,
    suppressDragLeaveHidesColumns: true,
    suppressMakeColumnVisibleAfterUnGroup: true,
  } satisfies GridOptions;
  protected readonly defaultColDef: ColDef<T> = {
    resizable: true,
    sortable: true,
    filter: true,
    minWidth: 0,
    filterParams: {
      buttons: ['reset', 'apply'],
    },
  };
  protected paginationPageSize = signal(50);
  protected datasource!: IDatasource;
  protected gridApi!: GridApi<T>;
  tableHeight = signal('100%');

  constructor() {
    this.datasource = {
      getRows: (params: IGetRowsParams) => {
        const { filterModel, sortModel, startRow, endRow } = params;
        this.dataProvider(
          JSON.stringify(filterModel),
          endRow - startRow,
          startRow,
          sortModel[0]?.colId ?? 'id',
          sortModel[0]?.sort ?? 'desc',
        ).subscribe({
          next: (data: PageResponse<T> | T[]) => {
            if (Array.isArray(data)) {
              this.pagination.set(false);
              params.successCallback(data, data.length);
              this.tableHeight.set(
                `${data.length * this.gridOptions.rowHeight + this.gridOptions.headerHeight}px`,
              );
            } else {
              this.pagination.set(true);
              params.successCallback(data.content, data.totalCount);
              this.tableHeight.set('100%');
            }
          },
          error: () => {
            params.failCallback();
          },
        });
      },
    };
  }

  onGridReady(event: GridReadyEvent): void {
    this.gridApi = event.api;
  }

  changePageSize(pagination: PaginationChangedEvent<T, any>): void {
    const { api } = pagination;
    const pageSize = api.paginationGetPageSize();

    if (pageSize !== this.paginationPageSize()) {
      this.paginationPageSize.set(pageSize);
      api.setGridOption('cacheBlockSize', pageSize);
      api.setGridOption('paginationPageSize', pageSize);
      api.paginationGoToFirstPage();
      api.refreshInfiniteCache();
    }
  }

  clearAllFilters(): void {
    this.gridApi.setFilterModel(null);
    this.gridApi.onFilterChanged();
  }

  handleCellContextMenu(event: CellContextMenuEvent<T>): void {
    const me = event.event as MouseEvent;
    me.preventDefault();

    const edge = 8;
    const menuWidth = Math.min(190, window.innerWidth - edge * 2);
    const menuHeight = Math.min(216, window.innerHeight - edge * 2);
    this.contextMenu.set({
      x: Math.max(edge, Math.min(me.clientX ?? 0, window.innerWidth - menuWidth - edge)),
      y: Math.max(edge, Math.min(me.clientY ?? 0, window.innerHeight - menuHeight - edge)),
      event,
    });
    this.onCellContextMenu.emit(event);
  }

  copyCell(event: CellContextMenuEvent<T>, includeHeader = false): void {
    const columnDef = event.column.getColDef();
    const header = columnDef.headerName ?? columnDef.field ?? '';
    const value = String(event.value ?? '');
    const text = includeHeader && header ? `${header}\t${value}` : value;

    void navigator.clipboard?.writeText(text);
    this.closeContextMenu();
  }

  editRow(event: CellContextMenuEvent<T>): void {
    console.log('Edit row:', event.node.data);
    this.closeContextMenu();
  }

  deleteRow(event: CellContextMenuEvent<T>): void {
    console.log('Delete row:', event.node.data);
    this.closeContextMenu();
  }

  exportCsv(event: CellContextMenuEvent<T>): void {
    event.api.exportDataAsCsv();
    this.closeContextMenu();
  }

  closeContextMenu(): void {
    this.contextMenu.set(null);
  }

  @HostListener('document:keydown.escape')
  closeContextMenuOnEscape(): void {
    this.closeContextMenu();
  }

  preventBrowserContextMenu(event: PointerEvent): void {
    console.log(event);
    event.preventDefault();
  }

  modal = viewChild.required<TemplateRef<any>>('modal');

  async opneColumns(): Promise<void> {
    const modalService = await this.modalService();
    const { componentRef, contentRef } = modalService.openModal<ColumnSettingsModalComponent>(
      ColumnSettingsModalComponent,
      {
        modalOptions: {
          cancelLabel: 'Close',
          actionTemplate: this.actionTemplate(),
          confirmLabel: 'Apply',
          width: '600px',
          backdrop: true,
          headerText: 'Setup columns',
          showWarningIcon: false,
          content: this.modal(),
        },
        inputs: { api: this.gridApi },
      },
    );
    outputToObservable(componentRef.instance.action).subscribe((e) => {
      if (e === 'OK') {
        contentRef.instance.apply();
        modalService.close(componentRef);
      }
    });
  }

  closeModal(): void {}
}
