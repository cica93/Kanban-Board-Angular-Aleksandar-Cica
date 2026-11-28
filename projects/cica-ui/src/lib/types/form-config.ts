import { Observable } from "rxjs";
import { SelectFilterParams } from "../select/select.component";
import { Injector } from '@angular/core';
import { PathKind, SchemaPath, SchemaPathRules, SchemaPathTree } from '@angular/forms/signals';
import { ValidatorConfig } from "./validator-config";

export type InputType = 'text' | 'number' | 'password' | 'checkbox' | 'textarea';
export type SelectionType = 'range' | 'single';
export type DateType = 'date' | 'string';

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

type Control<FORM> =
  | boolean
  | ((
      valueOf: <PValue>(
        this: void,
        p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
      ) => PValue,
      path: SchemaPathTree<FORM, PathKind.Root>,
    ) => boolean);

export interface BaseConfiguration<FORM> {
  placeholder?: string;
  label?: string;
  labelWidth?: string;
  labelPosition?: 'top' | 'left';
  labelAlignment?: 'left' | 'right';
  claearable?: boolean;
  readOnly?: Control<FORM>;
  disabled?: Control<FORM>;
  hidden?: Control<FORM>;
  validators?: ValidatorConfig[];
  width?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12';
}

export interface InputConfiguration<FORM> extends BaseConfiguration<FORM> {
    type: 'input'
    inputType?: InputType;
}

export interface DateConfiguration<FORM> extends BaseConfiguration<FORM> {
  type: 'date';
  selectionType?: SelectionType;
  dateType?: DateType;
  inclideTime?: boolean;
  minuteStep?: number;
  maxDate?: Date | string | null;
  minDate?: Date | string | null;
}

export interface SelectConfiguration<FORM> extends BaseConfiguration<FORM> {
  type: 'select';
  options?: any[];
  searchable?: boolean;
  multiple?: boolean;
  bindLabel?: string;
  bindValue?: string;
  minTermLength?: number;
  maxSelectedItems?: number;
  searchOnServerSide?: boolean
  hideSelected?: boolean;
  virtualScroll?: boolean;
  openOnEnter?: boolean;
  clearAllText?: string;
  dataFunction?: (injector: Injector, selectFilterParams: SelectFilterParams) => Observable<any[]>;
}

export interface TimePickreConfiguration<FORM> extends BaseConfiguration<FORM> {
  type: 'time';
  showSeconds?: boolean;
  minuteStep?: number;
}

export interface AutocompleteConfiguration<FORM, T = any> extends BaseConfiguration<FORM> {
  type: 'autocomplete';
  options: T[];
  maxHight?: string;
  displayWith: (option: T) => string;
  filterFn: (option: T, query: string) => boolean;
}

export type FormConfiguration<FORM extends object> = {
  [K in keyof FORM]:
    | AutocompleteConfiguration<FORM>
    | InputConfiguration<FORM>
    | DateConfiguration<FORM>
    | SelectConfiguration<FORM>
    | TimePickreConfiguration<FORM>
};

