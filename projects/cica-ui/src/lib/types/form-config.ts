import { Observable } from 'rxjs';
import { Injector } from '@angular/core';
import { PathKind, SchemaPath, SchemaPathRules, SchemaPathTree } from '@angular/forms/signals';
import { ValidatorConfig } from './validator-config';
import { RadioOption } from '../radio-group/radio-group.component';
import { SelectFilterParams } from '../select/select.component';

export type InputType = 'text' | 'number' | 'password' | 'checkbox' | 'textarea';
export type NumberType = 'number' | 'range';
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

export interface BaseConfiguration<FORM extends object = object> {
  placeholder?: string;
  label?: string;
  labelWidth?: string;
  labelPosition?: 'top' | 'left';
  labelAlignment?: 'left' | 'right';
  suffix?: string;
  prefix?: string;
  claearable?: boolean;
  readOnly?: Control<FORM>;
  disabled?: Control<FORM>;
  hidden?: Control<FORM>;
  validators?: ValidatorConfig<FORM>[];
  width?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12';
}

export interface InputConfiguration<FORM extends object = object> extends BaseConfiguration<FORM> {
  type: 'input';

  minLength?: number;
  maxLength?: number;
  inputType?: InputType;
}

export interface NumberInputConfiguration<
  FORM extends object = object,
> extends BaseConfiguration<FORM> {
  type: 'number';
  suffix?: string;
  prefix?: string;
  inputType?: NumberType;
}

export interface DateConfiguration<FORM extends object = object> extends BaseConfiguration<FORM> {
  type: 'date';
  selectionType?: SelectionType;
  dateType?: DateType;
  inclideTime?: boolean;
  minuteStep?: number;
  maxDate?: Date | string | null;
  minDate?: Date | string | null;
}

export interface SelectConfiguration<FORM extends object = object> extends BaseConfiguration<FORM> {
  type: 'select';
  options?: any[];
  searchable?: boolean;
  multiple?: boolean;
  bindLabel?: string;
  bindValue?: string;
  appendTo?: string;
  closeOnSelect?: boolean;
  minTermLength?: number;
  maxSelectedItems?: number;
  searchOnServerSide?: boolean;
  hideSelected?: boolean;
  virtualScroll?: boolean;
  openOnEnter?: boolean;
  clearAllText?: string;
  dataFunction?: (injector: Injector, selectFilterParams: SelectFilterParams) => Observable<any[]>;
}

export interface TimePickreConfiguration<
  FORM extends object = object,
> extends BaseConfiguration<FORM> {
  type: 'time';
  showSeconds?: boolean;
  minuteStep?: number;
}

export interface RadioGroupConfiguration<
  FORM extends object = object,
  T = string,
> extends BaseConfiguration<FORM> {
  type: 'radio';
  direction?: 'horizontal' | 'vertical';
  options: RadioOption<T>[];
}

export interface AutocompleteConfiguration<
  FORM extends object = object,
  T = any,
> extends BaseConfiguration<FORM> {
  type: 'autocomplete';
  options: T[];
  maxHight?: string;
  displayWith: (option: T) => string;
  filterFn: (option: T, query: string) => boolean;
}

export interface CustomForm<FORM extends object = object> extends BaseConfiguration<FORM> {
  type: 'customForm';
  formKey: string;
  inputs: Record<string, any>;
}

export type FieldConfiguration<FORM extends object = object> =
  | AutocompleteConfiguration<FORM>
  | InputConfiguration<FORM>
  | NumberInputConfiguration<FORM>
  | DateConfiguration<FORM>
  | SelectConfiguration<FORM>
  | TimePickreConfiguration<FORM>
  | RadioGroupConfiguration<FORM>
  | CustomForm<FORM>;

export type FormConfiguration<FORM extends object = object> = {
  [K in keyof FORM]: FieldConfiguration<FORM>;
};
