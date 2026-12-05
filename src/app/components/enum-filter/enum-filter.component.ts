import { Component, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IFilterAngularComp } from 'ag-grid-angular';
import { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';
import { SelectComponent } from 'cica-ui';

interface EnumOption {
  label: string;
  value: string;
}

interface EnumFilterModel {
  filter: string;
}

@Component({
  selector: 'app-enum-filter',
  standalone: true,
  imports: [FormsModule, SelectComponent],
  template: `
    <div class="enum-filter">
      <cica-select
        [searchable]="true"
        [maxVisibleItems]="5"
        [placeholder]="placeholder"
        [multiple]="multiple"
        [closeOnSelect]="!multiple"
        [clearable]="false"
        [(value)]="selectedValue"
        [items]="options"
        [bindLabel]="bindLabel"
        [bindValue]="bindValue"
        [appendTo]="'.enum-filter'"
      >
      </cica-select>

      <div class="ag-filter-apply-panel">
        <button
          (click)="reset()"
          class="ag-button ag-standard-button ag-filter-apply-panel-button"
          data-ref="resetFilterButton"
          type="button"
          tabindex="0"
        >
          Reset</button
        ><button
          (click)="apply()"
          class="ag-button ag-standard-button ag-filter-apply-panel-button ag-filter-apply-panel-apply-button"
          data-ref="applyFilterButton"
          type="submit"
          tabindex="0"
        >
          Apply
        </button>
      </div>
    </div>
  `,
  styles: `
    .enum-filter {
      padding: 8px;
      min-width: 180px;
    }

    select {
      width: 100%;
      padding: 6px;
      margin-bottom: 10px;
    }

    .filter-actions {
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }

    button {
      padding: 5px 12px;
      cursor: pointer;
    }
  `,
})
export class EnumFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams;
  placeholder = '';
  multiple = false;
  bindValue = '';
  bindLabel = '';
  options: EnumOption[] = [];

  selectedValue = model<string>('');
  appliedValue = signal<string>('');

  agInit(
    params: IFilterParams & {
      options: EnumOption[];
      placeholder?: string;
      multiple?: boolean;
      bindLabel?: string;
      bindValue?: string;
    },
  ): void {
    this.params = params;
    this.options = params.options;
    this.placeholder = params.placeholder ?? '';
    this.multiple = params.multiple ?? false;
    this.bindLabel = params.bindLabel ?? '';
    this.bindValue = params.bindValue ?? '';
  }

  apply(): void {
    this.appliedValue.set(this.selectedValue());
    this.params.filterChangedCallback();
  }

  reset(): void {
    this.selectedValue.set('');
    this.appliedValue.set('');
    this.params.filterChangedCallback();
  }

  isFilterActive(): boolean {
    return !!this.appliedValue();
  }

  doesFilterPass(params: IDoesFilterPassParams): boolean {
    const field = this.params.colDef.field!;

    return params.data?.[field] === this.appliedValue();
  }

  getModel(): any {
    return this.isFilterActive()
      ? {
          filterType: 'text',
          type: 'equals',
          filter: this.appliedValue(),
        }
      : null;
  }

  setModel(model: EnumFilterModel | null): void {
    this.selectedValue.set(model?.filter ?? '');
    this.appliedValue.set(model?.filter ?? '');
  }
}
