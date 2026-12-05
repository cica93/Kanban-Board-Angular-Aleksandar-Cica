import { Component, contentChild, output, computed, effect } from '@angular/core';
import { DynamicFormComponent } from '../dynamic-form/dynamic-form.component';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { debounceTime, filter } from 'rxjs';
import { FieldConfiguration } from '../types/form-config';

@Component({
  selector: 'cica-search-filter',
  templateUrl: './search-filter.component.html',
  styleUrls: ['./search-filter.component.scss'],
})
export class SearchFilterComponent<FORM extends object, INIT extends FORM> {
  dynamicForm = contentChild.required<DynamicFormComponent<FORM, INIT>>(DynamicFormComponent);
  search = output<any>();
  showButton = computed(() => this.dynamicForm().fieldNames().length > 1);
  formValue = computed(() => this.dynamicForm().formModel());

  onSearch(): void {
    this.search.emit(this.formValue());
  }

  constructor() {
    effect(() => {
      outputToObservable(this.dynamicForm().onFormValueChange)
        .pipe(
          filter(() => !this.showButton()),
          debounceTime(this.calculateDebounceTime()),
        )
        .subscribe(() => {
          this.search.emit(this.formValue());
        });
    });
  }

  private calculateDebounceTime(): number {
    const config = Object.values(this.dynamicForm().formConfig())[0] as
      FieldConfiguration | undefined;
    if (!config) {
      return 0;
    }
    return config.type === 'input' ? 300 : 0;
  }
}
