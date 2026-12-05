import { ChangeDetectorRef, Component, inject, input, OnInit, output, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColumnState, GridApi } from 'ag-grid-community';
import { FormFieldWrapperComponent, InputComponent } from 'cica-ui';

interface ColumnItem {
  colId: string;
  headerName: string;
  hide?: boolean;
  suppressMovable: boolean;
}

@Component({
  selector: 'app-column-settings-modal',
  imports: [CdkDropList, CdkDrag, FormFieldWrapperComponent, InputComponent],
  styleUrl: './column-settings-modal.component.scss',
  templateUrl: './column-settings-modal.component.html',
})
export class ColumnSettingsModalComponent implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  readonly api = input.required<GridApi>();
  readonly closed = output<void>();

  columns = signal<ColumnItem[]>([]);

  private initialState: ColumnState[] = [];

  drop(event: CdkDragDrop<any[]>): void {
    if (event.previousIndex === event.currentIndex) return;

    const updateColumns = [...this.columns()];
    moveItemInArray(updateColumns, event.previousIndex, event.currentIndex);
    this.columns.set(updateColumns);
    this.changeDetector.detectChanges();
  }

  ngOnInit(): void {
    this.initialState = this.api().getColumnState();

    this.columns.set(
      this.initialState.map((column) => ({
        colId: column.colId,
        headerName: this.api().getColumn(column.colId)?.getColDef().headerName ?? column.colId,
        hide: column.hide ?? false,
        suppressMovable: this.api().getColumn(column.colId)?.getColDef().suppressMovable ?? false,
      })),
    );
  }

  toggleColumn(colId: string, visible: boolean): void {
    this.columns.update((columns) =>
      columns.map((column) => (column.colId === colId ? { ...column, hide: !visible } : column)),
    );
  }

  apply(): void {
    this.api().applyColumnState({
      state: this.columns().map(({ colId, hide }) => ({
        colId,
        hide,
      })),
      applyOrder: true,
    });

    this.closed.emit();
  }

  reset(): void {
    this.columns.set(
      this.initialState.map((column) => ({
        colId: column.colId,
        headerName: this.api().getColumn(column.colId)?.getColDef().headerName ?? column.colId,
        hide: column.hide ?? false,
        suppressMovable: this.api().getColumn(column.colId)?.getColDef().suppressMovable ?? false,
      })),
    );
  }
}
