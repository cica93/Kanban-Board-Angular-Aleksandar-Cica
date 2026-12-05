import { Component, inject, injectAsync, Injector, viewChild } from '@angular/core';
import { CrudButtonsComponent } from '@components/shared/crud-buttons/crud-buttons.component';
import {
  AbstractTaskService,
  Task,
  TASK_PRIORITIES,
  TASK_STATUSES_OPTIONS,
  TaskForm,
} from '@service/abstract.task.service';
import { ColDef } from 'ag-grid-community';
import {
  AgGridWrapperComponent,
  GRID_DATA_PROVIDER,
  GridDataProviderFunction,
} from '@components/ag-grid-wrapper/ag-grid-wrapper.component';
import { TaskService } from '@service/task.service';
import { FormConfiguration, ModalOptions } from 'cica-ui';
import { TaskformConfig } from './task-modal-configuration';
import { newTask } from '../board.component';
import { EnumFilterComponent } from '@components/enum-filter/enum-filter.component';
import { ColTypeDef } from 'ag-grid-community';

@Component({
  imports: [AgGridWrapperComponent],
  selector: 'app-task-table',
  templateUrl: './task-table.component.html',
  providers: [
    {
      provide: AbstractTaskService,
      useClass: TaskService,
    },
    {
      provide: GRID_DATA_PROVIDER,
      useFactory: (taskService: TaskService): GridDataProviderFunction => {
        return (
          filter: string,
          limit: number,
          offset: number,
          sortColumn: string,
          direction: string,
        ) => taskService.getTableResponse(filter, limit, offset, sortColumn, direction);
      },
      deps: [TaskService],
    },
  ],
})
export class TaskTableComponent {
  gridWrapper = viewChild.required(AgGridWrapperComponent);
  private readonly modalService = injectAsync(() => import('cica-ui').then((m) => m.ModalService));
  formConfig: FormConfiguration<TaskForm> = TaskformConfig;
  private readonly injector = inject(Injector);
  columnDefs: ColDef<Task>[] = [
    {
      field: 'title',
      headerName: 'Title',
      flex: 1,
      sort: 'desc',
      colId: 'title',
      tooltipValueGetter: overflowTooltip,
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1,
      colId: 'description',
      tooltipValueGetter: overflowTooltip,
    },

    {
      field: 'taskStatus',
      headerName: 'Status',
      colId: 'taskStatus',
      flex: 0.5,
      tooltipValueGetter: overflowTooltip,
      valueFormatter: (params) => params.value?.replace('_', ' '),
      filter: EnumFilterComponent,
      filterParams: {
        options: TASK_STATUSES_OPTIONS,
        bindValue: 'value',
        bindLabel: 'label',
        placeholder: 'Select status',
        multiple: true,
      },
    },
    {
      field: 'taskPriority',
      headerName: 'Priority',
      colId: 'taskPriority',
      flex: 0.5,
      tooltipValueGetter: overflowTooltip,
      filter: EnumFilterComponent,
      filterParams: {
        options: TASK_PRIORITIES,
        placeholder: 'Select priortiy',
        multiple: true,
      },
    },
    {
      field: 'version',
      type: 'numberColumn',
      colId: 'version',
      headerName: 'Version',
      flex: 0.5,
      tooltipValueGetter: overflowTooltip,
      headerClass: 'ag-header-right',
      cellStyle: { textAlign: 'right' },
    },
    {
      field: 'createdAt',
      colId: 'createdAt',
      type: 'dateColumn',
      headerName: 'Created at',
      flex: 0.7,
      tooltipValueGetter: overflowTooltip,
    },
    {
      field: 'updatedAt',
      colId: 'updatedAt',
      type: 'dateColumn',
      headerName: 'Updated at',
      flex: 0.7,
      tooltipValueGetter: overflowTooltip,
    },
    {
      headerName: 'Actions',
      suppressMovable: true,
      colId: 'actions',
      cellStyle: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      },
      headerComponent: CrudButtonsComponent,
      headerComponentParams: {
        showCreateButton: true,
        showClearButton: true,
        deleteTitle: 'Clear filters',
        entityName: 'Task',
        createClickedFunction: async () => {
          const service = await this.modalService();
          const { submitFormRef } = service.openEditModal({
            injector: this.injector,
            initValue: newTask,
            formConfig: this.formConfig,
            modalOptions: {
              headerText: 'Save Task',
              confirmLabel: 'Save',
            },
          });
          submitFormRef.instance.onSubmitForm.subscribe((value) => {
            console.log(value);
          });
        },
        clearClickedFunction: () => {
          this.gridWrapper().clearAllFilters();
        },
      },
      headerClass: 'align-center',
      sortable: false,
      resizable: false,
      maxWidth: 110,

      cellRenderer: CrudButtonsComponent,
      cellRendererParams: {
        entityName: 'User',
        showDeleteButton: true,
        showEditButton: true,
        editClickedFunction: async (task: Task) => {
          const service = await this.modalService();
          const { submitFormRef } = service.openEditModal({
            injector: this.injector,
            initValue: task,
            formConfig: this.formConfig,
            modalOptions: {
              headerText: 'Edit Task',
              confirmLabel: 'Edit',
            } as ModalOptions,
          });
          submitFormRef.instance.onSubmitForm.subscribe((value) => {
            console.log(value);
          });
        },
        deleteClickedFunction: async () => {
          const service = await this.modalService();
          const component = service.openDeleteModal({
            modalOptions: {},
          });
          component.instance.action.subscribe((modalAction) => {
            if (modalAction === 'OK') {
              //delete
            }
          });
        },
      },
    },
  ];
}

const overflowTooltip = (params: any) => {
  const cell = document.querySelector<HTMLElement>(
    `.ag-row[row-index="${params.rowIndex}"] .ag-cell[col-id="${params.column.getColId()}"]`,
  );

  if (cell!.scrollWidth > cell!.clientWidth) {
    return params.valueFormatted || params.value
      ? String(params.valueFormatted ?? params.value)
      : null;
  }
  return null;
};

export const formatDate = (value: unknown): string => {
  if (!value) return '-';

  return Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value as string));
};

export const dateColumnType: ColTypeDef = {
  valueFormatter: (params) => formatDate(params.value),
  headerClass: 'ag-header-right',
  cellStyle: { textAlign: 'right' },
  filter: 'agDateColumnFilter',
};

export const formatCurrency = (
  value: number | null | undefined,
  currency = 'EUR',
  locale = 'sr-RS',
): string => {
  if (value == null || !Number.isFinite(value)) return '-';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const numberType = {
  filter: 'agNumberColumnFilter',
  headerClass: 'ag-header-right',
  cellStyle: { textAlign: 'right' },
  filterParams: {
    filterOptions: ['greaterThan', 'greaterThanOrEqual', 'lessThan', 'lessThanOrEqual', 'inRange'],
    defaultOption: 'inRange',
    buttons: ['reset', 'apply'],
    maxNumConditions: 1,
    closeOnApply: true,
  },
};

export const currencyColumnType: ColTypeDef = {
  valueFormatter: (params) => formatCurrency(params.value),
  ...numberType,
};

export const numberColumnType: ColTypeDef = {
  valueFormatter: (params) => params.value ?? '-',
  ...numberType,
};
